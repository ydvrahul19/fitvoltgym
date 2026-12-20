import BillingApp from '@/components/billing/BillingApp';
import '../admin/admin.css';
import './billing.css';

export const metadata = { title: 'Billing portal', robots: { index: false, follow: false } };

export default function BillingPage() {
  return <BillingApp />;
}
