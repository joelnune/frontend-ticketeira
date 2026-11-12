// pages/SearchResultsPage.tsx
import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { searchEvents, type Event } from "../api/events";
import "./SearchResultsPage.css";

export default function SearchResultsPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [results, setResults] = useState<Event[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  const name = searchParams.get("name") ?? undefined;
  const city = searchParams.get("city") ?? undefined;
  const startDateFrom = searchParams.get("start_date_from") ?? undefined;
  const startDateTo = searchParams.get("start_date_to") ?? undefined;

  useEffect(() => {
    const controller = new AbortController();

    async function loadResults() {
      setIsLoading(true);
      setHasError(false);
      try {
        const data = await searchEvents({
          name,
          city,
          start_date_from: startDateFrom,
          start_date_to: startDateTo,
          limit: 50,
        });
        setResults(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setHasError(true);
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    loadResults();

    return () => {
      controller.abort();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams.toString()]);

  const hasAnyFilter = Boolean(name || city || startDateFrom || startDateTo);

  return (
    <div className="search-results-page">
      <h1 className="search-results-page__title">
        {name ? `Resultados para "${name}"` : "Resultados da busca"}
      </h1>

      {/* {hasAnyFilter && (
        <div className="search-results-page__filters">
          {city && <span className="search-results-page__tag">Cidade: {city}</span>}
          {startDateFrom && (
            <span className="search-results-page__tag">A partir de: {startDateFrom}</span>
          )}
          {startDateTo && (
            <span className="search-results-page__tag">Até: {startDateTo}</span>
          )}
        </div>
      )} */}

      {isLoading ? (
        <p className="page-status">Buscando eventos...</p>
      ) : hasError ? (
        <p className="page-status page-status--error">
          Não foi possível buscar os eventos.
        </p>
      ) : results.length === 0 ? (
        <p className="page-status">Nenhum evento encontrado.</p>
      ) : (
        <div className="search-results-grid">
          {results.map((event) => (
            <button
              key={event.id}
              type="button"
              className="event-card"
              onClick={() => navigate(`/events/${event.id}`)}
            >
              <img
                src={event.image_url ?? undefined}
                alt={event.name}
                className="event-card__image"
              />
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
      )}
    </div>
  );
}