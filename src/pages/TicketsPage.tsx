// pages/TicketsPage.tsx
import { useEffect, useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { getTickets, type Ticket } from "../api/tickets";
import "./TicketsPage.css";

type TicketTab = "available" | "used" | "finished";

const TABS: { key: TicketTab; label: string }[] = [
  { key: "available", label: "Disponíveis" },
  { key: "used", label: "Já usados" },
  { key: "finished", label: "Eventos encerrados" },
];

function getTicketTab(ticket: Ticket): TicketTab {
  const now = new Date();
  const eventEndDate = new Date(ticket.ticket_type.event.end_date);

  if (eventEndDate < now) {
    return "finished";
  }

  const totalSessions = ticket.ticket_type.ticket_sessions.length;
  const totalCheckIns = ticket.check_ins.length;

  if (totalSessions > 0 && totalCheckIns >= totalSessions) {
    return "used";
  }

  return "available";
}

function formatDateRange(startDate: string, endDate: string) {
  const formatter = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${formatter.format(new Date(startDate))} até ${formatter.format(
    new Date(endDate)
  )}`;
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);
  const [activeTab, setActiveTab] = useState<TicketTab>("available");

  useEffect(() => {
    const controller = new AbortController();

    async function loadTickets() {
      setIsLoading(true);
      setHasError(false);
      try {
        const data = await getTickets(controller.signal);
        setTickets(data);
      } catch (err) {
        if (controller.signal.aborted) return;
        console.error(err);
        setHasError(true);
      } finally {
        if (!controller.signal.aborted) setIsLoading(false);
      }
    }

    loadTickets();
    return () => controller.abort();
  }, []);

  const groupedTickets = useMemo(() => {
    const groups: Record<TicketTab, Ticket[]> = {
      available: [],
      used: [],
      finished: [],
    };

    for (const ticket of tickets) {
      groups[getTicketTab(ticket)].push(ticket);
    }

    return groups;
  }, [tickets]);

  const visibleTickets = groupedTickets[activeTab];

  return (
    <div className="tickets-page">
      <h1 className="tickets-page__title">Meus ingressos</h1>

      <div className="tickets-tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            className={`tickets-tabs__item ${
              activeTab === tab.key ? "tickets-tabs__item--active" : ""
            }`}
            onClick={() => setActiveTab(tab.key)}
          >
            {tab.label}
            <span className="tickets-tabs__count">
              {groupedTickets[tab.key].length}
            </span>
          </button>
        ))}
      </div>

      {isLoading ? (
        <p className="page-status">Carregando ingressos...</p>
      ) : hasError ? (
        <p className="page-status page-status--error">
          Não foi possível carregar seus ingressos.
        </p>
      ) : visibleTickets.length === 0 ? (
        <p className="page-status">Nenhum ingresso nesta categoria.</p>
      ) : (
        <ul className="ticket-list">
          {visibleTickets.map((ticket) => {
            const location = ticket.ticket_type.event.location;

            return (
              <li key={ticket.id} className="ticket-card">
                <div className="ticket-card__image-container">
                  <img
                    src={ticket.ticket_type.event.image_url}
                    alt={ticket.ticket_type.event.name}
                    className="ticket-card__image"
                  />
                  <div className="ticket-card__qrcode">
                    <QRCodeSVG value={ticket.code} size={170} />
                  </div>
                </div>

                <div className="ticket-card__main_container">
                  <div className="ticket-card__main">
                    <div className="ticket-card__header">
                      <h2 className="ticket-card__event-name">
                        {ticket.ticket_type.event.name}
                      </h2>
                      <span className="ticket-card__type-badge">
                        {ticket.ticket_type.name}
                      </span>
                    </div>

                    <p className="ticket-card__location">
                      {location.street}, {location.number} —{" "}
                      {location.neighborhood}, {location.city}
                    </p>

                    <p className="ticket-card__date">
                      {formatDateRange(
                        ticket.ticket_type.event.start_date,
                        ticket.ticket_type.event.end_date
                      )}
                    </p>

                    <div className="ticket-card__footer">
                      <span className="ticket-card__price">
                        R$ {ticket.price_paid.toFixed(2)}
                      </span>
                      <span className="ticket-card__code" title={ticket.code}>
                        {ticket.code}
                      </span>
                      {ticket.check_ins.length > 0 && (
                        <span className="ticket-card__checkins">
                          {ticket.check_ins.length} check-in
                          {ticket.check_ins.length > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}