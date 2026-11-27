
'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/utils/protectedRoute';
import Layout from '@/components/layouts/Layout';
import UserTable from '@/components/tables/UserTable';

const TablePage = () => {
  const params = useParams();
  const tableName = params?.tableName;

  const [show404, setShow404] = useState(false);

  useEffect(() => {
    // If it's not a known table, delay showing 404
    if (tableName !== 'list') {
      const timer = setTimeout(() => {
        setShow404(true);
      }, 3000);

      return () => clearTimeout(timer); // Cleanup
    }
  }, [tableName]);

  const renderTable = () => {
    switch (tableName) {
      case 'list':
        return <UserTable />;
    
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
