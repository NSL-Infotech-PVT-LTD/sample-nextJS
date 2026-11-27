// pages/admin/index.tsx
import { useEffect } from 'react';
import { useRouter } from 'next/router';

const AdminIndexRedirect: React.FC = () => {
  const router = useRouter();

  useEffect(() => {
    router.replace('/');
  }, [router]);

  return null;
};

export default AdminIndexRedirect;
