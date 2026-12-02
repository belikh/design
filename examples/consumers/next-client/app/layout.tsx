import type { Metadata } from "next";
import "@belikh/jupiter-tokens/tokens.css";
import "@belikh/jupiter-tokens/components.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "Jupiter consumer: Next.js client"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
