// components/Modal.tsx
import { type ReactNode } from "react";

interface ModalProps {
  title: string;
  children: ReactNode;
  onClose: () => void;
}

export default function Modal({ title, children, onClose }: ModalProps) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content card" onClick={(e) => e.stopPropagation()}>
        <p style={{ fontWeight: "bold", fontSize: "1.25rem", color: "#333" }}>{title}</p>
        {children}
      </div>
    </div>
  );
}