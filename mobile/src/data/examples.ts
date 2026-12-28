const day = (shift: number) => `date('now', 'localtime', '${shift} days')`;

const DETAILS = 'Shop 12, Print Market\nLahore';
const PAYMENT = 'Bank transfer or cash.\nPlease write the invoice number.';

/** id, number, client, issued, due and paid as days from today, discount, note */
const INVOICES: [number, number, number, number, number, number | null, number, string][] = [
  [1, 22, 2, -148, -134, -139, 0, ''],
  [2, 23, 3, -112, -98, -95, 5, ''],
  [3, 24, 1, -80, -66, -70, 0, ''],
  [4, 25, 4, -47, -33, -12, 0, ''],
  [5, 26, 3, -24, -10, null, 0, ''],
  [6, 27, 1, -3, 11, null, 10, 'Delivery is free. Thank you for your order!'],
];

/** Invented invoices for a look around. The days count back from today, so the overview is never empty. */
export const EXAMPLES = `
  DELETE FROM invoices;
  DELETE FROM clients;
  INSERT OR REPLACE INTO business (id, name, details, payment, days, examples) VALUES (1, 'Noor Printing', '${DETAILS}', '${PAYMENT}', 14, 1);
  INSERT INTO clients (id, name, details) VALUES
    (1, 'Karachi Bakery', 'Main Bazaar, Karachi'),
    (2, 'Chai Corner', 'Canal Road, Faisalabad'),
    (3, 'Gulberg Gym', 'Gulberg, Lahore'),
    (4, 'Sana Boutique', 'Saddar, Rawalpindi');
  ${INVOICES.map(
    ([id, number, client, issued, due, paid, discount, note]) => `
  INSERT INTO invoices (id, number, sender, sender_details, payment, client_id, client, client_details, issued_on, due_on, paid_on, discount, note)
    SELECT ${id}, ${number}, 'Noor Printing', '${DETAILS}', '${PAYMENT}', id, name, details, ${day(issued)}, ${day(due)}, ${paid === null ? 'NULL' : day(paid)}, ${discount}, '${note}'
    FROM clients WHERE id = ${client};`,
  ).join('')}
  INSERT INTO invoice_items (invoice_id, name, quantity, price) VALUES
    (1, 'Table menus', 40, 250),
    (2, 'Posters A3', 60, 180),
    (2, 'Shop banner', 1, 6500),
    (3, 'Cake boxes', 300, 38),
    (4, 'Price tags', 1000, 6),
    (4, 'Paper bags', 250, 42),
    (5, 'Flyers', 1000, 9),
    (5, 'Design', 1, 3500),
    (6, 'Menu cards', 200, 45),
    (6, 'Shop banner', 1, 6500),
    (6, 'Stickers', 500, 8);
`;
