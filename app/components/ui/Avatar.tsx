"use client";

import * as React from "react";
import { cn } from "./utils";

function initials(name?: string | null): string {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  return ((parts[0]?.[0] ?? "?") + (parts[1]?.[0] ?? "")).toUpperCase();
}

export function Avatar({
  src,
  name,
  className,
  size = "md",
}: {
  src?: string | undefined;
  name?: string | undefined;
  className?: string;
  size?: "sm" | "md" | "lg";
}) {
  const sizes: Record<string, string> = {
    sm: "h-8 w-8 text-[11px]",
    md: "h-11 w-11 text-sm",
    lg: "h-14 w-14 text-base",
  };
  return (
    <div className={cn("relative flex shrink-0", sizes[size], className)}>
      {src ? (
        <AvatarImage src={src} name={name} className={sizes[size]} />
      ) : (
        <AvatarFallback name={name} className={sizes[size]} />
      )}
    </div>
  );
}

function AvatarImage({
  src,
  name,
  className,
}: { src: string; name?: string | undefined; className?: string }) {
  const [imgOk, setImgOk] = React.useState(true);
  return imgOk ? (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      referrerPolicy="no-referrer"
      className={cn(
        "h-full w-full shrink-0 rounded-full object-cover bg-accent",
        className,
      )}
      onError={() => setImgOk(false)}
    />
  ) : (
    <AvatarFallback name={name} className={className} />
  );
}

function AvatarFallback({
  name,
  className,
}: { name?: string | undefined; className?: string }) {
  return (
    <span
      className={cn(
        "flex h-full w-full shrink-0 items-center justify-center rounded-full bg-accent text-sm font-semibold text-ink",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}