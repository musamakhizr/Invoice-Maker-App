// Only for the tests.
import type { Invoice } from './invoice';

export const items = [
  { name: 'Menu cards', quantity: 200, price: 45 },
  { name: 'Shop banner', quantity: 1, price: 6500 },
  { name: 'Stickers', quantity: 500, price: 8 },
];

/** Invoice 0027 over Rs 17,550, with changes for one test. */
export function sample(change: Partial<Invoice> = {}): Invoice {
  return {
    id: 1,
    number: 27,
    sender: 'Noor Printing',
    senderDetails: 'Print Market\nLahore',
    payment: 'Bank transfer',
    clientId: 1,
    client: 'Karachi Bakery',
    clientDetails: 'Main Bazaar',
    issuedOn: '2026-12-25',
    dueOn: '2027-01-08',
    paidOn: null,
    discount: 10,
    tax: 0,
    note: '',
    items,
    ...change,
  };
}
