import type { SQLiteDatabase } from 'expo-sqlite';

import { invoiceTotals, type Invoice, type InvoiceItem } from '../domain/invoice';

type InvoiceRow = Omit<Invoice, 'items'>;
type ItemRow = InvoiceItem & { invoice_id: number };

export type InvoiceSummary = { id: number; number: number; client: string; total: number };

export async function listInvoices(db: SQLiteDatabase): Promise<InvoiceSummary[]> {
  const invoices = await db.getAllAsync<InvoiceRow>('SELECT * FROM invoices ORDER BY id DESC');
  const items = await db.getAllAsync<ItemRow>('SELECT * FROM invoice_items');
  return invoices.map(({ id, number, client, discount }) => ({
    id,
    number,
    client,
    total: invoiceTotals({ discount, items: items.filter((item) => item.invoice_id === id) }).total,
  }));
}

export async function loadInvoice(db: SQLiteDatabase, id: number): Promise<Invoice> {
  const row = await db.getFirstAsync<InvoiceRow>('SELECT * FROM invoices WHERE id = ?', id);
  if (!row) throw new Error(`Invoice ${id} does not exist`);
  const items = await db.getAllAsync<InvoiceItem>(
    'SELECT id, name, quantity, price FROM invoice_items WHERE invoice_id = ? ORDER BY id',
    id,
  );
  return { ...row, items };
}

export async function latestInvoiceId(db: SQLiteDatabase): Promise<number | null> {
  const row = await db.getFirstAsync<{ id: number }>('SELECT id FROM invoices ORDER BY id DESC LIMIT 1');
  return row?.id ?? null;
}

/** The new invoice gets the next number and the sender of the latest invoice, with one empty line. */
export async function createInvoice(db: SQLiteDatabase): Promise<number> {
  const { lastInsertRowId } = await db.runAsync(
    `INSERT INTO invoices (number, sender, client, discount)
     SELECT COALESCE(MAX(number), 0) + 1,
            COALESCE((SELECT sender FROM invoices ORDER BY id DESC LIMIT 1), ''), '', 0
     FROM invoices`,
  );
  await addItem(db, lastInsertRowId);
  return lastInsertRowId;
}

export async function saveInvoiceDetails(db: SQLiteDatabase, invoice: InvoiceRow): Promise<void> {
  await db.runAsync(
    'UPDATE invoices SET number = ?, sender = ?, client = ?, discount = ? WHERE id = ?',
    invoice.number,
    invoice.sender,
    invoice.client,
    invoice.discount,
    invoice.id,
  );
}

export async function deleteInvoice(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM invoices WHERE id = ?', id);
}

export async function addItem(db: SQLiteDatabase, invoiceId: number): Promise<InvoiceItem> {
  const { lastInsertRowId } = await db.runAsync(
    "INSERT INTO invoice_items (invoice_id, name, quantity, price) VALUES (?, '', 1, 0)",
    invoiceId,
  );
  return { id: lastInsertRowId, name: '', quantity: 1, price: 0 };
}

export async function saveItem(db: SQLiteDatabase, item: InvoiceItem): Promise<void> {
  await db.runAsync(
    'UPDATE invoice_items SET name = ?, quantity = ?, price = ? WHERE id = ?',
    item.name,
    item.quantity,
    item.price,
    item.id,
  );
}

export async function removeItem(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM invoice_items WHERE id = ?', id);
}
