import { formatInvoiceNumber, invoiceTotals, isBlankItem, lineTotal, type Invoice } from '../domain/invoice';
import { formatRupees } from '../domain/money';

/** Names are typed by people, so they must never be read as HTML. */
function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);
}

/** The printed page. It has only finished content: no buttons and no empty lines. */
export function invoiceHtml(invoice: Invoice): string {
  const { subtotal, discountAmount, total } = invoiceTotals(invoice);
  const rows = invoice.items
    .filter((item) => !isBlankItem(item))
    .map(
      (item) => `<tr><td>${escapeHtml(item.name) || 'Item'}</td><td class="n">${item.quantity}</td>
        <td class="n">${item.price}</td><td class="n">${formatRupees(lineTotal(item))}</td></tr>`,
    )
    .join('');
  const discountRows =
    discountAmount > 0
      ? `<p><span>Subtotal</span><b>${formatRupees(subtotal)}</b></p>
         <p><span>Discount ${Math.min(100, invoice.discount)}%</span><b>-${formatRupees(discountAmount)}</b></p>`
      : '';

  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<title>Invoice ${formatInvoiceNumber(invoice.number)}</title><style>
@page { size: A4; margin: 0 }
* { box-sizing: border-box; margin: 0; -webkit-print-color-adjust: exact; print-color-adjust: exact }
body { font: 500 15px/1.45 'Plus Jakarta Sans', 'Segoe UI', Roboto, Helvetica, sans-serif; color: #14173a; padding: 56px }
header { display: flex; justify-content: space-between; align-items: flex-end; border-bottom: 6px solid #3b3bf5; padding-bottom: 22px }
h1 { font-size: 40px; letter-spacing: -1px; line-height: 1 }
small { display: block; color: #5f648c; font-size: 13px }
.to { margin: 28px 0; font-size: 20px; font-weight: 700 }
table { width: 100%; border-collapse: collapse }
th { text-align: left; color: #5f648c; font-size: 13px; padding: 8px 0 }
td { border-top: 1px solid #dfe2f5; padding: 12px 0 }
.n { text-align: right; padding-left: 16px; white-space: nowrap }
.sums { margin: 24px 0 0 auto; width: 320px }
.sums p { display: flex; justify-content: space-between; padding: 6px 20px }
.sums .total { background: #14173a; color: #fff; border-radius: 14px; padding: 16px 20px; margin-top: 8px; font-size: 24px }
</style></head><body>
<header><div><small>From</small><b style="font-size:22px">${escapeHtml(invoice.sender)}</b></div>
<div style="text-align:right"><h1>Invoice</h1><small>No. ${formatInvoiceNumber(invoice.number)}</small></div></header>
<div class="to"><small>Bill to</small>${escapeHtml(invoice.client)}</div>
<table><thead><tr><th>Item</th><th class="n">Quantity</th><th class="n">Price</th><th class="n">Amount</th></tr></thead><tbody>${rows}</tbody></table>
<div class="sums">${discountRows}<p class="total"><span>Total</span><b>${formatRupees(total)}</b></p></div>
</body></html>`;
}
