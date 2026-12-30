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
        <main className="min-h-screen w-full">
          {children}
        </main>
      </body>
    </html>
  );
}
