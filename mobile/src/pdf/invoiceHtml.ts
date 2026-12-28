import { formatInvoiceNumber, invoiceTotals, isBlankItem, lineTotal, type Invoice } from '../domain/invoice';
import { formatNumber, formatRupees } from '../domain/money';
import { dayTitle } from '../kit/logic/calendar';
import { PAPER } from './paper';

/** Texts are typed by people, so they must never be read as HTML. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

const lines = (text: string) => escapeHtml(text.trim()).replace(/\n/g, '<br>');

/** The printed page. It has only finished content: no buttons, no empty lines and no empty headings. */
export function invoiceHtml(invoice: Invoice): string {
  const { subtotal, discountAmount, taxAmount, total } = invoiceTotals(invoice);
  const rows = invoice.items
    .filter((item) => !isBlankItem(item))
    .map(
      (item) => `<tr><td>${escapeHtml(item.name) || 'Item'}</td><td class="n">${formatNumber(item.quantity)}</td>
        <td class="n">${formatNumber(item.price)}</td><td class="n">${formatRupees(lineTotal(item))}</td></tr>`,
    )
    .join('');
  const sum = (label: string, amount: string) => `<p><span>${label}</span><b>${amount}</b></p>`;
  const sums = [
    discountAmount || taxAmount ? sum('Subtotal', formatRupees(subtotal)) : '',
    discountAmount ? sum(`Discount ${Math.min(100, invoice.discount)}%`, `-${formatRupees(discountAmount)}`) : '',
    taxAmount ? sum(`Tax ${Math.min(100, invoice.tax)}%`, formatRupees(taxAmount)) : '',
  ].join('');
  const block = (label: string, text: string) => (text.trim() ? `<div><small>${label}</small>${lines(text)}</div>` : '');

  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>Invoice ${formatInvoiceNumber(invoice.number)}</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: 500 15px/1.5 'Plus Jakarta Sans', 'Segoe UI', Roboto, Helvetica, sans-serif; color: ${PAPER.ink}; padding: 56px; border-top: 12px solid ${PAPER.accent} }
header { display: flex; justify-content: space-between; gap: 32px }
h1 { font-size: 40px; letter-spacing: -1px; line-height: 1; color: ${PAPER.accent} }
small { display: block; color: ${PAPER.mute}; font-size: 13px }
.name { font-size: 24px; font-weight: 800; line-height: 1.25 }
.quiet { color: ${PAPER.mute} }
.right { text-align: right }
.facts { display: flex; gap: 32px; background: ${PAPER.soft}; border-radius: 16px; padding: 20px 24px; margin: 32px 0 }
.facts > :first-child { flex: 1 }
.facts b { font-size: 18px }
table { width: 100%; border-collapse: collapse }
th { text-align: left; color: ${PAPER.mute}; font-size: 13px; padding: 8px 0 }
td { border-top: 1px solid ${PAPER.line}; padding: 12px 0 }
tr { page-break-inside: avoid }
.n { text-align: right; padding-left: 16px; white-space: nowrap }
.sums { margin: 24px 0 0 auto; width: 320px; page-break-inside: avoid }
.sums p { display: flex; justify-content: space-between; padding: 6px 20px }
.sums .total { background: ${PAPER.accent}; color: #fff; border-radius: 14px; padding: 16px 20px; margin-top: 8px; font-size: 24px }
.paid { display: inline-block; margin-top: 10px; border: 3px solid ${PAPER.paid}; color: ${PAPER.paid}; border-radius: 10px; padding: 2px 14px; font-weight: 800; letter-spacing: 2px }
footer { display: flex; gap: 40px; margin-top: 44px; page-break-inside: avoid }
footer > div { flex: 1 }
</style></head><body>
<header><div><div class="name">${escapeHtml(invoice.sender)}</div><div class="quiet">${lines(invoice.senderDetails)}</div></div>
<div class="right"><h1>Invoice</h1><small>No. ${formatInvoiceNumber(invoice.number)}</small>${invoice.paidOn ? '<div class="paid">PAID</div>' : ''}</div></header>
<div class="facts"><div><small>Bill to</small><b>${escapeHtml(invoice.client)}</b><div class="quiet">${lines(invoice.clientDetails)}</div></div>
<div><small>Date</small>${dayTitle(invoice.issuedOn)}</div>${invoice.dueOn ? `<div><small>Due on</small>${dayTitle(invoice.dueOn)}</div>` : ''}</div>
<table><thead><tr><th>Item</th><th class="n">Quantity</th><th class="n">Price</th><th class="n">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sums">${sums}<p class="total"><span>Total</span><b>${formatRupees(total)}</b></p></div>
<footer>${block('How to pay', invoice.payment)}${block('Note', invoice.note)}</footer>
</body></html>`;
}
