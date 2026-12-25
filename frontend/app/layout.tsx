import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "A Day in Time — Personal Historical Time Capsule",
  description:
    "Discover your life counters, the moon on your birth date, historical headlines, weather, popular songs, and everyday prices then versus now.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full scroll-smooth antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cinzel+Decorative:wght@400;700;900&family=EB+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,500&family=JetBrains+Mono:wght@400;500&display=swap"
        />
      </head>
      <body className="min-h-full flex flex-col bg-[var(--parchment)] text-[var(--ink)]">
        {children}
      </body>
    </html>
  );
}
