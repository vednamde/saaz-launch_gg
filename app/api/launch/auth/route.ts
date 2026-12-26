import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const cookieName = "saaz_launch_admin";
const lifetime = 12 * 60 * 60;
const rateWindow = 60_000;
const maximumAttempts = 5;
type Entry = { started: number; count: number };
const globalState = globalThis as typeof globalThis & { launchPinRates?: Map<string, Entry> };
const rates = (globalState.launchPinRates ??= new Map());

const defaultAdminPin = "SAAZ";

function configuredPin() {
  return process.env.LAUNCH_ADMIN_PIN || defaultAdminPin;
}

function signature(timestamp: string) {
  return createHmac("sha256", configuredPin()).update(timestamp).digest("base64url");
}

function validCookie(value: string | undefined) {
  if (!value) return false;
  const [timestamp, supplied] = value.split(".");
  if (!timestamp || !supplied || !/^\d+$/.test(timestamp)) return false;
  const issued = Number(timestamp);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(issued) || issued > now + 60 || now - issued > lifetime) return false;
  const expectedBytes = Buffer.from(signature(timestamp));
  const suppliedBytes = Buffer.from(supplied);
  return expectedBytes.length === suppliedBytes.length && timingSafeEqual(expectedBytes, suppliedBytes);
}

function cookie(value: string, maxAge: number) {
  return { name: cookieName, value, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge };
}

function json(body: Record<string, unknown>, status = 200) {
  return NextResponse.json(body, { status, headers: { "Cache-Control": "no-store, max-age=0" } });
}

function spendAttempt(request: NextRequest) {
  const now = Date.now();
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
  const current = rates.get(ip);
  if (!current || now - current.started >= rateWindow) {
    rates.set(ip, { started: now, count: 1 });
    return { allowed: true, retry: 0 };
  }
  if (current.count >= maximumAttempts) return { allowed: false, retry: Math.max(1, Math.ceil((rateWindow - now + current.started) / 1000)) };
  current.count += 1;
  return { allowed: true, retry: 0 };
}

export async function GET(request: NextRequest) {
  return json({ authenticated: validCookie(request.cookies.get(cookieName)?.value), warning: null });
}

export async function POST(request: NextRequest) {
  const rate = spendAttempt(request);
  if (!rate.allowed) {
    const result = json({ error: "Too many PIN attempts. Try again in a minute." }, 429);
    result.headers.set("Retry-After", String(rate.retry));
    return result;
  }

  const configured = configuredPin();
  let supplied = "";
  try {
    const body: unknown = await request.json();
    if (body && typeof body === "object" && "pin" in body && typeof body.pin === "string") supplied = body.pin;
  } catch {
    return json({ error: "Enter the launch PIN." }, 400);
  }
  const expected = createHmac("sha256", "saaz-launch-pin-check").update(configured).digest();
  const received = createHmac("sha256", "saaz-launch-pin-check").update(supplied).digest();
  if (!timingSafeEqual(expected, received)) return json({ error: "That PIN was not accepted." }, 401);

  const timestamp = String(Math.floor(Date.now() / 1000));
  const result = json({ authenticated: true });
  result.cookies.set(cookie(`${timestamp}.${signature(timestamp)}`, lifetime));
  return result;
}

export async function DELETE() {
  const result = json({ authenticated: false });
  result.cookies.set(cookie("", 0));
  return result;
}
