import { useRouter } from 'expo-router';

import { formatInvoiceNumber } from '../domain/invoice';
import { formatRupees } from '../domain/money';
import { describeState, type Bill, type State } from '../domain/office';
import { Card } from '../kit/components/Card';
import { Avatar, Badge, ListRow } from '../kit/components/List';
import { dayTitle, type Day } from '../kit/logic/calendar';
import { space } from '../kit/theme/tokens';

const TONES: Record<State, 'good' | 'bad' | 'info' | 'warn'> = { paid: 'good', late: 'bad', open: 'info', unfinished: 'warn' };

export function StateBadge({ bill, today, onHero }: { bill: Bill; today: Day; onHero?: boolean }) {
  return <Badge testID="state" label={describeState(bill, today)} tone={onHero ? 'hero' : TONES[bill.state]} />;
}

export function BillCard({ bill, today }: { bill: Bill; today: Day }) {
  const router = useRouter();
  const { invoice, total, state } = bill;
  const number = formatInvoiceNumber(invoice.number);
  return (
    <Card
      testID="bill"
      accessibilityLabel={`Open invoice ${number}`}
      onPress={() => router.push(state === 'unfinished' ? `/edit/${invoice.id}` : `/invoice/${invoice.id}`)}
      style={{ paddingVertical: space.m }}
    >
      <ListRow
        leading={<Avatar name={invoice.client} />}
        title={invoice.client || 'No client yet'}
        detail={`No. ${number}, ${dayTitle(invoice.issuedOn).slice(0, -5)}`}
        value={formatRupees(total)}
        below={<StateBadge bill={bill} today={today} />}
      />
    </Card>
  );
}
