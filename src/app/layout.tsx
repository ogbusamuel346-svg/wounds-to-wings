import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SamEduHub | Wounds to Wings",
  description: "Focused JAMB practice for Wounds to Wings.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><meta name="referrer" content="no-referrer" /></head><body>{children}</body></html>;
}
