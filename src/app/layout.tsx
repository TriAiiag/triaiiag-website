import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "TriAiiag — Applied AI for agriculture and the physical world",
    template: "%s | TriAiiag",
  },
  description:
    "India-based venture building Jayeone OS and applied research in agriculture, geospatial intelligence and AI engineering.",
  robots: { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-background font-sans text-foreground antialiased selection:bg-primary/20">
        {children}
      </body>
    </html>
  );
}
