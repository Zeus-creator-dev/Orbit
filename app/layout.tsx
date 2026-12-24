import type { ReactNode } from "react";
import { Inter } from "next/font/google";
import "@/src/styles/globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata = {
  title: "Orbit",
  description: "Student discovery and connection platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        className={`${inter.className} min-h-screen bg-background text-foreground antialiased`}
      >
        <main className="flex min-h-screen w-full flex-col items-center px-4 pt-10 pb-16 sm:pt-12">
          {children}
        </main>
      </body>
    </html>
  );
}
