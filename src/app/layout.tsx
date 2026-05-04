import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CYAM Leader Hub",
  description: "Christ Young Ambassador Ministry leader management app",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
