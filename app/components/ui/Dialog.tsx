"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

const DialogContext = React.createContext<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
} | null>(null);

export interface DialogProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

export const Dialog: React.FC<DialogProps> = ({ open, defaultOpen = false, onOpenChange, children }) => {
  const [isOpen, setIsOpen] = React.useState(defaultOpen);

  const controlledOpen = open !== undefined ? open : isOpen;

  const handleOpenChange = (next: boolean) => {
    if (open === undefined) setIsOpen(next);
    onOpenChange?.(next);
  };

  return (
    <DialogContext.Provider value={{ open: controlledOpen, onOpenChange: handleOpenChange }}>
      {children}
      {controlledOpen && <DialogOverlay />}
    </DialogContext.Provider>
  );
};
Dialog.displayName = "Dialog";

const DialogOverlay: React.FC = () => {
  const { onOpenChange } = React.useContext(DialogContext)!;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      onOpenChange(false);
    }
  };

  return (
    <div
      onKeyDown={handleKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onOpenChange(false);
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm" />
    </div>
  );
};

export interface DialogTriggerProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
}

export const DialogTrigger = React.forwardRef<HTMLButtonElement, DialogTriggerProps>(
  ({ children, ...props }, ref) => {
    const { open, onOpenChange } = React.useContext(DialogContext)!;

    return (
      <button
        ref={ref}
        onClick={() => onOpenChange(!open)}
        aria-expanded={open}
        {...props}
      >
        {children}
      </button>
    );
  }
);
DialogTrigger.displayName = "DialogTrigger";

export interface DialogContentProps extends React.HTMLAttributes<HTMLDivElement> {
  className?: string;
}

export const DialogContent = React.forwardRef<HTMLDivElement, DialogContentProps>(
  ({ className, children, ...props }, ref) => (
    <div
      ref={ref}
      className={cn(
        "relative z-[101] w-full max-w-lg rounded-3xl border border-border bg-card shadow-[0_1px_2px_rgba(36,41,35,0.04),0_24px_48px_-16px_rgba(36,41,35,0.12)] animate-step sm:mx-auto sm:mt-8 sm:max-w-md sm:rounded-3xl",
        className
      )}
      {...props}
    >
      {children}
    </div>
  )
);
DialogContent.displayName = "DialogContent";

export const DialogHeader = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex flex-col space-y-1.5 sm:space-y-2 px-8 pt-8 sm:pt-10", className)} {...props} />
  )
);
DialogHeader.displayName = "DialogHeader";

export const DialogTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h2 ref={ref} className={cn("text-xl font-semibold tracking-tight text-foreground sm:text-2xl", className)} {...props} />
  )
);
DialogTitle.displayName = "DialogTitle";

export const DialogDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("text-sm leading-relaxed text-muted-foreground", className)} {...props} />
));
DialogDescription.displayName = "DialogDescription";

export const DialogFooter = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div ref={ref} className={cn("flex items-center gap-4 border-t border-border pt-6 pb-8 px-8", className)} {...props} />
  )
);
DialogFooter.displayName = "DialogFooter";

export const DialogClose = React.forwardRef<HTMLButtonElement, React.ButtonHTMLAttributes<HTMLButtonElement>>(
  ({ className, ...props }, ref) => {
    const { onOpenChange } = React.useContext(DialogContext)!;

    return (
      <button
        ref={ref}
        onClick={() => onOpenChange(false)}
        className={cn(
          "rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          className
        )}
        {...props}
        aria-label="Close"
      >
        <X className="h-5 w-5" aria-hidden="true" />
      </button>
    );
  }
);
DialogClose.displayName = "DialogClose";