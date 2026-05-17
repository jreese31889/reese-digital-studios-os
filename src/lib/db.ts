import Database from 'better-sqlite3';
import path from 'path';

// Initialize the database
const dbPath = path.resolve('data.db');
const db = new Database(dbPath);

// Create tables if they don't exist
db.exec(`
  CREATE TABLE IF NOT EXISTS leads (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    businessName TEXT,
    phone TEXT,
    revenue TEXT,
    status TEXT DEFAULT 'new',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    leadId INTEGER,
    email TEXT,
    amount INTEGER,
    plan TEXT,
    stripePaymentIntentId TEXT,
    status TEXT DEFAULT 'pending',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(leadId) REFERENCES leads(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );

  CREATE TABLE IF NOT EXISTS clients (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    businessName TEXT,
    contactName TEXT,
    email TEXT,
    phone TEXT,
    plan TEXT,
    status TEXT DEFAULT 'active',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS projects (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clientId INTEGER,
    name TEXT,
    status TEXT DEFAULT 'in_progress',
    progress INTEGER DEFAULT 0,
    deadline DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(clientId) REFERENCES clients(id)
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    projectId INTEGER,
    title TEXT,
    priority TEXT DEFAULT 'medium',
    status TEXT DEFAULT 'todo',
    dueDate DATETIME,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(projectId) REFERENCES projects(id)
  );

  CREATE TABLE IF NOT EXISTS contracts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    clientId INTEGER,
    serviceDescription TEXT,
    fee INTEGER,
    startDate DATETIME,
    endDate DATETIME,
    status TEXT DEFAULT 'draft',
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(clientId) REFERENCES clients(id)
  );
`);

// Initialize default settings
const initSettings = () => {
  const stmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
  stmt.run('agency_name', 'Reese Digital Studios');
  stmt.run('support_email', 'jreese31889@gmail.com');
  stmt.run('calendly_url', 'https://calendly.com/reesedigitalstudios');
};
initSettings();

// Add notes column if it doesn't exist
try {
  db.exec('ALTER TABLE leads ADD COLUMN notes TEXT');
} catch (e) {
  // Column already exists or other error
}

export const saveLead = (lead: any) => {
  const stmt = db.prepare(`
    INSERT INTO leads (name, email, businessName, phone, revenue, status)
    VALUES (@name, @email, @businessName, @phone, @revenue, @status)
  `);
  return stmt.run({
    name: lead.name || '',
    email: lead.email || '',
    businessName: lead.businessName || '',
    phone: lead.phone || '',
    revenue: lead.revenue || '',
    status: lead.status || 'new'
  });
};

export const getLeads = () => {
  return db.prepare('SELECT * FROM leads ORDER BY createdAt DESC').all();
};

export const updateLead = (id: string | number, updates: any) => {
  const { status, notes } = updates;
  const stmt = db.prepare('UPDATE leads SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?');
  return stmt.run(status, notes, id);
};

export const saveOrder = (order: any) => {
  const stmt = db.prepare(`
    INSERT INTO orders (email, amount, plan, stripePaymentIntentId, status)
    VALUES (@email, @amount, @plan, @stripePaymentIntentId, @status)
  `);
  return stmt.run({
    email: order.email,
    amount: order.amount,
    plan: order.plan,
    stripePaymentIntentId: order.stripePaymentIntentId,
    status: 'paid'
  });
};

export const getOrders = () => {
  return db.prepare('SELECT * FROM orders ORDER BY createdAt DESC').all();
};

export const getSettings = () => {
  const settings = db.prepare('SELECT * FROM settings').all();
  return settings.reduce((acc: any, curr: any) => {
    acc[curr.key] = curr.value;
    return acc;
  }, {});
};

export const updateSetting = (key: string, value: string) => {
  const stmt = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  return stmt.run(key, value);
};

// --- Clients ---
export const getClients = () => {
  return db.prepare('SELECT * FROM clients ORDER BY createdAt DESC').all();
};

export const saveClient = (client: any) => {
  const stmt = db.prepare(`
    INSERT INTO clients (businessName, contactName, email, phone, plan, status)
    VALUES (@businessName, @contactName, @email, @phone, @plan, @status)
  `);
  return stmt.run(client);
};

// --- Projects ---
export const getProjects = () => {
  return db.prepare(`
    SELECT p.*, c.businessName as clientName 
    FROM projects p 
    JOIN clients c ON p.clientId = c.id 
    ORDER BY p.createdAt DESC
  `).all();
};

export const saveProject = (project: any) => {
  const stmt = db.prepare(`
    INSERT INTO projects (clientId, name, status, progress, deadline)
    VALUES (@clientId, @name, @status, @progress, @deadline)
  `);
  return stmt.run(project);
};

// --- Tasks ---
export const getTasks = () => {
  return db.prepare(`
    SELECT t.*, p.name as projectName 
    FROM tasks t 
    JOIN projects p ON t.projectId = p.id 
    ORDER BY t.dueDate ASC
  `).all();
};

export const saveTask = (task: any) => {
  const stmt = db.prepare(`
    INSERT INTO tasks (projectId, title, priority, status, dueDate)
    VALUES (@projectId, @title, @priority, @status, @dueDate)
  `);
  return stmt.run(task);
};

// --- Contracts ---
export const getContracts = () => {
  return db.prepare(`
    SELECT k.*, c.businessName as clientName 
    FROM contracts k 
    JOIN clients c ON k.clientId = c.id 
    ORDER BY k.createdAt DESC
  `).all();
};

export const saveContract = (contract: any) => {
  const stmt = db.prepare(`
    INSERT INTO contracts (clientId, serviceDescription, fee, startDate, endDate, status)
    VALUES (@clientId, @serviceDescription, @fee, @startDate, @endDate, @status)
  `);
  return stmt.run(contract);
};

export const deleteContract = (id: number) => {
  const stmt = db.prepare('DELETE FROM contracts WHERE id = ?');
  return stmt.run(id);
};

export default db;
