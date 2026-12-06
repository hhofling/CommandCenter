import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = { title: "Command Center" };
export const viewport: Viewport = { themeColor: "#0b0f17", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
