import type { ReactNode } from "react";
import "@/src/styles/globals.css";

export const metadata = {
  title: "Orbit",
  description: "Student discovery and connection platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body
        className="min-h-screen bg-background text-foreground antialiased font-sans"
      >
        <main className="flex min-h-screen w-full flex-col items-center px-4 pt-10 pb-16 sm:pt-12">
          {children}
        </main>
      </body>
    </html>
  );
}
