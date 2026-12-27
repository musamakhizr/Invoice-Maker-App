import type { SQLiteDatabase } from 'expo-sqlite';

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
];

export async function prepareDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  for (let version = row?.user_version ?? 0; version < MIGRATIONS.length; version++) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(MIGRATIONS[version]!);
      await db.execAsync(`PRAGMA user_version = ${version + 1}`);
    });
  }
}
