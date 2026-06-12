import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});

export const metadata: Metadata = {
  title: "VISUALLABS — Premium Poster Art",
  description: "Premium curated poster art. Austrian design, European production.",
  keywords: ["poster", "art print", "premium", "automotive", "modern art"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html suppressHydrationWarning>
      <body className={`${geistSans.variable} bg-bg text-ink antialiased`}>
        {children}
      </body>
    </html>
  );
}
