import { invoiceHtml } from '../invoiceHtml';

const invoice = {
  id: 1,
  number: 27,
  sender: 'Noor Printing',
  client: 'Karachi Bakery',
  discount: 10,
  items: [{ id: 1, name: 'Menu cards', quantity: 200, price: 45 }],
};

test('shows the number, both names, the line and the total', () => {
  const html = invoiceHtml(invoice);
  for (const text of ['No. 0027', 'Noor Printing', 'Karachi Bakery', 'Menu cards', 'Rs 9,000', 'Rs 8,100']) {
    expect(html).toContain(text);
  }
});

test('leaves out empty lines', () => {
  const html = invoiceHtml({ ...invoice, items: [...invoice.items, { id: 2, name: '', quantity: 1, price: 0 }] });
  expect(html.match(/<td>/g)).toHaveLength(1);
});

test('leaves out the discount when there is none', () => {
  expect(invoiceHtml({ ...invoice, discount: 0 })).not.toContain('Discount');
});

test('shows typed HTML as plain text', () => {
  const html = invoiceHtml({ ...invoice, client: '<img src=x onerror=alert(1)>' });
  expect(html).not.toContain('<img');
});
