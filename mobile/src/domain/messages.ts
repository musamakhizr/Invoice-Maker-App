import { dayTitle } from '../kit/logic/calendar';
import { formatInvoiceNumber } from './invoice';
import { formatRupees } from './money';
import type { Bill } from './office';

/** A short text to go with the PDF, or a polite reminder when the invoice is late. */
export function invoiceMessage({ invoice, total, state }: Bill): string {
  const number = `invoice ${formatInvoiceNumber(invoice.number)}`;
  const from = invoice.sender.trim() ? ` from ${invoice.sender.trim()}` : '';
  const payment = invoice.payment.trim() ? `\n\nHow to pay:\n${invoice.payment.trim()}` : '';
  if (state === 'paid') return `Assalam o alaikum! The payment for ${number}${from} has arrived: ${formatRupees(total)}. Thank you!`;
  if (state === 'late') return `Assalam o alaikum! A small reminder: ${number}${from} over ${formatRupees(total)} was due on ${dayTitle(invoice.dueOn!)}. Thank you!${payment}`;
  return `Assalam o alaikum! Here is ${number}${from}: ${formatRupees(total)}${invoice.dueOn ? `, due on ${dayTitle(invoice.dueOn)}` : ''}. Thank you!${payment}`;
}

/** The number as WhatsApp wants it, with the country and only digits. Numbers without a country are Pakistani. Empty when it cannot be right. */
export function whatsappNumber(text: string): string {
  const international = /^\s*(\+|00)/.test(text);
  const digits = text.replace(/[\s()+.-]/g, '').replace(/^00/, '');
  if (!/^\d+$/.test(digits)) return '';
  if (international) return digits.length >= 8 && digits.length <= 15 ? digits : '';
  if (/^03\d{9}$/.test(digits)) return `92${digits.slice(1)}`;
  if (/^3\d{9}$/.test(digits)) return `92${digits}`;
  return /^923\d{9}$/.test(digits) ? digits : '';
}
