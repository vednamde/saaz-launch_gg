import type { Metadata } from "next";
import { LaunchExperience } from "@/components/launch-experience";
import { launchConfig } from "@/config/launch";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "SAAZ Research & Development | Website Inauguration" },
  robots: { index: false, follow: false },
};

export default function LaunchPage() {
  const redirectUrl = process.env.LAUNCH_REDIRECT_URL || process.env.NEXT_PUBLIC_LAUNCH_REDIRECT_URL || launchConfig.redirectUrl;
  return <LaunchExperience redirectUrl={redirectUrl} />;
}
