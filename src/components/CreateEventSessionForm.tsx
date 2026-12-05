import { useState } from "react";
import "./CreateEventSessionForm.css"
interface CreateEventSessionFormProps {
  onSubmit: (data: { starts_at: string; ends_at: string }) => Promise<void> | void;
  onCancel: () => void;
}

export default function CreateEventSessionForm({
  onSubmit,
  onCancel,
}: CreateEventSessionFormProps) {
  const [startsAt, setStartsAt] = useState("");
  const [endsAt, setEndsAt] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit({
        starts_at: new Date(startsAt).toISOString(),
        ends_at: new Date(endsAt).toISOString(),
      });
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="session-form" onSubmit={handleSubmit}>
      <div className="field-box">
        <span className="field-label">Início</span>
        <input
          type="datetime-local"
          value={startsAt}
          onChange={(e) => setStartsAt(e.target.value)}
          required
        />
      </div>

      <div className="field-box">
        <span className="field-label">Término</span>
        <input
          type="datetime-local"
          value={endsAt}
          onChange={(e) => setEndsAt(e.target.value)}
          required
        />
      </div>

      <div className="form-actions full-width">
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="edit-button" disabled={isSubmitting}>
          {isSubmitting ? "Criando..." : "Criar sessão"}
        </button>
      </div>
    </form>
  );
}