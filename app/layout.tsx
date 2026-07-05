import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Cofoundr — Find your cofounder",
  description:
    "Cofoundr matches ambitious founders with complementary cofounders. Swipe, match, and start building together.",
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
