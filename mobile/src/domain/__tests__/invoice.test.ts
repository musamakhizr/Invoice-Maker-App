import { formatInvoiceNumber, invoiceProblem, invoiceTotals, isBlankInvoice, isBlankItem, numberProblem } from '../invoice';
import { items, sample } from '../samples';

test('adds the lines and takes the discount off', () => {
  expect(invoiceTotals({ discount: 10, tax: 0, items })).toEqual({ subtotal: 19500, discountAmount: 1950, taxAmount: 0, total: 17550 });
});

test('adds the tax after the discount', () => {
  expect(invoiceTotals({ discount: 10, tax: 16, items })).toEqual({ subtotal: 19500, discountAmount: 1950, taxAmount: 2808, total: 20358 });
});

test('a new line changes the total', () => {
  const withDelivery = [...items, { name: 'Delivery', quantity: 1, price: 1000 }];
  expect(invoiceTotals({ discount: 10, tax: 0, items: withDelivery }).total).toBe(18450);
});

test('an invoice without lines costs nothing', () => {
  expect(invoiceTotals({ discount: 10, tax: 5, items: [] })).toEqual({ subtotal: 0, discountAmount: 0, taxAmount: 0, total: 0 });
});

test('a discount above 100 percent never makes the total negative', () => {
  expect(invoiceTotals({ discount: 250, tax: 0, items }).total).toBe(0);
});

test('the printed amounts always add up, also with decimals', () => {
  for (let percent = 0; percent <= 100; percent += 3.5) {
    const { subtotal, discountAmount, taxAmount, total } = invoiceTotals({ discount: percent, tax: percent / 3, items: [{ name: 'Tea', quantity: 2.5, price: 33.33 }] });
    expect(subtotal - discountAmount + taxAmount).toBe(total);
    expect(discountAmount).toBeGreaterThanOrEqual(0);
    expect(taxAmount).toBeGreaterThanOrEqual(0);
  }
});

test('the invoice number has at least four digits', () => {
  expect(formatInvoiceNumber(27)).toBe('0027');
  expect(formatInvoiceNumber(12345)).toBe('12345');
});

test('only a line without a name and without a value is blank', () => {
  expect(isBlankItem({ name: ' ', quantity: 1, price: 0 })).toBe(true);
  expect(isBlankItem({ name: 'Free sample', quantity: 1, price: 0 })).toBe(false);
  expect(isBlankItem({ name: '', quantity: 1, price: 50 })).toBe(false);
});

test('an invoice is blank until something was typed', () => {
  expect(isBlankInvoice({ client: ' ', note: '', items: [{ name: '', quantity: 1, price: 0 }] })).toBe(true);
  expect(isBlankInvoice({ client: '', note: 'Thanks', items: [] })).toBe(false);
  expect(isBlankInvoice(sample({ client: '' }))).toBe(false);
});

test('says what is missing, and refuses a number twice', () => {
  const others = [{ id: 1, number: 27 }, { id: 2, number: 26 }];
  expect(invoiceProblem(sample())).toBeNull();
  expect(numberProblem(sample(), others)).toBeNull();
  expect(invoiceProblem(sample({ client: '' }))?.field).toBe('client');
  expect(invoiceProblem(sample({ items: [] }))?.field).toBe('items');
  expect(numberProblem(sample({ number: 0 }), others)).toBe('Please write a number above zero.');
  expect(numberProblem(sample({ number: 26 }), others)).toBe('Number 0026 is already used.');
});
