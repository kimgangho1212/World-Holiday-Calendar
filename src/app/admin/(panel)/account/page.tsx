import { getAdminCredential } from '@/lib/admin/session';
import { AccountForm } from '@/components/admin/account-form';

export default async function AdminAccountPage() {
  const cred = await getAdminCredential();
  return (
    <>
      <h1 className="text-xl font-bold">계정</h1>
      <AccountForm username={cred?.username ?? ''} />
    </>
  );
}
