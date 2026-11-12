// types/auth.ts
export type UserType = "customer" | "producer";

export interface RegisterRequest {
  full_name: string;
  email: string;
  password: string;
  gender: string;
  phone_number: number;
  birth_date: string;
  user_type: UserType;
  num_cpf_cnpj: string;
}

export interface RegisterResponse {
  id: number;
  email: string;
  full_name: string;
  num_cpf_cnpj: string;
  birth_date: Date;
  gender: string;
  phone_number: string;
  user_type: UserType;
  is_active: boolean;
  created_at: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  access_token: string;
  token_type: string;
}

