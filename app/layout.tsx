import type { Metadata } from "next";
import "./globals.css";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Offer Comparison Board",
  description: "Compare offers side by side",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <header className="border-b bg-card">
          <div className="container mx-auto flex h-14 items-center px-4">
            <Link href="/" className="font-semibold text-lg">
              Offer Comparison Board
            </Link>
            <nav className="ml-8">
              <Link
                href="/boards"
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                All boards
              </Link>
            </nav>
          </div>
        </header>
        <main className="container mx-auto px-4 py-6">{children}</main>
      </body>
    </html>
  );
}
