import type { Metadata } from 'next';
import { ProductAdmin } from '@/components/admin/ProductAdmin';

export const metadata: Metadata = { title: 'Administração' };

export default function AdminPage() {
  return <ProductAdmin />;
}
