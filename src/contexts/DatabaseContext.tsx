import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import type { SQLiteDatabase } from 'expo-sqlite';
import { getDatabase } from '../database/connection';

interface DatabaseContextType {
  db: SQLiteDatabase | null;
  isReady: boolean;
}

const DatabaseContext = createContext<DatabaseContextType>({ db: null, isReady: false });

export function DatabaseProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<SQLiteDatabase | null>(null);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const database = await getDatabase();
        if (mounted) {
          setDb(database);
          setIsReady(true);
        }
      } catch (error) {
        console.error('Failed to initialize database:', error);
      }
    })();
    return () => { mounted = false; };
  }, []);

  return (
    <DatabaseContext.Provider value={{ db, isReady }}>
      {children}
    </DatabaseContext.Provider>
  );
}

export function useDatabase(): SQLiteDatabase {
  const { db } = useContext(DatabaseContext);
  if (!db) throw new Error('Database not initialized. Wrap your app in <DatabaseProvider>.');
  return db;
}

/** Null-safe version that returns null before DB is ready (use with useDatabaseReady guard) */
export function useDatabaseSafe(): SQLiteDatabase | null {
  const { db } = useContext(DatabaseContext);
  return db;
}

export function useDatabaseReady(): boolean {
  const { isReady } = useContext(DatabaseContext);
  return isReady;
}
