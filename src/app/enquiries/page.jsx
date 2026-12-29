import EnquiryApp from '@/components/enquiries/EnquiryApp';
import '../admin/admin.css';
import '../billing/billing.css';
import './enquiries.css';

export const metadata = { title: 'Enquiries', robots: { index: false, follow: false } };

export default function EnquiriesPage() {
  return <EnquiryApp />;
}
