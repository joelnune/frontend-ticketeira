import { api } from "./client";

export interface Batch {
  id: number;
  price: string;
  quantity: number;
  sold_quantity: number;
  start_date: string;
  end_date: string;
  available_quantity: number;
}

export interface TicketType {
  id: number;
  name: string;
  description: string;
  price: string;
  quantity: number;
  current_batch: Batch | null;
}

export async function getTicketTypes(eventId: number): Promise<TicketType[]> {
  const response = await api.get<TicketType[]>(`/events/${eventId}/ticket-types`);
  return response.data;
}