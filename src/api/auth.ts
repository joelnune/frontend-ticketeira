// api/auth.ts
import { api } from "./client";
import type { LoginRequest, LoginResponse, RegisterRequest, RegisterResponse } from "../types/auth";

export async function registerUser(
  payload: RegisterRequest
): Promise<RegisterResponse> {
  const { data } = await api.post<RegisterResponse>("/users", payload);
  return data;
}

export async function confirmEmail(token: string): Promise<void> {
  await api.post("/users/confirm/", { token });
}

export async function activateAccount(token: string): Promise<{ message: string }> {
  const { data } = await api.get<{ message: string }>("/users/activate", {
    params: { token },
  });
  return data;
}

export async function login(payload: LoginRequest): Promise<LoginResponse> {
  const response = await api.post<LoginResponse>("/users/login", payload);
  return response.data;
}

