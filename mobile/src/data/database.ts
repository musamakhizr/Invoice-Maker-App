import type { SQLiteDatabase } from 'expo-sqlite';

import { migrate } from '../kit/data/database';
import { EXAMPLES } from './examples';

export const DATABASE_NAME = 'invoice-maker.db';

/**
 * Each entry moves the database one version up. Never edit an entry that has shipped: add a new one.
 */
const MIGRATIONS = [
  `CREATE TABLE invoices (
     id INTEGER PRIMARY KEY,
     number INTEGER NOT NULL,
     sender TEXT NOT NULL,
     client TEXT NOT NULL,
     discount REAL NOT NULL CHECK (discount >= 0)
   );
   CREATE TABLE invoice_items (
     id INTEGER PRIMARY KEY,
     invoice_id INTEGER NOT NULL REFERENCES invoices(id) ON DELETE CASCADE,
     name TEXT NOT NULL,
     quantity REAL NOT NULL CHECK (quantity >= 0),
     price REAL NOT NULL CHECK (price >= 0)
   );
   CREATE INDEX invoice_items_by_invoice ON invoice_items(invoice_id);

   -- One example, so the first screen is not empty.
   INSERT INTO invoices (id, number, sender, client, discount) VALUES (1, 27, 'Noor Printing', 'Karachi Bakery', 10);
   INSERT INTO invoice_items (invoice_id, name, quantity, price) VALUES
     (1, 'Menu cards', 200, 45),
     (1, 'Shop banner', 1, 6500),
     (1, 'Stickers', 500, 8);`,

  // Version 2: saved clients, days, payment, tax, and the business in one place.
  `CREATE TABLE clients (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     -- The same name in other capitals is the same client.
     name TEXT NOT NULL COLLATE NOCASE UNIQUE CHECK (trim(name) <> ''),
     details TEXT NOT NULL DEFAULT '',
     phone TEXT NOT NULL DEFAULT ''
   );
   INSERT OR IGNORE INTO clients (name) SELECT trim(client) FROM invoices WHERE trim(client) <> '' ORDER BY id;

   ALTER TABLE invoices ADD COLUMN sender_details TEXT NOT NULL DEFAULT '';
   ALTER TABLE invoices ADD COLUMN payment TEXT NOT NULL DEFAULT '';
   ALTER TABLE invoices ADD COLUMN client_id INTEGER REFERENCES clients (id) ON DELETE SET NULL;
   ALTER TABLE invoices ADD COLUMN client_details TEXT NOT NULL DEFAULT '';
   ALTER TABLE invoices ADD COLUMN issued_on TEXT NOT NULL DEFAULT '';
   ALTER TABLE invoices ADD COLUMN due_on TEXT CHECK (due_on >= issued_on);
   ALTER TABLE invoices ADD COLUMN paid_on TEXT;
   ALTER TABLE invoices ADD COLUMN tax REAL NOT NULL DEFAULT 0 CHECK (tax >= 0);
   ALTER TABLE invoices ADD COLUMN note TEXT NOT NULL DEFAULT '';
   CREATE INDEX invoices_by_client ON invoices (client_id);
   -- Version 1 did not know the day. Without a due day no old invoice becomes late by itself.
   UPDATE invoices SET issued_on = date('now', 'localtime'), client_id = (SELECT id FROM clients WHERE name = trim(invoices.client));

   -- One row at most. No row means: nothing was set yet.
   CREATE TABLE business (
     id INTEGER PRIMARY KEY CHECK (id = 1),
     name TEXT NOT NULL DEFAULT '',
     details TEXT NOT NULL DEFAULT '',
     payment TEXT NOT NULL DEFAULT '',
     days INTEGER NOT NULL DEFAULT 14 CHECK (days BETWEEN 0 AND 365),
     tax REAL NOT NULL DEFAULT 0 CHECK (tax >= 0),
     -- 1 while the app holds nothing but the invented examples.
     examples INTEGER NOT NULL DEFAULT 0 CHECK (examples IN (0, 1))
   );
   INSERT INTO business (id, name) SELECT 1, sender FROM invoices ORDER BY id DESC LIMIT 1;`,
];

/** What the person has written, parents before children. For backup, restore and delete. */
export const TABLES = ['clients', 'invoices', 'invoice_items', 'business'];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  const version = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  await migrate(db, MIGRATIONS);
  // Only a new installation gets examples. Whoever used version 1 keeps exactly what they had.
  if (!version?.user_version) await db.withTransactionAsync(() => db.execAsync(EXAMPLES));
}
