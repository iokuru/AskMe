import type { Metadata } from "next";
import "../styles/globals.css";

export const metadata: Metadata = {
  title: "AskMe | Check before you reply",
  description: "Upload a screenshot or paste the text. See what to do next.",
  manifest: "/manifest.webmanifest",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" data-theme="dark">
      <body>{children}</body>
    </html>
  );
}
