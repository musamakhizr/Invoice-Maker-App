import ChartColumn from 'lucide-react-native/icons/chart-column';
import FileText from 'lucide-react-native/icons/file-text';
import Users from 'lucide-react-native/icons/users';

import { AppTabs } from '../../kit/components/AppTabs';
import { Settings } from '../../kit/icons';

export default function TabsLayout() {
  return (
    <AppTabs
      tabs={[
        { name: 'index', href: '/', label: 'Invoices', icon: FileText },
        { name: 'clients', href: '/clients', label: 'Clients', icon: Users },
        { name: 'overview', href: '/overview', label: 'Overview', icon: ChartColumn },
        { name: 'settings', href: '/settings', label: 'Settings', icon: Settings },
      ]}
    />
  );
}
