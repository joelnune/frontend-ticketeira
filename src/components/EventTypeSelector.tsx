// components/EventTypeSelector.tsx
import type { EventType } from "../types/event";
import "./EventTypeSelector.css";

interface EventTypeOption {
  value: EventType;
  label: string;
  description: string;
}

const EVENT_TYPE_OPTIONS: EventTypeOption[] = [
  {
    value: "padrao",
    label: "Padrão",
    description: "Evento único, com data e horário definidos.",
  },
  {
    value: "festival",
    label: "Festival",
    description: "Evento com múltiplos dias ou atrações.",
  },
  {
    value: "sessao",
    label: "Sessão",
    description: "Evento com múltiplas sessões/horários.",
  },
];

interface EventTypeSelectorProps {
  value: EventType | null;
  onChange: (type: EventType) => void;
}

export default function EventTypeSelector({
  value,
  onChange,
}: EventTypeSelectorProps) {
  return (
    <div className="event-type-selector">
      {EVENT_TYPE_OPTIONS.map((option) => (
        <div
          key={option.value}
          className={`event-type-card ${
            value === option.value ? "selected" : ""
          }`}
          onClick={() => onChange(option.value)}
        >
          <h3>{option.label}</h3>
          <p>{option.description}</p>
        </div>
      ))}
    </div>
  );
}