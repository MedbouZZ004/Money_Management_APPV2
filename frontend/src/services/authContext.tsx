import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import api from "./api";
import type { AuthDTO, AuthResponse } from "../types";

interface AuthContextType {
  token: string | null;
  email: string | null;
  login: (data: AuthDTO) => Promise<void>;
  signup: (data: { fullName: string; email: string; password: string }) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));
  const [email, setEmail] = useState<string | null>(localStorage.getItem("email"));

  useEffect(() => {
    if (token) {
      localStorage.setItem("token", token);
    } else {
      localStorage.removeItem("token");
    }
  }, [token]);

  useEffect(() => {
    if (email) {
      localStorage.setItem("email", email);
    } else {
      localStorage.removeItem("email");
    }
  }, [email]);

  const login = async (data: AuthDTO) => {
    const res = await api.post<AuthResponse>("/auth/login", data);
    setToken(res.data.token);
    setEmail(res.data.email);
  };

  const signup = async (data: { fullName: string; email: string; password: string }) => {
    await api.post("/profiles", data);
  };

  const logout = () => {
    setToken(null);
    setEmail(null);
    localStorage.removeItem("token");
    localStorage.removeItem("email");
  };

  return (
    <AuthContext.Provider value={{ token, email, login, signup, logout, isAuthenticated: !!token }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
