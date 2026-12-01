import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AdminAbuse Calendar",
  description: "A community calendar for Roblox admin abuse events.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
