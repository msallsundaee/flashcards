"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";

/** A phone's keyboard covers the page without resizing it. While a pop-up is open, tell the styles how much is covered and what is left. */
function useKeyboard(open: boolean) {
  useEffect(() => {
    const seen = window.visualViewport;
    if (!open || !seen) return;
    const root = document.documentElement;
    const clear = () => ["--covered", "--seen", "--middle"].forEach((v) => root.style.removeProperty(v));
    const measure = () => {
      const covered = window.innerHeight - seen.height - seen.offsetTop;
      // Less than this is a browser bar sliding, and a zoomed page also shows less of itself.
      if (covered < 100 || seen.scale > 1.05) return clear();
      root.style.setProperty("--covered", `${covered}px`);
      root.style.setProperty("--seen", `${seen.height}px`);
      root.style.setProperty("--middle", `${seen.offsetTop + seen.height / 2}px`);
    };
    const resized = () => {
      measure();
      const field = document.activeElement;
      if (field?.closest(".dialog")) field.scrollIntoView({ block: "nearest" });
    };
    measure();
    seen.addEventListener("resize", resized);
    seen.addEventListener("scroll", measure);
    return () => {
      seen.removeEventListener("resize", resized);
      seen.removeEventListener("scroll", measure);
      clear();
    };
  }, [open]);
}

/** A pop-up over the page. Base UI's modal dialog brings Escape, outside-press dismissal, the focus trap, scroll lock and focus return. */
export function Dialog({ open, onClose, label, keep, children }: { open: boolean; onClose: () => void; label: string; /** Holds typed text: a stray tap outside must not close it, and Escape presses its data-cancel button, which may ask first. */ keep?: boolean; children: ReactNode }) {
  const popup = useRef<HTMLDivElement>(null);
  useKeyboard(open);
  const close = () => {
    const cancel = keep && popup.current?.querySelector<HTMLElement>("[data-cancel]");
    if (cancel) cancel.click();
    else onClose();
  };
  return (
    <BaseDialog.Root open={open} disablePointerDismissal={keep} onOpenChange={(next) => !next && close()}>
      {/* The portal mounts on open and unmounts after the exit transition, so the content's state resets each time. */}
      <BaseDialog.Portal>
        <BaseDialog.Backdrop className="dialog-backdrop" />
        <BaseDialog.Popup ref={popup} className="dialog" aria-label={label} initialFocus={() => popup.current?.querySelector<HTMLElement>("[data-focus]") ?? true}>
          {children}
        </BaseDialog.Popup>
      </BaseDialog.Portal>
    </BaseDialog.Root>
  );
}
