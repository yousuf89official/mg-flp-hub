import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import { CREATE_TABLES_SQL } from './schema';
import { seedDatabase } from './seed';

let dbInstance: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) return dbInstance;

  if (Platform.OS === 'web') {
    // expo-sqlite supports web via OPFS since SDK 51
    dbInstance = await SQLite.openDatabaseAsync('mg_content_hub.db');
  } else {
    dbInstance = await SQLite.openDatabaseAsync('mg_content_hub.db');
  }

  // Enable WAL mode for better performance
  await dbInstance.execAsync('PRAGMA journal_mode = WAL;');
  await dbInstance.execAsync('PRAGMA foreign_keys = ON;');

  // Create tables
  await dbInstance.execAsync(CREATE_TABLES_SQL);

  // Check if seed is needed
  const result = await dbInstance.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM users'
  );
  if (!result || result.count === 0) {
    await seedDatabase(dbInstance);
  }

  return dbInstance;
}

export async function resetDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (dbInstance) {
    await dbInstance.closeAsync();
    dbInstance = null;
  }
  await SQLite.deleteDatabaseAsync('mg_content_hub.db');
  return getDatabase();
}
