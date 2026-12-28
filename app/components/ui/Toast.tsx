"use client";

import * as React from "react";
import { cn } from "./utils";

type ToastAction = {
  label: string;
  onClick: () => void;
};

type ToastContent = {
  title: string;
  description?: string;
  action?: ToastAction;
  variant?: "default" | "destructive";
};

const TOAST_LIMIT = 5;
type Toast = ToastContent & { id: string };

type ToastState = {
  toasts: Toast[];
};



type Action =
  | { type: "ADD_TOAST"; toast: Toast }
  | { type: "UPDATE_TOAST"; toast: Toast }
  | { type: "DISMISS_TOAST"; toastId: string }
  | { type: "REMOVE_TOAST"; toastId: string };

let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}

const reducer = (state: ToastState, action: Action): ToastState => {
  switch (action.type) {
    case "ADD_TOAST":
      return { ...state, toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT) };
    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) => (t.id === action.toast.id ? action.toast : t)),
      };
    case "DISMISS_TOAST": {
      const { toastId } = action;
      return {
        ...state,
        toasts: state.toasts.map((t) =>
          t.id === toastId ? { ...t, open: false } : t,
        ),
      };
    }
    case "REMOVE_TOAST":
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId),
      };
  }
};

function createToast() {
  let state: ToastState = { toasts: [] };
  const listeners: Array<(state: ToastState) => void> = [];

  const dispatch = (action: Action) => {
    state = reducer(state, action);
    listeners.forEach((listener) => listener(state));
  };

  const toast = (content: ToastContent) => {
    const id = genId();
    const newToast = { ...content, id, open: true };
    dispatch({ type: "ADD_TOAST", toast: newToast });
    return {
      id,
      dismiss: () => dispatch({ type: "DISMISS_TOAST", toastId: id }),
      update: (patch: Partial<ToastContent>) =>
        dispatch({ type: "UPDATE_TOAST", toast: { ...newToast, ...patch } }),
    };
  };

  return {
    subscribe: (listener: (state: ToastState) => void) => {
      listeners.push(listener);
      return () => {
        listeners.splice(listeners.indexOf(listener), 1);
      };
    },
    toast,
  };
}

export const useToast = () => {
  const [state, setState] = React.useState<ToastState>({ toasts: [] });
  const toastContext = React.useRef(createToast());

  React.useEffect(() => {
    return toastContext.current.subscribe(setState);
  }, []);

  return {
    ...toastContext.current,
    toast: toastContext.current.toast,
    toasts: state.toasts,
  };
};

export function ToastProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function ToastViewport({ className }: { className?: string }) {
  const { toasts } = useToast();
  return (
    <div
      className={cn(
        "fixed top-0 right-0 z-50 p-4 flex flex-col gap-2 pointer-events-none",
        className,
      )}
    >
      {toasts.map((t) => (
        <ToastMessage key={t.id} toast={t} />
      ))}
    </div>
  );
}

function ToastMessage({ toast }: { toast: Toast }) {
  const variantStyles: Record<string, string> = {
    default: "border-border bg-card text-ink",
    destructive: "border-destructive/30 bg-destructive/5 text-destructive",
  };
  return (
    <div
      className={cn(
        "flex items-start gap-3 rounded-lg border p-4 shadow-lg pointer-events-auto transition-all",
        variantStyles[toast.variant ?? "default"],
      )}
    >
      <div className="flex items-center gap-2">
        <div className="flex items-center gap-2">
          <h4 className="text-sm font-semibold">{toast.title}</h4>
          {toast.description ? (
            <p className="text-xs text-muted-foreground">{toast.description}</p>
          ) : null}
        </div>
        {toast.action ? (
          <button
            type="button"
            onClick={() => toast.action?.onClick()}
            className={cn(
              "ml-2 rounded-full px-2 py-1 text-[10px] font-medium transition-colors",
              "hover:bg-muted",
            )}
          >
            {toast.action?.label}
          </button>
        ) : null}
      </div>
    </div>
  );
}