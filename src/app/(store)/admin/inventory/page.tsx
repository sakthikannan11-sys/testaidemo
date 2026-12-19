'use client';

import { RequireAdmin } from '@/components/RequireAuth';
import InventoryPage from './InventoryPage';

export default function AdminInventoryRoute() {
  return (
    <RequireAdmin>
      <InventoryPage />
    </RequireAdmin>
  );
}
