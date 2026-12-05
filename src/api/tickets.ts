// api/tickets.ts
import api from "./axios";

export type Ticket = {
  id: number;
  price_paid: number;
  code: string;

  ticket_type: {
    name: string;
    description: string;
    event: {
      name: string;
      image_url: string;
      start_date: string;
      end_date: string;
      location: {
        city: string;
        neighborhood: string;
        street: string;
        number: string;
      };

    };
    ticket_sessions: Array<{
    id: number;
    }>;

  };

  check_ins: Array<{
    event_session_id: number;
    checked_in_at: string;
  }>;
};

export async function getTickets(signal?: AbortSignal): Promise<Ticket[]> {
  const response = await api.get<Ticket[]>("/tickets", { signal });
  return response.data;
}