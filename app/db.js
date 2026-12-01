// Testovací data v paměti. Tokeny jsou smyšlené a platí jen v tomto demu.
import { DatabaseSync } from 'node:sqlite';

export const users = {
  'demo-token-alice': { name: 'alice', tenant: 'firma-a', role: 'member' },
  'demo-token-bob': { name: 'bob', tenant: 'firma-b', role: 'admin' },
  // Role, kterou tabulka oprávnění nezná (např. po migraci).
  'demo-token-eve': { name: 'eve', tenant: 'firma-a', role: 'legacy' },
};

export const permissions = {
  member: { export: false },
  admin: { export: true },
};

export function createDb() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE invoices (id INTEGER PRIMARY KEY, tenant TEXT, title TEXT, amount INTEGER);
    INSERT INTO invoices VALUES
      (1, 'firma-a', 'Hosting', 1200),
      (2, 'firma-a', 'Licence', 800),
      (3, 'firma-b', 'Konzultace', 5000);
  `);
  return db;
}
