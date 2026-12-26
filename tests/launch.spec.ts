import { expect, test } from "@playwright/test";

let clientNumber = 1;
async function openAdmin(page: import("@playwright/test").Page) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.${clientNumber++}` });
  await page.getByRole("button", { name: "Open ceremony admin panel" }).click();
  await page.getByLabel("Launch PIN").fill("test-launch-pin");
  await page.getByRole("button", { name: "Unlock admin panel" }).click();
  await expect(page.getByRole("dialog", { name: /Ceremony Operations/ })).toBeVisible();
}

test.beforeEach(async ({ page }) => {
  await page.goto("/launch");
});

test("standby starts locked and a locked cut gives operator guidance", async ({ page }) => {
  const button = page.getByTestId("launch-cut-button");
  await expect(page.getByText("PROTECTED STANDBY", { exact: true })).toBeVisible();
  await expect(button).toHaveAttribute("aria-disabled", "true");
  await button.click({ force: true });
  await expect(page.getByRole("status").filter({ hasText: "Ask the operator to arm the launch" })).toBeVisible();
});

test("Live mode needs both checks, and rehearsal arming unlocks the cut", async ({ page }) => {
  await openAdmin(page);
  await page.getByRole("button", { name: "Live", exact: true }).click();
  await page.getByLabel(/Arm launch button for VIP/).check();
  await expect(page.getByTestId("launch-cut-button")).toHaveAttribute("aria-disabled", "true");
  await page.getByLabel(/Confirm the website is live/).check();
  await expect(page.getByTestId("launch-cut-button")).toHaveAttribute("aria-disabled", "false");
  await page.getByLabel(/Confirm the website is live/).uncheck();
  await expect(page.getByTestId("launch-cut-button")).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Rehearsal", exact: true }).click();
  await expect(page.getByTestId("launch-cut-button")).toHaveAttribute("aria-disabled", "false");
});

test("one cut starts the ceremony once", async ({ page }) => {
  await openAdmin(page);
  await page.getByLabel(/Arm launch button for VIP/).check();
  await page.getByRole("button", { name: "Close admin panel" }).click();
  const button = page.getByTestId("launch-cut-button");
  await button.click();
  await expect(button).toHaveCount(0);
  await page.waitForTimeout(1100);
  await expect(page.getByText("PROTECTED STANDBY")).toHaveCount(0);
});

test("wrong PIN is rejected", async ({ page }) => {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": `192.0.2.${clientNumber++}` });
  await page.getByRole("button", { name: "Open ceremony admin panel" }).click();
  await page.getByLabel("Launch PIN").fill("wrong-pin");
  await page.getByRole("button", { name: "Unlock admin panel" }).click();
  await expect(page.locator(".launch-pin-error")).toHaveText("That PIN was not accepted.");
});

test("rehearsal ends with a completion card and does not auto-redirect", async ({ page }) => {
  await openAdmin(page);
  await page.getByLabel(/Arm launch button for VIP/).check();
  await page.getByRole("button", { name: "Close admin panel" }).click();
  await page.getByTestId("launch-cut-button").click();
  await expect(page.getByRole("heading", { name: "Rehearsal complete" })).toBeVisible({ timeout: 12_000 });
  await expect(page).toHaveURL(/\/launch$/);
  await expect(page.getByRole("button", { name: "Replay" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Open real site" })).toBeVisible();
  await page.getByRole("button", { name: "Reset", exact: true }).click();
  await expect(page.getByTestId("launch-cut-button")).toHaveAttribute("aria-disabled", "true");
});

test("Live mode redirects to the configured same-app destination", async ({ page }) => {
  await openAdmin(page);
  await page.getByRole("button", { name: "Live", exact: true }).click();
  await page.getByLabel(/Arm launch button for VIP/).check();
  await page.getByLabel(/Confirm the website is live/).check();
  await page.getByRole("button", { name: "Close admin panel" }).click();
  await page.getByTestId("launch-cut-button").click();
  await expect(page).toHaveURL("http://127.0.0.1:3010/", { timeout: 12_000 });
  await expect(page.getByText("Website inauguration stage")).toBeVisible();
});

test("reduced motion keeps the welcome and entry control without a particle canvas", async ({ browser }) => {
  const context = await browser.newContext({ reducedMotion: "reduce" });
  const page = await context.newPage();
  await page.goto("http://127.0.0.1:3010/launch");
  await openAdmin(page);
  await page.getByLabel(/Arm launch button for VIP/).check();
  await page.getByRole("button", { name: "Close admin panel" }).click();
  await page.getByTestId("launch-cut-button").click();
  await expect(page.getByRole("heading", { name: /Welcome to SAAZ Research & Development/ })).toBeVisible({ timeout: 4_000 });
  await expect(page.locator("canvas.launch-particles")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "ENTER WEBSITE" })).toBeVisible({ timeout: 3_000 });
  await context.close();
});

test("stage fits the requested display sizes", async ({ page }) => {
  const sizes = [
    { width: 1920, height: 1080 },
    { width: 1366, height: 768 },
    { width: 768, height: 1024 },
    { width: 390, height: 844 },
  ];
  const fs = await import("node:fs");
  fs.mkdirSync("test-results/visual", { recursive: true });
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto("/launch");
    await expect(page.getByTestId("launch-cut-button")).toBeVisible();
    const button = await page.getByTestId("launch-cut-button").boundingBox();
    expect(button).not.toBeNull();
    expect(button!.x).toBeGreaterThanOrEqual(0);
    expect(button!.x + button!.width).toBeLessThanOrEqual(size.width);
    expect(button!.y + button!.height).toBeLessThanOrEqual(size.height);
    const title = await page.locator(".launch-title").boundingBox();
    expect(title).not.toBeNull();
    expect(title!.x).toBeGreaterThanOrEqual(0);
    expect(title!.x + title!.width).toBeLessThanOrEqual(size.width);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(size.width);
    await page.screenshot({ path: `test-results/visual/${size.width}x${size.height}.png` });
  }
});
