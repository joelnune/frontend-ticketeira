// pages/EventPage.tsx
import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getEvent } from "../api/events";
import { getTicketTypes, type TicketType } from "../api/ticketTypes";
import { addToCartItem } from "../api/cart";
import { useNavigate } from "react-router-dom";
import "./EventPage.css";

export function EventPage() {
  const { eventId } = useParams<{ eventId: string }>();
  const navigate = useNavigate();
  const [event, setEvent] = useState<Awaited<ReturnType<typeof getEvent>> | null>(null);
  const [ticketTypes, setTicketTypes] = useState<TicketType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  
  const [quantities, setQuantities] = useState<Record<number, number>>({});
  const [addingTicketId, setAddingTicketId] = useState<number | null>(null);
  const [cartError, setCartError] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) return;
    const controller = new AbortController();

    async function loadData() {
      setIsLoading(true);
      setHasError(false);
      try {
        const [eventData, ticketTypesData] = await Promise.all([
          getEvent(Number(eventId)),
          getTicketTypes(Number(eventId)),
        ]);
        setEvent(eventData);
        setTicketTypes(ticketTypesData);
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

    loadData();

    return () => {
      controller.abort();
    };
  }, [eventId]);

    function getQuantity(ticketId: number) {
    return quantities[ticketId] ?? 1;
  }

  function setQuantity(ticketId: number, value: number, max: number) {
    const clamped = Math.max(1, Math.min(value, max));
    setQuantities((prev) => ({ ...prev, [ticketId]: clamped }));
  }

  async function handleBuy(ticketId: number) {
    setCartError(null);
    setAddingTicketId(ticketId);
    try {
      const response = await addToCartItem({
        product_type: "ticket",
        product_id: ticketId,
        quantity: getQuantity(ticketId),
      });

      if (response.status === 201) {
        navigate("/checkout");
      }
    } catch (err) {
      console.error(err);
      setCartError("Não foi possível adicionar o ingresso ao carrinho.");
    } finally {
      setAddingTicketId(null);
    }
  }

  if (isLoading) {
    return <p className="page-status">Carregando evento...</p>;
  }

  if (hasError || !event) {
    return <p className="page-status page-status--error">Não foi possível carregar o evento.</p>;
  }

  return (
    <div className="event-page">
      <div className="content-card event-top-card">
        <div className="event-top-card__info">
          <h1 className="event-title">{event.name}</h1>

          <div className="event-meta">
            <div className="event-meta__item">
              <span className="event-meta__label">Data e horário</span>
              <span className="event-meta__value">
                {new Date(event.start_date).toLocaleString()} até{" "}
                {new Date(event.end_date).toLocaleString()}
              </span>
            </div>

            <div className="event-meta__item">
              <span className="event-meta__label">Local</span>
              <span className="event-meta__value">
                {event.location.street}, {event.location.number}
                {event.location.complement ? ` - ${event.location.complement}` : ""}
                {", "}
                {event.location.neighborhood}, {event.location.city} - {event.location.state}
              </span>
            </div>
          </div>
        </div>

        <div className="event-top-card__image">
          <img src={event.image_url ?? undefined} alt={event.name} className="event-top-card__img" />
        </div>
      </div>

      <div className="content-card">
        <section className="event-section">
          <h2 className="event-section__title">Sobre o evento</h2>
          <p className="event-section__text">{event.description}</p>
        </section>
      </div>

<div className="content-card">
        <section className="event-section">
          <h2 className="event-section__title">Ingressos</h2>

          {cartError && <p className="page-status page-status--error">{cartError}</p>}

          {ticketTypes.length === 0 ? (
            <p className="event-section__text">Nenhum ingresso disponível no momento.</p>
          ) : (
            <div className="ticket-list">
              {ticketTypes.map((ticket) => {
                const available = ticket.current_batch?.available_quantity ?? ticket.quantity;
                const price = ticket.current_batch
                  ? Number(ticket.current_batch.price).toFixed(2)
                  : "0.00";
                const isSoldOut = available <= 0;
                const quantity = getQuantity(ticket.id);
                const isAdding = addingTicketId === ticket.id;

                return (
                  <div key={ticket.id} className="ticket-card-tab">
                    <div className="ticket-card__main">
                      <h3>{ticket.name}</h3>
                      <p>{ticket.description}</p>
                    </div>

                    <div className="ticket-card__details">
                      <span className="ticket-detail">R$ {price}</span>
                      <span className="ticket-detail">
                        {isSoldOut ? "Esgotado" : `${available} disponíveis`}
                      </span>

                      {!isSoldOut && (
                        <div className="quantity-selector">
                          <button
                            type="button"
                            className="quantity-selector__btn"
                            onClick={() => setQuantity(ticket.id, quantity - 1, available)}
                            disabled={quantity <= 1}
                            aria-label="Diminuir quantidade"
                          >
                            −
                          </button>
                          <input
                            type="number"
                            className="quantity-selector__input"
                            value={quantity}
                            min={1}
                            max={available}
                            onChange={(e) =>
                              setQuantity(ticket.id, Number(e.target.value), available)
                            }
                          />
                          <button
                            type="button"
                            className="quantity-selector__btn"
                            onClick={() => setQuantity(ticket.id, quantity + 1, available)}
                            disabled={quantity >= available}
                            aria-label="Aumentar quantidade"
                          >
                            +
                          </button>
                        </div>
                      )}

                      <button
                        type="button"
                        className="buy-button"
                        disabled={isSoldOut || isAdding}
                        onClick={() => handleBuy(ticket.id)}
                      >
                        {isAdding ? "Adicionando..." : "Comprar"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}