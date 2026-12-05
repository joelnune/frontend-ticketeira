import { api } from "./client";

import type { CreateTicketTypePayload, EventSession, TicketType} from "../types/event";

export async function getMyEvents(): Promise<Event[]> {
  const response = await api.get<Event[]>("/events/me/");
  return response.data;
}

export async function getEvent(eventId: number): Promise<Event> {
  const response = await api.get<Event>(`/events/${eventId}`);
  return response.data;
}

export async function getEventSessions(
  eventId: number
): Promise<EventSession[]> {
  const response = await api.get<EventSession[]>(
    `/events/${eventId}/sessions`
  );
  return response.data;
}

export async function getEventTicketTypes(
  eventId: number
): Promise<TicketType[]> {
  const response = await api.get<TicketType[]>(
    `/events/${eventId}/ticket-types`
  );
  return response.data;
}

export async function createTicketType(
  eventId: number,
  payload: CreateTicketTypePayload
): Promise<TicketType> {
  const response = await api.post<TicketType>(
    `/events/${eventId}/ticket-types`,
    payload
  );
  return response.data;
}

export async function updateEventImageUrl(eventId: number, imageUrl: string): Promise<void> {
  await api.patch(`/events/${eventId}`, { image_url: imageUrl });
}

// api/events.ts
export async function updateEventInfo(
  eventId: number,
  payload: {
    title: string;
    description: string;
    start_date: string;
    end_date: string;
    location: {
      zip_code: string;
      street: string;
      number: string;
      complement: string;
      neighborhood: string;
      city: string;
      state: string;
      country: string;
    };
  }
): Promise<void> {
  await api.patch(`/events/${eventId}`, payload);
}

// api/events.ts
export async function publishEvent(eventId: number): Promise<void> {
  await api.get(`/events/publish/${eventId}`);
}

export interface EventListItem {
  id: number;
  name: string;
  type: string;
  subject_id: number;
  description: string;
  image_url: string;
  start_date: string;
  end_date: string;
  location: {
    zip_code: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    country: string;
    id: number;
  };
  public: boolean;
}

export interface Event{
  id: number;
  name: string;
  type: string;
  subject_id: number;
  description: string;
  image_url: string;
  start_date: string;
  end_date: string;
  location: {
    zip_code: string;
    street: string;
    number: string;
    complement: string;
    neighborhood: string;
    city: string;
    state: string;
    country: string;
    id: number;
  };
  public: boolean;
}

export async function getEvents(limit = 10): Promise<EventListItem[]> {
  const response = await api.get<EventListItem[]>("/events", {
    params: { limit, public: true }
  });
  return response.data;
}

export interface SearchEventsParams {
  name?: string;
  type?: string;
  subject_id?: number;
  city?: string;
  state?: string;
  start_date_from?: string;
  start_date_to?: string;
  status?: string;
  limit?: number;
}

export async function searchEvents(params: SearchEventsParams): Promise<Event[]> {
  const { limit = 10, ...filters } = params;

  const response = await api.get<Event[]>("/events", {
    params: {
      public: true,
      limit,
      ...filters,
    },
  });

  return response.data;
}

export async function createEventSession(
  eventId: number,
  data: { starts_at: string; ends_at: string }
): Promise<EventSession> {
  const response = await api.post<EventSession>(
    `/events/${eventId}/sessions`,
    data
  );
  return response.data;
}

export async function updateEventSession(
  eventId: number,
  sessionId: number,
  data: { starts_at: string; ends_at: string }
): Promise<EventSession> {
  const response = await api.patch<EventSession>(
    `/events/${eventId}/sessions/${sessionId}`,
    data
  );
  return response.data;
}

export async function deleteEventSession(
  eventId: number,
  sessionId: number
): Promise<void> {
  await api.delete(`/events/${eventId}/sessions/${sessionId}`);
}