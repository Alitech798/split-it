import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Split It",
  description: "Split a bill with friends: who had what, plus tip",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
