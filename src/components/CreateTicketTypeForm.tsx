// pages/events/CreateTicketTypeForm.tsx
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { EventSession } from "../types/event";
import "./CreateTicketTypeForm.css";

const schema = z.object({
  name: z.string().min(1, "Nome obrigatório"),
  description: z.string().min(1, "Descrição obrigatória"),
  price: z.coerce.number().positive("Preço deve ser maior que zero"),
  quantity: z.coerce.number().int().positive("Quantidade deve ser maior que zero"),
  session_ids: z
    .array(z.number())
    .min(1, "Selecione ao menos uma sessão"),
});

type FormData = z.infer<typeof schema>;

interface Props {
  sessions: EventSession[];
  onSubmit: (data: FormData) => Promise<void>;
  onCancel: () => void;
}

export default function CreateTicketTypeForm({
  sessions,
  onSubmit,
  onCancel,
}: Props) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.input<typeof schema>, unknown, FormData>({
    resolver: zodResolver(schema),
    defaultValues: { session_ids: [] },
  });

  const selectedSessions = watch("session_ids");

  function toggleSession(id: number) {
    const current = selectedSessions || [];
    const next = current.includes(id)
      ? current.filter((s) => s !== id)
      : [...current, id];
    setValue("session_ids", next, { shouldValidate: true });
  }

console.log(sessions.map(s => s.id))

  return (
    <form className="ticket-form" onSubmit={handleSubmit(onSubmit)}>
      <div className="field-box full-width">
        <span className="field-label">Nome do ingresso</span>
        <input {...register("name")} />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </div>

      <div className="field-box full-width">
        <span className="field-label">Descrição</span>
        <input {...register("description")} />
        {errors.description && (
          <span className="error">{errors.description.message}</span>
        )}
      </div>

      <div className="field-box">
        <span className="field-label">Preço</span>
        <input type="number" step="0.01" {...register("price")} />
        {errors.price && <span className="error">{errors.price.message}</span>}
      </div>

      <div className="field-box">
        <span className="field-label">Quantidade</span>
        <input type="number" {...register("quantity")} />
        {errors.quantity && (
          <span className="error">{errors.quantity.message}</span>
        )}
      </div>

      <div className="field-box full-width">
        <span className="field-label">Sessões</span>
          <div className="session-checkboxes">
            {sessions.map((session) => {
              const isSelected = selectedSessions?.includes(session.id) ?? false;
              console.log(sessions.map(s => s.id))
              return (
                <label
                  key={session.id}
                  className={isSelected ? "session-chip selected" : "session-chip"}
                >
                  <input
                    type="checkbox"
                    checked={isSelected}
                    onChange={() => toggleSession(session.id)}
                  />
                  <span className="session-chip-check">
                    {isSelected && (
                      <svg viewBox="0 0 16 16" width="10" height="10">
                        <path
                          d="M2 8l4 4 8-8"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    )}
                  </span>
                  <span className="session-chip-label">
                    {new Date(session.starts_at).toLocaleString()}
                  </span>
                </label>
              );
            })}
          </div>
        {errors.session_ids && (
          <span className="error">{errors.session_ids.message}</span>
        )}
      </div>

      <div className="form-actions full-width">
        <button type="button" className="cancel-button" onClick={onCancel}>
          Cancelar
        </button>
        <button type="submit" className="edit-button" disabled={isSubmitting}>
          {isSubmitting ? "Criando..." : "Criar ingresso"}
        </button>
      </div>
    </form>
  );
}