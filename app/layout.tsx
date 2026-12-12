import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./lib/Providers";
import { Header } from "./components/Header";
import { BottomNav } from "./components/BottomNav";
import { cookies } from 'next/headers';
import prisma from './lib/prisma';

export const metadata: Metadata = {
  title: "Hossana Marketplace",
  description: "Buy and sell in Hossana.",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let isAdmin = false;
  
  // Safely check for admin without crashing the app
  try {
    const cookieStore = await cookies();
    const userId = cookieStore.get('userId')?.value;
    if (userId) {
      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (user?.role === 'ADMIN') {
        isAdmin = true;
      }
    }
  } catch (error) {
    console.error("Auth check failed:", error);
    // If database times out, it just stays false, the app still loads!
  }

  return (
    <html lang="en" className="dark">
      <body className="bg-slate-900 text-white antialiased font-sans">
        <Providers>
          <div className="mx-auto max-w-md min-h-screen bg-slate-950 shadow-2xl relative pb-20 overflow-x-hidden">
            <Header />
            <main>
              {children}
            </main>
            <BottomNav isAdmin={isAdmin} />
          </div>
        </Providers>
      </body>
    </html>
  );
}