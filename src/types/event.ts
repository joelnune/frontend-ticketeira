// types/event.ts
export interface EventLocation {
  id: number;
  zip_code: string;
  street: string;
  number: string;
  complement: string | null;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
}

export interface Event {
  id: number;
  name: string;
  type: string;
  description: string;
  image_url: string | null;
  start_date: string;
  end_date: string;
  location: EventLocation;
  public: boolean;
  subject: string;
}

export interface EventSession {
  id: number;
  event_id: number;
  starts_at: string;
  ends_at: string;
  created_at: string;
  updated_at: string | null;
}

export type EventType = "padrao" | "festival" | "sessao";

export interface Batch {
 "id": 5,
  "price": number,
  "quantity": number,
  "sold_quantity": number,
  "start_date": Date,
  "end_date": Date,
  "available_quantity": number
          }
export interface TicketType {
  id: number;
  event_id: number;
  name: string;
  description: string;
  price: number;
  quantity: number;
  session_ids: number[];
  created_at: string;
  updated_at: string | null;
  current_batch: Batch | null;
}

export interface CreateTicketTypePayload {
  name: string;
  description: string;
  price: number;
  quantity: number;
  session_ids: number[];
}