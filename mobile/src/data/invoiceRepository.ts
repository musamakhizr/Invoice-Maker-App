import type { SQLiteDatabase } from 'expo-sqlite';

import type { Invoice, InvoiceItem } from '../domain/invoice';
import type { Business, Client } from '../domain/office';
import { shiftDays, type Day } from '../kit/logic/calendar';

type Office = { invoices: Invoice[]; clients: Client[]; business: Business; onlyExamples: boolean };

const NO_BUSINESS: Business = { name: '', details: '', payment: '', days: 14, tax: 0 };

export async function loadOffice(db: SQLiteDatabase): Promise<Office> {
  const invoices = await db.getAllAsync<Omit<Invoice, 'items'>>(
    `SELECT id, number, sender, sender_details AS senderDetails, payment, client_id AS clientId, client, client_details AS clientDetails,
            issued_on AS issuedOn, due_on AS dueOn, paid_on AS paidOn, discount, tax, note
     FROM invoices ORDER BY id`,
  );
  const items = new Map<number, InvoiceItem[]>(invoices.map(({ id }) => [id, []]));
  for (const { invoiceId, ...item } of await db.getAllAsync<InvoiceItem & { invoiceId: number }>(
    'SELECT invoice_id AS invoiceId, name, quantity, price FROM invoice_items ORDER BY id',
  )) {
    items.get(invoiceId)?.push(item);
  }
  const row = await db.getFirstAsync<Business & { examples: number }>('SELECT name, details, payment, days, tax, examples FROM business');
  const { examples, ...business } = row ?? { ...NO_BUSINESS, examples: 0 };
  return {
    invoices: invoices.map((invoice) => ({ ...invoice, items: items.get(invoice.id)! })),
    clients: await db.getAllAsync<Client>('SELECT id, name, details, phone FROM clients ORDER BY id'),
    business,
    onlyExamples: examples === 1,
  };
}

type NewInvoice = Omit<Invoice, 'id' | 'number'>;

export function emptyInvoice(business: Business, today: Day, client?: Client): NewInvoice {
  return {
    sender: business.name,
    senderDetails: business.details,
    payment: business.payment,
    clientId: client?.id ?? null,
    client: client?.name ?? '',
    clientDetails: client?.details ?? '',
    issuedOn: today,
    dueOn: business.days ? shiftDays(today, business.days) : null,
    paidOn: null,
    discount: 0,
    tax: business.tax,
    note: '',
    items: [],
  };
}

/** The same work for the same client again: today, not paid, and with the business as it is now. */
export function copyOf(invoice: Invoice, business: Business, today: Day): NewInvoice {
  const { clientId, client, clientDetails, discount, tax, note, items } = invoice;
  return { ...emptyInvoice(business, today), clientId, client, clientDetails, discount, tax, note, items };
}

/** Gives the invoice the next free number. */
export async function addInvoice(db: SQLiteDatabase, invoice: NewInvoice): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    const created = await db.runAsync(
      "INSERT INTO invoices (number, sender, client, discount, issued_on) SELECT COALESCE(MAX(number), 0) + 1, '', '', 0, ? FROM invoices",
      invoice.issuedOn,
    );
    id = created.lastInsertRowId;
    const row = await db.getFirstAsync<{ number: number }>('SELECT number FROM invoices WHERE id = ?', id);
    await write(db, { ...invoice, id, number: row!.number });
  });
  return id;
}

export async function saveInvoice(db: SQLiteDatabase, invoice: Invoice): Promise<void> {
  await db.withTransactionAsync(() => write(db, invoice));
}

async function write(db: SQLiteDatabase, invoice: Invoice): Promise<void> {
  await db.runAsync(
    `UPDATE invoices SET number = ?, sender = ?, sender_details = ?, payment = ?, client_id = ?, client = ?, client_details = ?,
       issued_on = ?, due_on = ?, paid_on = ?, discount = ?, tax = ?, note = ? WHERE id = ?`,
    invoice.number,
    invoice.sender,
    invoice.senderDetails,
    invoice.payment,
    invoice.clientId,
    invoice.client,
    invoice.clientDetails,
    invoice.issuedOn,
    invoice.dueOn,
    invoice.paidOn,
    invoice.discount,
    invoice.tax,
    invoice.note,
    invoice.id,
  );
  await db.runAsync('DELETE FROM invoice_items WHERE invoice_id = ?', invoice.id);
  for (const { name, quantity, price } of invoice.items) {
    await db.runAsync('INSERT INTO invoice_items (invoice_id, name, quantity, price) VALUES (?, ?, ?, ?)', invoice.id, name, quantity, price);
  }
}

export async function setPaid(db: SQLiteDatabase, id: number, paidOn: Day | null): Promise<void> {
  await db.runAsync('UPDATE invoices SET paid_on = ? WHERE id = ?', paidOn, id);
}

export async function removeInvoice(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM invoices WHERE id = ?', id);
}

export type ClientDraft = Omit<Client, 'id'>;

/** Finds the client by name or adds them, and keeps the newest address and number. */
export async function saveClientByName(db: SQLiteDatabase, { name, details, phone }: ClientDraft): Promise<Client> {
  await db.runAsync('INSERT INTO clients (name, details, phone) VALUES (?, ?, ?) ON CONFLICT (name) DO UPDATE SET details = excluded.details, phone = excluded.phone', name, details, phone);
  return (await db.getFirstAsync<Client>('SELECT id, name, details, phone FROM clients WHERE name = ?', name))!;
}

export async function updateClient(db: SQLiteDatabase, { id, name, details, phone }: Client): Promise<void> {
  await db.runAsync('UPDATE clients SET name = ?, details = ?, phone = ? WHERE id = ?', name, details, phone, id);
}

/** Their invoices stay, with the printed name. */
export async function removeClient(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM clients WHERE id = ?', id);
}

export async function saveBusiness(db: SQLiteDatabase, { name, details, payment, days, tax }: Business): Promise<void> {
  await db.runAsync(
    `INSERT INTO business (id, name, details, payment, days, tax) VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT (id) DO UPDATE SET name = excluded.name, details = excluded.details, payment = excluded.payment, days = excluded.days, tax = excluded.tax`,
    name,
    details,
    payment,
    days,
    tax,
  );
}
