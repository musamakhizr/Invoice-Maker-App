import { shiftMonth, type Day } from '../kit/logic/calendar';
import { formatInvoiceNumber, invoiceTotals, isBlankItem, type Invoice, type InvoiceItem } from './invoice';

export type Client = { id: number; name: string; /** Address or tax number, as it is printed. */ details: string; phone: string };

/** What every new invoice starts with. */
export type Business = { name: string; details: string; payment: string; /** Days to pay. */ days: number; tax: number };

export type State = 'unfinished' | 'open' | 'late' | 'paid';

/** An invoice with everything the lists need. */
export type Bill = { invoice: Invoice; total: number; state: State };

function stateOf(invoice: Invoice, today: Day): State {
  if (invoice.paidOn) return 'paid';
  if (!invoice.client.trim() || invoice.items.every(isBlankItem)) return 'unfinished';
  return invoice.dueOn && invoice.dueOn < today ? 'late' : 'open';
}

/** The highest number first. */
export function makeBills(invoices: Invoice[], today: Day): Bill[] {
  return invoices
    .map((invoice) => ({ invoice, total: invoiceTotals(invoice).total, state: stateOf(invoice, today) }))
    .sort((a, b) => b.invoice.number - a.invoice.number || b.invoice.id - a.invoice.id);
}

const MS_PER_DAY = 86_400_000;

export function daysBetween(from: Day, to: Day): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / MS_PER_DAY);
}

const countDays = (days: number) => (days === 1 ? '1 day' : `${days} days`);

export function describeState({ invoice, state }: Bill, today: Day): string {
  if (state === 'unfinished') return 'Not finished';
  if (state === 'paid') return 'Paid';
  if (!invoice.dueOn) return 'Open';
  const days = daysBetween(today, invoice.dueOn);
  if (days < 0) return `${countDays(-days)} late`;
  if (days === 0) return 'Due today';
  return days === 1 ? 'Due tomorrow' : `Due in ${countDays(days)}`;
}

export type Filter = 'all' | 'open' | 'late' | 'paid';

/** Open is everything that is not paid, also what is late. */
export function filterBills(bills: Bill[], filter: Filter, search: string): Bill[] {
  const words = search.trim().toLowerCase();
  return bills.filter(({ invoice, state }) => {
    const fits = filter === 'all' || state === filter || (filter === 'open' && state === 'late');
    return fits && (!words || [invoice.client, formatInvoiceNumber(invoice.number), ...invoice.items.map(({ name }) => name)].some((text) => text.toLowerCase().includes(words)));
  });
}

export function openSums(bills: Bill[]): { open: number; late: number; count: number } {
  const sums = { open: 0, late: 0, count: 0 };
  for (const { state, total } of bills) {
    if (state !== 'open' && state !== 'late') continue;
    sums.open += total;
    sums.count += 1;
    if (state === 'late') sums.late += total;
  }
  return sums;
}

type MonthSums = { month: Day; billed: number; received: number };

/** The months up to the one of `day`, the oldest first. Money counts as received on the day it was paid. */
export function monthsUpTo(bills: Bill[], day: Day, count: number): MonthSums[] {
  return Array.from({ length: count }, (_, index) => {
    const month = shiftMonth(day, index - count + 1);
    const next = shiftMonth(month, 1);
    const inside = (on: Day | null) => on !== null && on >= month && on < next;
    const sums: MonthSums = { month, billed: 0, received: 0 };
    for (const { invoice, total, state } of bills) {
      if (state !== 'unfinished' && inside(invoice.issuedOn)) sums.billed += total;
      if (inside(invoice.paidOn)) sums.received += total;
    }
    return sums;
  });
}

type ClientSums = { client: Client; billed: number; open: number; bills: Bill[] };

/** The client with the largest open amount first, then the one with the most business. */
export function clientSums(clients: Client[], bills: Bill[]): ClientSums[] {
  return clients
    .map((client) => {
      const own = bills.filter(({ invoice }) => invoice.clientId === client.id);
      const finished = own.filter(({ state }) => state !== 'unfinished');
      return { client, bills: own, billed: finished.reduce((sum, { total }) => sum + total, 0), open: openSums(own).open };
    })
    .sort((a, b) => b.open - a.open || b.billed - a.billed || a.client.name.localeCompare(b.client.name));
}

export function searchClients<Item extends { client: Client }>(items: Item[], text: string): Item[] {
  const words = text.trim().toLowerCase();
  return items.filter(({ client }) => `${client.name} ${client.details}`.toLowerCase().includes(words));
}

/** The same name in other capitals is the same client. */
export function findClient(clients: Client[], name: string): Client | undefined {
  const wanted = name.trim().toLowerCase();
  return clients.find((client) => client.name.toLowerCase() === wanted);
}

/** What was sold before, with its last price. Typing a price list twice is not needed. */
export function suggestItems(invoices: Invoice[], text: string, most = 4): InvoiceItem[] {
  const words = text.trim().toLowerCase();
  const seen = new Map<string, InvoiceItem>();
  for (const { items } of [...invoices].sort((a, b) => b.id - a.id)) {
    for (const item of items) {
      const key = item.name.trim().toLowerCase();
      if (key && key !== words && key.includes(words) && !seen.has(key)) seen.set(key, item);
    }
  }
  return [...seen.values()].slice(0, most);
}

/** The largest clients by the name on their invoices, and all others together. */
export function incomeByClient(bills: Bill[], most = 4): { label: string; value: number }[] {
  const sums = new Map<string, { label: string; value: number }>();
  for (const { invoice, total } of bills) {
    const key = invoice.client.trim().toLowerCase();
    const known = sums.get(key);
    if (known) known.value += total;
    else sums.set(key, { label: invoice.client.trim(), value: total });
  }
  const sorted = [...sums.values()].sort((a, b) => b.value - a.value);
  const rest = sorted.slice(most).reduce((sum, { value }) => sum + value, 0);
  return rest ? [...sorted.slice(0, most), { label: 'Others', value: rest }] : sorted.slice(0, most);
}
