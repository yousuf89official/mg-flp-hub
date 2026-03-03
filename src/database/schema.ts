// SQLite schema for MG Content Hub
// All tables use TEXT for IDs (UUID-style) and ISO timestamps

export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('flp','dealer','hq','creator')),
    dealerName TEXT NOT NULL,
    region TEXT NOT NULL,
    avatarUrl TEXT,
    points INTEGER DEFAULT 0,
    rank INTEGER DEFAULT 0,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS content_templates (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    pillar TEXT NOT NULL CHECK(pillar IN ('connection','purpose','culture')),
    funnelStage TEXT NOT NULL CHECK(funnelStage IN ('awareness','consideration','purchase')),
    format TEXT NOT NULL CHECK(format IN ('video','image','carousel')),
    campaign TEXT,
    thumbnail TEXT,
    doList TEXT DEFAULT '[]',
    dontList TEXT DEFAULT '[]',
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    pillar TEXT NOT NULL CHECK(pillar IN ('connection','purpose','culture')),
    funnelStage TEXT NOT NULL CHECK(funnelStage IN ('awareness','consideration','purchase')),
    priority TEXT NOT NULL CHECK(priority IN ('high','medium','low')),
    status TEXT NOT NULL DEFAULT 'assigned' CHECK(status IN ('assigned','in_progress','submitted','approved','rejected')),
    assignedTo TEXT REFERENCES users(id),
    points INTEGER DEFAULT 0,
    deadline TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS task_checklist_items (
    id TEXT PRIMARY KEY,
    taskId TEXT NOT NULL REFERENCES tasks(id),
    label TEXT NOT NULL,
    done INTEGER DEFAULT 0,
    sortOrder INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS submissions (
    id TEXT PRIMARY KEY,
    taskId TEXT REFERENCES tasks(id),
    flpId TEXT NOT NULL REFERENCES users(id),
    flpName TEXT NOT NULL,
    title TEXT NOT NULL,
    caption TEXT,
    mediaUri TEXT,
    socialUrl TEXT,
    status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
    feedback TEXT,
    reviewerId TEXT REFERENCES users(id),
    views INTEGER DEFAULT 0,
    engagement INTEGER DEFAULT 0,
    leads INTEGER DEFAULT 0,
    submittedAt TEXT DEFAULT (datetime('now')),
    reviewedAt TEXT
  );

  CREATE TABLE IF NOT EXISTS achievements (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id),
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    pointsAwarded INTEGER DEFAULT 0,
    unlockedAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id),
    type TEXT NOT NULL,
    title TEXT NOT NULL,
    body TEXT,
    read INTEGER DEFAULT 0,
    relatedId TEXT,
    createdAt TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS training_modules (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL,
    content TEXT NOT NULL,
    duration INTEGER DEFAULT 0,
    sortOrder INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS training_progress (
    id TEXT PRIMARY KEY,
    userId TEXT NOT NULL REFERENCES users(id),
    moduleId TEXT NOT NULL REFERENCES training_modules(id),
    completed INTEGER DEFAULT 0,
    completedAt TEXT,
    UNIQUE(userId, moduleId)
  );
`;

export const DROP_TABLES_SQL = `
  DROP TABLE IF EXISTS training_progress;
  DROP TABLE IF EXISTS training_modules;
  DROP TABLE IF EXISTS notifications;
  DROP TABLE IF EXISTS achievements;
  DROP TABLE IF EXISTS submissions;
  DROP TABLE IF EXISTS task_checklist_items;
  DROP TABLE IF EXISTS tasks;
  DROP TABLE IF EXISTS content_templates;
  DROP TABLE IF EXISTS users;
`;
