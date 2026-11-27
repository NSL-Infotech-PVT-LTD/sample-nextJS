
'use client';

import { useParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import ProtectedRoute from '@/utils/protectedRoute';
import Layout from '@/components/layouts/Layout';
import DeliveryAgentsTable from '@/components/tables/deliveryAgentTable';

const TablePage = () => {
  const params = useParams();
  const tableName = params?.tableName;

  const [show404, setShow404] = useState(false);

  useEffect(() => {
    if (tableName !== 'delivery-agents') {
      const timer = setTimeout(() => {
        setShow404(true);
      }, 3000); // 3 seconds delay

      return () => clearTimeout(timer);
    }
  }, [tableName]);

  const renderTable = () => {
    switch (tableName) {
      case 'delivery-agents':
        return <DeliveryAgentsTable />;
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

