// context/AuthContext.tsx
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { login as loginRequest } from "../api/auth";
import { saveAuthData, getAccessToken, clearAuthData } from "../lib/storage";
import { getUserIdFromToken } from "../lib/jwt";
import { isTokenExpired } from "../utils/jwt";

interface User {
  id: number;
}

interface AuthContextType {
  isAuthenticated: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function getValidToken(): string | null {
  const token = getAccessToken();

  if (!token) {
    return null;
  }

  if (isTokenExpired(token)) {
    clearAuthData();
    return null;
  }

  return token;
}

function buildUserFromToken(): User | null {
  const token = getValidToken();

  if (!token) {
    return null;
  }

  const id = getUserIdFromToken(token);
  return id !== null ? { id } : null;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(
    !!getValidToken()
  );
  const [user, setUser] = useState<User | null>(buildUserFromToken());

  async function login(email: string, password: string) {
    const data = await loginRequest({ email, password });
    saveAuthData(data.access_token, data.token_type);
    setIsAuthenticated(true);
    setUser(buildUserFromToken());
  }

  function logout() {
    clearAuthData();
    setIsAuthenticated(false);
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ isAuthenticated, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de um AuthProvider");
  }
  return context;
}