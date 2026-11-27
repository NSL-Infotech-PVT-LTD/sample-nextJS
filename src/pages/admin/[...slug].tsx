// pages/admin/[...slug].tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';

const AdminRedirect: React.FC = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null;
};

export default AdminRedirect;
