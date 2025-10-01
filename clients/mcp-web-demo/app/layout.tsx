import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "MCP Web Demo",
  description: "Connect to training MCP servers from a web UI"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
