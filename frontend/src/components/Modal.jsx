import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";

const Modal = ({
  open,
  onClose,
  title,
  subtitle,
  variant = "center",
  maxWidthClass = "max-w-lg",
  children,
}) => {
  const dialogRef = useRef(null);
  const titleId = useId();

  // Sync open prop with native <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      if (!dialog.open) {
        dialog.showModal();
      }
    } else if (dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Listen to native close event (Esc / closedby="any" / dialog.close())
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      dialog.returnValue = "";
      onClose?.();
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  // Light-dismiss fallback for browsers without native <dialog closedby="any"> (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    let pressedOutside = false;

    const isOutside = (event) => {
      const rect = dialog.getBoundingClientRect();
      return (
        event.clientX < rect.left ||
        event.clientX > rect.right ||
        event.clientY < rect.top ||
        event.clientY > rect.bottom
      );
    };

    const handlePointerDown = (event) => {
      pressedOutside = isOutside(event);
    };

    const handlePointerUp = (event) => {
      if (pressedOutside && isOutside(event) && dialog.open) {
        dialog.close();
      }
      pressedOutside = false;
    };

    dialog.addEventListener("pointerdown", handlePointerDown);
    dialog.addEventListener("pointerup", handlePointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", handlePointerDown);
      dialog.removeEventListener("pointerup", handlePointerUp);
    };
  }, []);

  const isDrawer = variant === "drawer";

  return (
    <dialog
      ref={dialogRef}
      closedby="any"
      aria-labelledby={title ? titleId : undefined}
      className={
        isDrawer
          ? "m-0 ml-auto h-dvh max-h-dvh w-full max-w-md bg-white text-slate-900 shadow-2xl border-l border-slate-200 p-0 open:flex open:flex-col animate-slide-in-right"
          : `m-auto w-[calc(100%-2rem)] ${maxWidthClass} rounded-2xl bg-white text-slate-900 shadow-2xl border border-slate-200 p-0 max-h-[88dvh] open:flex open:flex-col animate-fade-in`
      }
    >
      {title && (
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-100 shrink-0">
          <div className="min-w-0">
            <h1 id={titleId} className="text-lg font-bold text-slate-900">
              {title}
            </h1>
            {subtitle && (
              <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      )}

      <div className="flex-1 overflow-y-auto thin-scrollbar px-6 py-5">
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
