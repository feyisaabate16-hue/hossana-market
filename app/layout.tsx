import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./lib/Providers";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";

export const metadata: Metadata = {
  title: "Hossana Marketplace",
  description: "Buy and sell in Hossana.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="bg-slate-900 text-white antialiased font-sans">
        <Providers>
          <div className="mx-auto max-w-md min-h-screen bg-slate-950 shadow-2xl relative pb-20 overflow-x-hidden">
            <Header />
            <main>
              {children}
            </main>
            <BottomNav isAdmin={false} />
          </div>
        </Providers>
      </body>
    </html>
  );
}