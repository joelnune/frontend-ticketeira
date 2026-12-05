import { useEffect } from "react";
import "./ErrorPopUp.css"
interface ErrorPopupProps {
  message: string | null;
  onClose: () => void;
  autoCloseMs?: number;
}

export default function ErrorPopup({
  message,
  onClose,
  autoCloseMs = 5000,
}: ErrorPopupProps) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose();
    }, autoCloseMs);

    return () => clearTimeout(timer);
  }, [message, autoCloseMs, onClose]);

  if (!message) return null;

  return (
    <div className="error-popup">
      <span className="error-popup__message">{message}</span>
      <button
        type="button"
        className="error-popup__close"
        onClick={onClose}
        aria-label="Fechar"
      >
        
      </button>
    </div>
  );
}