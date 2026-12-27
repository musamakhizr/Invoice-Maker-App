export type InvoiceItem = { id: number; name: string; quantity: number; price: number };

export type Invoice = {
  id: number;
  number: number;
  sender: string;
  client: string;
  /** Percent, as typed. `invoiceTotals` treats anything above 100 as 100. */
  discount: number;
  items: InvoiceItem[];
};

export type InvoiceTotals = { subtotal: number; discountAmount: number; total: number };

export function lineTotal(item: Pick<InvoiceItem, 'quantity' | 'price'>): number {
  return item.quantity * item.price;
}

/** Amounts are whole rupees, and `total` is always exactly `subtotal - discountAmount`. */
export function invoiceTotals(invoice: Pick<Invoice, 'discount' | 'items'>): InvoiceTotals {
  const exactSubtotal = invoice.items.reduce((sum, item) => sum + lineTotal(item), 0);
  const percent = Math.min(100, Math.max(0, invoice.discount));
  const subtotal = Math.round(exactSubtotal);
  const total = Math.round(exactSubtotal * (1 - percent / 100));
  return { subtotal, discountAmount: subtotal - total, total };
}

/** 27 becomes "0027". */
export function formatInvoiceNumber(number: number): string {
  return String(number).padStart(4, '0');
}

/** A line with neither a name nor a value is an empty box, not something to bill. */
export function isBlankItem(item: InvoiceItem): boolean {
  return item.name.trim() === '' && lineTotal(item) === 0;
}
