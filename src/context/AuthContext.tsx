"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { api, getApiErrorMessage } from "@/lib/api";
import type { ApiSuccess, User, UserDesignation } from "@/types";

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  designation: UserDesignation;
  college?: string;
  department?: string;
  course?: string;
  year?: string;
  bio?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const refreshUser = useCallback(async (): Promise<User | null> => {
    try {
      const response = await api.get<ApiSuccess<{ user: User }>>("/auth/me");
      const currentUser = response.data.data.user;
      setUser(currentUser);
      return currentUser;
    } catch {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    api
      .get<ApiSuccess<{ user: User }>>("/auth/me")
      .then((response) => {
        if (active) {
          setUser(response.data.data.user);
        }
      })
      .catch(() => {
        if (active) {
          setUser(null);
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string): Promise<User> => {
    try {
      const response = await api.post<ApiSuccess<{ user: User }>>("/auth/login", {
        email,
        password,
      });
      const loggedInUser = response.data.data.user;
      setUser(loggedInUser);
      return loggedInUser;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to sign in"));
      throw error;
    }
  }, []);

  const register = useCallback(async (payload: RegisterInput): Promise<User> => {
    try {
      const response = await api.post<ApiSuccess<{ user: User }>>("/auth/register", payload);
      const createdUser = response.data.data.user;
      setUser(createdUser);
      return createdUser;
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Unable to create account"));
      throw error;
    }
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      await api.post("/auth/logout");
      setUser(null);
      toast.success("Signed out successfully");
    } catch (error) {
      toast.error(getApiErrorMessage(error, "Failed to sign out"));
      throw error;
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
