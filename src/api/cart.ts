// api/cart.ts
import {api} from "./client";

export interface CartItem {
  id: number;
  cart_id: number;
  product_type: "ticket";
  product_id: number;
  batch_id: number;
  quantity: number;
  unit_price: string;
  created_at: string;
  ticket_type_name: string;
  event_name: string;
}

export async function getCartItems(): Promise<CartItem[]> {
  const response = await api.get<CartItem[]>("/cart/items/");
  return response.data;
}

export interface AddToCartPayload {
  product_type: "ticket";
  product_id: number;
  quantity: number;
}

export async function addToCartItem(payload: AddToCartPayload) {
  return api.post("/cart/items/", payload);
}