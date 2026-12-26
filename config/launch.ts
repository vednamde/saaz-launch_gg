export const launchConfig = {
  redirectUrl: process.env.NEXT_PUBLIC_LAUNCH_REDIRECT_URL || "https://saazresearchanddevelopment.com/",
  eyebrow: "OFFICIAL WEBSITE INAUGURATION",
  title: "SAAZ Research & Development",
  tagline: "Engineering a lower-carbon, water-smart future.",
  quote: "",
  inauguratedBy: "",
  welcomeTitle: "Welcome to SAAZ Research & Development",
  welcomeSubtitle: "Our new website is now live.",
  autoRedirectSeconds: 8,
} as const;

export type LaunchMode = "rehearsal" | "live";
