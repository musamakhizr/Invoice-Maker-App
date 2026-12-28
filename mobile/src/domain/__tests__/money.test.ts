import { formatNumber, formatRupees, shortAmount } from '../money';

test.each([
  [0, 'Rs 0'],
  [800, 'Rs 800'],
  [17550, 'Rs 17,550'],
  [1234567.5, 'Rs 1,234,568'],
  [-800, '-Rs 800'],
  [-0.2, 'Rs 0'],
])('formatRupees(%d) is %s', (amount, expected) => {
  expect(formatRupees(amount)).toBe(expected);
});

test.each([
  [45, '45'],
  [1500.5, '1,500.5'],
  [33.333, '33.33'],
  [1000000, '1,000,000'],
])('formatNumber(%d) is %s', (value, expected) => {
  expect(formatNumber(value)).toBe(expected);
});

test.each([
  [800, '800'],
  [9000, '9k'],
  [17550, '18k'],
  [2_500_000, '2.5m'],
])('shortAmount(%d) is %s', (amount, expected) => {
  expect(shortAmount(amount)).toBe(expected);
});
