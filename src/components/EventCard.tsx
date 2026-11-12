// components/EventCard.tsx
import type { Event } from "../types/event";
import "./EventCard.css";

interface EventCardProps {
  event: Event;
  isPast?: boolean;
  onClick?: () => void;
}

function formatDateRange(start: string, end: string): string {
  const startDate = new Date(start);
  const endDate = new Date(end);

  const sameDay = startDate.toDateString() === endDate.toDateString();

  const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "short",
  });

  const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  if (sameDay) {
    return `${dateFormatter.format(startDate)} · ${timeFormatter.format(
      startDate
    )} - ${timeFormatter.format(endDate)}`;
  }

  return `${dateFormatter.format(startDate)} - ${dateFormatter.format(
    endDate
  )}`;
}

export default function EventCard({ event, isPast, onClick }: EventCardProps) {
  const { name, image_url, start_date, end_date, location } = event;

  return (
    <div
      className={`event-card ${isPast ? "past" : ""}`}
      onClick={onClick}
    >
      <div className="event-card-image">
        {image_url ? (
          <img src={image_url} alt={name} />
        ) : (
          <div className="event-card-placeholder">
            <svg
              width="32"
              height="32"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M3 9h18" />
              <path d="M8 2v4" />
              <path d="M16 2v4" />
            </svg>
          </div>
        )}
      </div>

      <div className="event-card-content">
        <h3 className="event-card-title">{name}</h3>
        <p className="event-card-date">
          {formatDateRange(start_date, end_date)}
        </p>
        <p className="event-card-location">
          {location.city}, {location.state}
        </p>
      </div>
    </div>
  );
}