import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Stock Notifier",
  description: "Track stock prices and get alerts for all-time highs and day lows",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
