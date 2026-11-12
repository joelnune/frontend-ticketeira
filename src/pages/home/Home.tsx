// pages/Home.tsx
import { useState, useEffect } from "react";
import { getEvents,type EventListItem } from "../../api/events";
import { EventCarousel } from "../../components/EventCarousel";

export default function Home() {
  const [events, setEvents] = useState<EventListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    async function loadEvents() {
      setIsLoading(true);
      setHasError(false);
      try {
        const data = await getEvents(10);
        setEvents(data);
      } catch (err) {
        console.error(err);
        setHasError(true);
      } finally {
        setIsLoading(false);
      }
    }

    loadEvents();
  }, []);

  return (
    <div className="home-page">
      <h2 className="home-section-title">Eventos em destaque</h2>

      {isLoading ? (
        <p className="carousel-status">Carregando eventos...</p>
      ) : hasError ? (
        <p className="carousel-status carousel-status--error">
          Não foi possível carregar os eventos.
        </p>
      ) : (
        <EventCarousel events={events} />
      )}
    </div>
  );
}