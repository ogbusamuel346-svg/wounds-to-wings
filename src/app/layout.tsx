import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SamEduHub | Wounds to Wings JAMB Practice",
  description: "Study Wounds to Wings chapter by chapter and prepare for JAMB with focused practice questions.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><meta name="referrer" content="no-referrer" /></head><body>{children}</body></html>;
}
