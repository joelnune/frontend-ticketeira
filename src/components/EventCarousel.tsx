// components/EventCarousel.tsx
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import type { EventListItem } from "../api/events";
import "./EventCarousel.css";
interface EventCarouselProps {
  events: EventListItem[];
}

export function EventCarousel({ events }: EventCarouselProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  function scrollByAmount(amount: number) {
    trackRef.current?.scrollBy({ left: amount, behavior: "smooth" });
  }

  if (events.length === 0) {
    return <p className="carousel-empty">Nenhum evento disponível no momento.</p>;
  }

  return (
    <div className="event-carousel">
      <button
        type="button"
        className="carousel-arrow carousel-arrow--left"
        onClick={() => scrollByAmount(-320)}
        aria-label="Anterior"
      >
        ‹
      </button>

      <div className="event-carousel__track" ref={trackRef}>
        {events.map((event) => (
          <button
            key={event.id}
            type="button"
            className="event-card"
            onClick={() => navigate(`/events/${event.id}`)}
          > 
            <img src={event.image_url} alt={event.name} className="event-card__image" />
            <div className="event-card__body">
              <h3 className="event-card__title">{event.name}</h3>
              <span className="event-card__date">
                {new Date(event.start_date).toLocaleDateString()}
              </span>
              <span className="event-card__location">
                {event.location.city}, {event.location.state}
              </span>
            </div>
          </button>
        ))}
      </div>

      <button
        type="button"
        className="carousel-arrow carousel-arrow--right"
        onClick={() => scrollByAmount(320)}
        aria-label="Próximo"
      >
        ›
      </button>
    </div>
  );
}