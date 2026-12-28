import { sample } from '../../domain/samples';
import { invoiceHtml } from '../invoiceHtml';

const items = [{ name: 'Menu cards', quantity: 200, price: 45 }];

test('shows the number, both names, the days, the line and the total', () => {
  const html = invoiceHtml(sample({ items }));
  for (const text of ['No. 0027', 'Noor Printing', 'Print Market<br>Lahore', 'Karachi Bakery', '25 Dec 2026', '8 Jan 2027', 'Menu cards', 'Rs 9,000', 'Rs 8,100', 'Bank transfer']) {
    expect(html).toContain(text);
  }
});

test('leaves out empty lines and empty headings', () => {
  const html = invoiceHtml(sample({ items: [...items, { name: '', quantity: 1, price: 0 }], dueOn: null, payment: '', note: ' ' }));
  expect(html.match(/<td>/g)).toHaveLength(1);
  for (const text of ['Due on', 'How to pay', 'Note', 'PAID']) expect(html).not.toContain(text);
});

test('shows discount and tax only when there is one', () => {
  expect(invoiceHtml(sample({ discount: 0 }))).not.toMatch(/Discount|Tax|Subtotal/);
  const html = invoiceHtml(sample({ tax: 16 }));
  expect(html).toContain('Discount 10%');
  expect(html).toContain('Tax 16%');
  expect(html).toContain('Rs 20,358');
});

test('a paid invoice has a stamp', () => {
  expect(invoiceHtml(sample({ paidOn: '2026-12-28' }))).toContain('PAID');
});

test('shows typed HTML as plain text', () => {
  const attack = '<img src=x onerror=alert(1)>';
  const html = invoiceHtml(sample({ sender: attack, senderDetails: attack, client: attack, clientDetails: attack, payment: attack, note: attack, items: [{ name: attack, quantity: 1, price: 1 }] }));
  expect(html).not.toContain('<img');
});
