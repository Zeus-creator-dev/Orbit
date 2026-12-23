import { ReactNode } from "react";
import "./styles/globals.css";

export const metadata = {
  title: "Orbit",
  description: "Student discovery and connection platform",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background text-primary">
        <main className="flex min-h-screen flex-col items-center justify-center p-4 md:p-8">
          {children}
        </main>
      </body>
    </html>
  );
}