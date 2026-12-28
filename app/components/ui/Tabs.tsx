"use client";

import * as React from "react";
import { cn } from "./utils";

const TabsContext = React.createContext<{
  value: string;
  onValueChange: (value: string) => void;
} | null>(null);

export function TabsProvider({
  children,
  defaultValue,
  onValueChange,
}: {
  children: React.ReactNode;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
}) {
  const [value, setValue] = React.useState(defaultValue ?? "");
  return (
    <TabsContext.Provider value={{ value, onValueChange: onValueChange ?? setValue }}>
      {children}
    </TabsContext.Provider>
  );
}

export function Tabs({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex h-9 w-full items-center justify-center gap-1", className)}>
      {children}
    </div>
  );
}

export function TabsList({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("inline-flex h-9 items-center justify-center gap-1 rounded-full border border-border bg-background px-1", className)}>
      {children}
    </div>
  );
}

export function TabsTrigger({
  value,
  children,
  className,
}: { value: string; children: React.ReactNode; className?: string }) {
  const ctx = React.useContext(TabsContext);
  const isActive = (ctx?.value ?? "") === value;
  return (
    <button
      type="button"
      onClick={() => ctx?.onValueChange(value)}
      className={cn(
        "relative z-10 flex h-9 items-center justify-center rounded-full px-4 py-1 text-xs font-medium transition-colors",
        isActive
          ? "bg-ink text-background shadow-sm"
          : "text-ink hover:bg-muted",
        className,
      )}
    >
      {children}
    </button>
  );
}

export function TabsContent({
  children,
  className,
}: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("mt-3", className)}>{children}</div>
  );
}