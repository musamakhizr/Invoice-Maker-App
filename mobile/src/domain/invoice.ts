import type { Day } from '../kit/logic/calendar';

export type InvoiceItem = { name: string; quantity: number; price: number };

export type Invoice = {
  id: number;
  number: number;
  /** Your business as it is printed on this invoice, also after the settings have changed. */
  sender: string;
  senderDetails: string;
  /** How to pay, for example the bank account. */
  payment: string;
  /** The saved client. null when they were deleted: the printed name stays. */
  clientId: number | null;
  client: string;
  clientDetails: string;
  issuedOn: Day;
  /** null: no due day was agreed. */
  dueOn: Day | null;
  paidOn: Day | null;
  /** Percent, as typed. `invoiceTotals` treats anything above 100 as 100. */
  discount: number;
  tax: number;
  note: string;
  items: InvoiceItem[];
};

type InvoiceTotals = { subtotal: number; discountAmount: number; taxAmount: number; total: number };

const percent = (value: number) => Math.min(100, Math.max(0, value));

export function lineTotal(item: Pick<InvoiceItem, 'quantity' | 'price'>): number {
  return item.quantity * item.price;
}

/** Amounts are whole rupees, and `total` is always exactly `subtotal - discountAmount + taxAmount`. */
export function invoiceTotals(invoice: Pick<Invoice, 'discount' | 'tax' | 'items'>): InvoiceTotals {
  const exact = invoice.items.reduce((sum, item) => sum + lineTotal(item), 0);
  const reduced = exact * (1 - percent(invoice.discount) / 100);
  const subtotal = Math.round(exact);
  const afterDiscount = Math.round(reduced);
  const total = Math.round(reduced * (1 + percent(invoice.tax) / 100));
  return { subtotal, discountAmount: subtotal - afterDiscount, taxAmount: total - afterDiscount, total };
}

/** 27 becomes "0027". */
export function formatInvoiceNumber(number: number): string {
  return String(number).padStart(4, '0');
}

/** A line with neither a name nor a value is an empty box, not something to bill. */
export function isBlankItem(item: InvoiceItem): boolean {
  return item.name.trim() === '' && lineTotal(item) === 0;
}

/** Nothing was typed yet, so nothing is lost when it is thrown away. */
export function isBlankInvoice({ client, note, items }: Pick<Invoice, 'client' | 'note' | 'items'>): boolean {
  return !client.trim() && !note.trim() && items.every(isBlankItem);
}

type InvoiceProblem = { field: 'client' | 'items'; text: string };

/** What is still missing before the invoice can go out. */
export function invoiceProblem(invoice: Pick<Invoice, 'client' | 'items'>): InvoiceProblem | null {
  if (!invoice.client.trim()) return { field: 'client', text: 'Choose a client first.' };
  if (invoice.items.every(isBlankItem)) return { field: 'items', text: 'Add at least one item.' };
  return null;
}

export function numberProblem(invoice: Pick<Invoice, 'id' | 'number'>, others: Pick<Invoice, 'id' | 'number'>[]): string | null {
  if (!(invoice.number > 0)) return 'Please write a number above zero.';
  const used = others.some(({ id, number }) => id !== invoice.id && number === invoice.number);
  return used ? `Number ${formatInvoiceNumber(invoice.number)} is already used.` : null;
}
