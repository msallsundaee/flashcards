"use client";

import { useRef, type ReactNode } from "react";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";

/** A pop-up over the page. Base UI's modal dialog brings Escape, outside-press dismissal, the focus trap, scroll lock and focus return. */
export function Dialog({ open, onClose, label, keep, children }: { open: boolean; onClose: () => void; label: string; /** Holds typed text: a stray tap outside must not close it. */ keep?: boolean; children: ReactNode }) {
  const popup = useRef<HTMLDivElement>(null);
  return (
    <BaseDialog.Root open={open} disablePointerDismissal={keep} onOpenChange={(next) => !next && onClose()}>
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
