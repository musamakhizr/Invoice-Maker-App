import { invoiceMessage, whatsappNumber } from '../messages';
import { makeBills } from '../office';
import { sample } from '../samples';

const message = (change = {}, today = '2026-12-28') => invoiceMessage(makeBills([sample(change)], today)[0]!);

test('the message has the number, the sender, the total, the due day and how to pay', () => {
  expect(message()).toBe('Assalam o alaikum! Here is invoice 0027 from Noor Printing: Rs 17,550, due on 8 Jan 2027. Thank you!\n\nHow to pay:\nBank transfer');
  expect(message({ sender: '', dueOn: null, payment: '' })).toBe('Assalam o alaikum! Here is invoice 0027: Rs 17,550. Thank you!');
});

test('a late invoice gets a reminder, a paid one a thank you', () => {
  expect(message({}, '2027-01-09')).toContain('A small reminder: invoice 0027 from Noor Printing over Rs 17,550 was due on 8 Jan 2027.');
  expect(message({ paidOn: '2026-12-28' })).toContain('has arrived: Rs 17,550');
});

test.each([
  ['0300-0000000', '923000000000'],
  ['+92 300 0000000', '923000000000'],
  ['0092 300 0000000', '923000000000'],
  ['+44 20 0000 0000', '442000000000'],
  ['0300 000', ''],
  ['', ''],
])('whatsappNumber(%j) is %j', (text, expected) => {
  expect(whatsappNumber(text)).toBe(expected);
});
