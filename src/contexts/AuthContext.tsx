import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import { userRepository, UserRow } from '../database/repositories/userRepository';

export type UserRole = 'flp' | 'dealer' | 'hq' | 'creator';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  dealerName: string;
  region: string;
  avatarUrl?: string | null;
  points: number;
  rank: number;
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, db: SQLiteDatabase) => Promise<boolean>;
  loginDirect: (user: User) => void;
  logout: () => void;
  refreshUser: (db: SQLiteDatabase) => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function rowToUser(row: UserRow): User {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    role: row.role,
    dealerName: row.dealerName,
    region: row.region,
    avatarUrl: row.avatarUrl,
    points: row.points,
    rank: row.rank,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  const login = useCallback(async (email: string, db: SQLiteDatabase): Promise<boolean> => {
    const row = await userRepository.getByEmail(db, email.toLowerCase().trim());
    if (!row) return false;
    setUser(rowToUser(row));
    return true;
  }, []);

  const loginDirect = useCallback((u: User) => {
    setUser(u);
  }, []);

  const logout = useCallback(() => {
    setUser(null);
  }, []);

  const refreshUser = useCallback(async (db: SQLiteDatabase) => {
    if (!user) return;
    const row = await userRepository.getById(db, user.id);
    if (row) setUser(rowToUser(row));
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, loginDirect, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
