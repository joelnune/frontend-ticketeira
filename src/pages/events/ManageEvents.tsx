// pages/events/ManageEvents.tsx
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyEvents } from "../../api/events";
import EventCard from "../../components/EventCard";
import type { Event } from "../../types/event";
import "./ManageEvents.css";

function isPastEvent(event: Event): boolean {
  return new Date(event.end_date) < new Date();
}

export default function ManageEvents() {
  const navigate = useNavigate();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadEvents() {
      try {
        const data = await getMyEvents();
        setEvents(data);
      } catch {
        setError("Não foi possível carregar seus eventos.");
      } finally {
        setLoading(false);
      }
    }

    loadEvents();
  }, []);

  const activeEvents = events.filter((event) => !isPastEvent(event));
  const pastEvents = events.filter((event) => isPastEvent(event));

  return (
    <div className="manage-events-page">
      <div className="manage-events-header">
        <h1>Gerenciar Eventos</h1>
        <button
          className="create-event-button"
          onClick={() => navigate("/events/create")}
        >
          Criar Evento
        </button>
      </div>

      {loading && <p>Carregando eventos...</p>}
      {error && <p className="manage-events-error">{error}</p>}

      {!loading && !error && (
        <>
          <section className="event-section">
            <h2>Meus eventos ativos</h2>
            {activeEvents.length === 0 ? (
              <p className="empty-state">Nenhum evento ativo no momento.</p>
            ) : (
              <div className="event-grid">
                {activeEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    onClick={() => navigate(`/events/manage/${event.id}`)}
                  />
                ))}
              </div>
            )}
          </section>

          <section className="event-section">
            <h2>Meus eventos passados</h2>
            {pastEvents.length === 0 ? (
              <p className="empty-state">Nenhum evento passado.</p>
            ) : (
              <div className="event-grid">
                {pastEvents.map((event) => (
                  <EventCard
                    key={event.id}
                    event={event}
                    isPast
                    onClick={() => navigate(`/events/manage/${event.id}`)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}