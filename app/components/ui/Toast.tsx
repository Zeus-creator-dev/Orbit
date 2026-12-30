"use client";

import * as React from "react";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export type ToastVariant = "default" | "destructive" | "success" | "warning";

export interface ToastProps {
  variant?: ToastVariant;
  title?: string;
  description?: string;
  action?: React.ReactNode;
  closeButton?: boolean;
  duration?: number;
  onClose?: () => void;
  id?: string;
  className?: string;
}

const Toast = React.forwardRef<HTMLDivElement, ToastProps & { className?: string }>(
  ({ className, variant = "default", title, description, action, closeButton, duration, onClose, id, ...props }, ref) => {
    const [visible, setVisible] = React.useState(true);

    React.useEffect(() => {
      if (duration && duration > 0) {
        const timer = setTimeout(() => {
          setVisible(false);
          onClose?.();
        }, duration);
        return () => clearTimeout(timer);
      }
    }, [duration, onClose]);

    const variantStyles: Record<ToastVariant, string> = {
      default: "border border-border bg-card text-foreground",
      destructive: "border border-destructive/30 bg-destructive/5 text-destructive",
      success: "border border-primary/30 bg-primary/5 text-foreground",
      warning: "border border-primary/30 bg-primary/5 text-foreground",
    };

    return (
      <div
        ref={ref}
        id={id}
        className={cn(
          "flex items-start gap-3 rounded-2xl border p-4 shadow-[0_1px_2px_rgba(36,41,35,0.04),0_24px_48px_-16px_rgba(36,41,35,0.12)]",
          variantStyles[variant],
          className
        )}
        role="alert"
        {...props}
      >
        {visible ? (
          <>
            {title ? <h3 className="text-sm font-semibold text-foreground">{title}</h3> : null}
            {description ? <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">{description}</p> : null}
            {action ? <div className="mt-3 flex items-center gap-2">{action}</div> : null}
            {closeButton ? (
              <button
                type="button"
                onClick={() => {
                  setVisible(false);
                  onClose?.();
                }}
                className="ml-auto shrink-0 rounded-full p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                aria-label="Close"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : null}
          </>
        ) : null}
      </div>
    );
  }
);
Toast.displayName = "Toast";

export { Toast };

export interface ToastProviderProps {
  children: React.ReactNode;
}

const ToastContext = React.createContext<{
  toasts: ToastItem[];
  addToast: (toast: Omit<ToastItem, "id">) => void;
  removeToast: (id: string) => void;
} | null>(null);

interface ToastItem extends Omit<ToastProps, "children"> {
  id: string;
}

export const ToastProvider: React.FC<ToastProviderProps> = ({ children }) => {
  const [toasts, setToasts] = React.useState<ToastItem[]>([]);

  const addToast = (toast: Omit<ToastItem, "id">) => {
    const id = Math.random().toString(36).slice(2);
    setToasts((prev) => [...prev, { ...toast, id }]);
    if (toast.duration && toast.duration > 0) {
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), toast.duration);
    }
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
    </ToastContext.Provider>
  );
};
ToastProvider.displayName = "ToastProvider";

export const useToast = () => {
  const ctx = React.useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
};

export const ToastViewport = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ className, ...props }, ref) => (
    <div
      ref={ref}
      className={cn("fixed top-5 right-5 z-[100] flex flex-col gap-2 pointer-events-none", className)}
      {...props}
    />
  )
);
ToastViewport.displayName = "ToastViewport";

export const ToastTitle = React.forwardRef<HTMLHeadingElement, React.HTMLAttributes<HTMLHeadingElement>>(
  ({ className, ...props }, ref) => (
    <h3 ref={ref} className={cn("text-sm font-semibold text-foreground", className)} {...props} />
  )
);
ToastTitle.displayName = "ToastTitle";

export const ToastDescription = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLParagraphElement>
>(({ className, ...props }, ref) => (
  <p ref={ref} className={cn("mt-0.5 text-sm leading-relaxed text-muted-foreground", className)} {...props} />
));
ToastDescription.displayName = "ToastDescription";