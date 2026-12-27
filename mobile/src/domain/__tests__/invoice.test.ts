import { formatInvoiceNumber, invoiceTotals, isBlankItem } from '../invoice';

const items = [
  { id: 1, name: 'Menu cards', quantity: 200, price: 45 },
  { id: 2, name: 'Shop banner', quantity: 1, price: 6500 },
  { id: 3, name: 'Stickers', quantity: 500, price: 8 },
];

test('adds the lines and takes the discount off', () => {
  expect(invoiceTotals({ discount: 10, items })).toEqual({ subtotal: 19500, discountAmount: 1950, total: 17550 });
});

test('a new line changes the total', () => {
  const withDelivery = [...items, { id: 4, name: 'Delivery', quantity: 1, price: 1000 }];
  expect(invoiceTotals({ discount: 10, items: withDelivery }).total).toBe(18450);
});

test('an invoice without lines costs nothing', () => {
  expect(invoiceTotals({ discount: 10, items: [] })).toEqual({ subtotal: 0, discountAmount: 0, total: 0 });
});

test('a discount above 100 percent never makes the total negative', () => {
  expect(invoiceTotals({ discount: 250, items }).total).toBe(0);
});

test('the three printed amounts always add up, also with decimals', () => {
  for (let discount = 0; discount <= 100; discount += 3.5) {
    const { subtotal, discountAmount, total } = invoiceTotals({ discount, items: [{ id: 1, name: 'Tea', quantity: 2.5, price: 33.33 }] });
    expect(subtotal - discountAmount).toBe(total);
    expect(discountAmount).toBeGreaterThanOrEqual(0);
  }
});

test('the invoice number has at least four digits', () => {
  expect(formatInvoiceNumber(27)).toBe('0027');
  expect(formatInvoiceNumber(12345)).toBe('12345');
});

test('only a line without a name and without a value is blank', () => {
  expect(isBlankItem({ id: 1, name: ' ', quantity: 1, price: 0 })).toBe(true);
  expect(isBlankItem({ id: 1, name: 'Free sample', quantity: 1, price: 0 })).toBe(false);
  expect(isBlankItem({ id: 1, name: '', quantity: 1, price: 50 })).toBe(false);
});
