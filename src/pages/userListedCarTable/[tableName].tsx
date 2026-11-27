
'use client';

import { useParams } from 'next/navigation';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/utils/protectedRoute';
import Layout from '@/components/layouts/Layout';
import UserListedCarsTable from '@/components/tables/userListedCarTable';

const TablePage = () => {
  const params = useParams();
  const router = useRouter();
  const tableName = params?.tableName;
  const userId = router.query.userId as string;

  const [show404, setShow404] = useState(false);

  useEffect(() => {
    if (tableName !== 'user-listed-cars') {
      const timer = setTimeout(() => {
        setShow404(true);
      }, 3000); // 3 seconds delay

      return () => clearTimeout(timer);
    }
  }, [tableName]);

  const renderTable = () => {
    switch (tableName) {
      case 'user-listed-cars':
        return <UserListedCarsTable userId={userId} />;
      default:
        return show404 ? (
          <div className="text-center text-red-500">404: Table not found</div>
        ) : null;
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="p-4">{renderTable()}</div>
      </Layout>
    </ProtectedRoute>
  );
};

export default TablePage;

