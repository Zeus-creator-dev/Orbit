"use client";

import * as React from "react";
import { cn, focusRing } from "./utils";
import { X } from "lucide-react";

const DialogContext = React.createContext<{
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
} | null>(null);

export function DialogProvider({
  children,
  isOpen,
  onOpenChange,
}: {
  children: React.ReactNode;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <DialogContext.Provider value={{ isOpen, onOpenChange }}>
      {children}
    </DialogContext.Provider>
  );
}

export function DialogTrigger({ children }: { children: React.ReactNode }) {
  const ctx = React.useContext(DialogContext);
  if (!ctx) return <>{children}</>;
  return (
    <button
      type="button"
      onClick={() => ctx.onOpenChange(true)}
      {...ctx}
    >
      {children}
    </button>
  );
}

export function DialogContent({
  children,
  onClose,
  className,
}: {
  children: React.ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const ctx = React.useContext(DialogContext);
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
    return () => {
      if (ctx) ctx.onOpenChange(false);
    };
  }, [ctx]);

  const close = (e: React.KeyboardEvent) => {
    if (e.key === "Escape" && onClose) onClose();
  };

  if (!ctx?.isOpen || !mounted) return null;

  return (
    <>
      <div
        className={cn(
          "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm transition-opacity",
          "animate-fade",
        )}
        onClick={(e) => {
          e.stopPropagation();
          onClose?.();
        }}
      />
      <div
        className={cn(
          "fixed inset-0 z-50 flex items-center justify-center p-4",
          className,
        )}
        onKeyDown={close}
      >
        <div
          className={cn(
            "rounded-2xl border border-border bg-card p-6 shadow-lg",
            "animate-scale-in",
          )}
        >
          <button
            type="button"
            onClick={() => onClose?.()}
            className={cn("absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted", focusRing)}
            aria-label="Close"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
          {children}
        </div>
      </div>
    </>
  );
}

export function DialogHeader({ children, className }: { children?: React.ReactNode; className?: string }) {
  return <div className={cn("flex flex-col space-y-1.5 sm:space-y-2 sm:start", className)}>{children}</div>;
}
export function DialogTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn("text-lg font-semibold text-ink tracking-tight", className)}>{children}</h2>;
}
export function DialogDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("text-sm text-muted-foreground", className)}>{children}</p>;
}
export function DialogFooter({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("mt-5 flex items-center gap-2", className)}>{children}</div>;
}
export function DialogClose({ onClick }: { onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} className={cn("absolute right-3 top-3 rounded-full p-1 text-muted-foreground hover:bg-muted", focusRing)} aria-label="Close">
      <X className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}