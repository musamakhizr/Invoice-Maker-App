import { clientSums, describeState, filterBills, findClient, incomeByClient, makeBills, monthsUpTo, openSums, suggestItems } from '../office';
import { sample } from '../samples';

const TODAY = '2026-12-28';
const line = (price: number, name = 'Flyers') => [{ name, quantity: 1, price }];

const invoices = [
  sample({ id: 1, number: 25, client: 'Sana Boutique', clientId: 2, issuedOn: '2026-11-10', dueOn: '2026-11-24', paidOn: '2026-12-01', discount: 0, items: line(16500, 'Paper bags') }),
  sample({ id: 2, number: 26, client: 'Gulberg Gym', clientId: 3, issuedOn: '2026-12-04', dueOn: '2026-12-18', discount: 0, items: line(12500) }),
  sample({ id: 3, number: 27 }),
  sample({ id: 4, number: 28, client: '', clientId: null, items: [] }),
];
const bills = makeBills(invoices, TODAY);
const numbers = (list: typeof bills) => list.map(({ invoice }) => invoice.number);

test('the highest number comes first, and each invoice has a state', () => {
  expect(bills.map(({ invoice, state }) => [invoice.number, state])).toEqual([[28, 'unfinished'], [27, 'open'], [26, 'late'], [25, 'paid']]);
});

test('describes the state in words', () => {
  const words = (dueOn: string | null, today = TODAY) => describeState(makeBills([sample({ dueOn })], today)[0]!, today);
  expect(bills.map((bill) => describeState(bill, TODAY))).toEqual(['Not finished', 'Due in 11 days', '10 days late', 'Paid']);
  expect(words('2026-12-27')).toBe('1 day late');
  expect(words('2026-12-28')).toBe('Due today');
  expect(words('2026-12-29')).toBe('Due tomorrow');
  expect(words(null)).toBe('Open');
});

test('open includes late, and unfinished ones are only under all', () => {
  expect(numbers(filterBills(bills, 'all', ''))).toEqual([28, 27, 26, 25]);
  expect(numbers(filterBills(bills, 'open', ''))).toEqual([27, 26]);
  expect(numbers(filterBills(bills, 'late', ''))).toEqual([26]);
  expect(numbers(filterBills(bills, 'paid', ''))).toEqual([25]);
});

test('finds by client, number and item', () => {
  expect(numbers(filterBills(bills, 'all', 'BAKERY'))).toEqual([27]);
  expect(numbers(filterBills(bills, 'all', '0025'))).toEqual([25]);
  expect(numbers(filterBills(bills, 'all', 'flyers'))).toEqual([26]);
});

test('adds up what is open and what is late', () => {
  expect(openSums(bills)).toEqual({ open: 30050, late: 12500, count: 2 });
  expect(openSums([])).toEqual({ open: 0, late: 0, count: 0 });
});

test('billed counts in the month of the invoice, received in the month of the payment', () => {
  expect(monthsUpTo(bills, TODAY, 2)).toEqual([
    { month: '2026-11-01', billed: 16500, received: 0 },
    { month: '2026-12-01', billed: 30050, received: 16500 },
  ]);
});

test('clients with open invoices come first', () => {
  const clients = [{ id: 1, name: 'Karachi Bakery' }, { id: 2, name: 'Sana Boutique' }, { id: 3, name: 'Gulberg Gym' }].map((client) => ({ ...client, details: '', phone: '' }));
  expect(clientSums(clients, bills).map(({ client, open, billed }) => [client.name, open, billed])).toEqual([
    ['Karachi Bakery', 17550, 17550],
    ['Gulberg Gym', 12500, 12500],
    ['Sana Boutique', 0, 16500],
  ]);
  expect(findClient(clients, ' gulberg gym ')?.id).toBe(3);
});

test('offers items that were sold before, with the newest price', () => {
  const sold = [sample({ id: 1, items: line(8, 'Stickers') }), sample({ id: 2, items: [...line(9, 'stickers'), ...line(500, 'Design')] })];
  expect(suggestItems(sold, '')).toEqual([...line(9, 'stickers'), ...line(500, 'Design')]);
  expect(suggestItems(sold, 'stick')).toEqual(line(9, 'stickers'));
  expect(suggestItems(sold, 'Stickers')).toEqual([]);
});

test('puts small clients together', () => {
  const many = makeBills(['A', 'B', 'a', 'C'].map((client, index) => sample({ id: index, client, discount: 0, items: line(100 * (index + 1)) })), TODAY);
  expect(incomeByClient(many, 2)).toEqual([{ label: 'C', value: 400 }, { label: 'a', value: 400 }, { label: 'Others', value: 200 }]);
});
