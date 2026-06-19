import { createContext, useContext, useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";

interface User { id: number; name: string; email: string; role: string; phone?: string; retailer?: any; addresses?: any[] }
interface AuthCtx { user: User | null; loading: boolean; login: (email: string, password: string) => Promise<User>; logout: () => Promise<void>; register: (data: any) => Promise<void> }

const AuthContext = createContext<AuthCtx>({} as AuthCtx);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["me"], queryFn: () => api.get("/auth/me").then(r => r.user).catch(() => null), retry: false });

  async function login(email: string, password: string) {
    const r = await api.post("/auth/login", { email, password });
    qc.setQueryData(["me"], r.user);
    qc.invalidateQueries({ queryKey: ["cart"] });
    return r.user as User;
  }

  async function logout() {
    await api.post("/auth/logout", {});
    qc.setQueryData(["me"], null);
    qc.clear();
  }

  async function register(data: any) {
    const r = await api.post("/auth/register", data);
    qc.setQueryData(["me"], r.user);
  }

  return (
    <AuthContext.Provider value={{ user: data || null, loading: isLoading, login, logout, register }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
