

'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/utils/protectedRoute';
import Layout from '@/components/layouts/Layout';
import CarListTable from '@/components/tables/CarListTable'; // ✅ Import your CarListTable

const TablePage = () => {
  const params = useParams();
  const tableName = params?.tableName;

  const [show404, setShow404] = useState(false);

  useEffect(() => {
    // If table name is invalid, start a 3s timer to show 404
    if (tableName !== 'car-list') {
      const timer = setTimeout(() => {
        setShow404(true);
      }, 3000);

      // Clear timeout if component unmounts or tableName changes
      return () => clearTimeout(timer);
    }
  }, [tableName]);

  const renderTable = () => {
    switch (tableName) {
      case 'car-list':
        return <CarListTable />;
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
