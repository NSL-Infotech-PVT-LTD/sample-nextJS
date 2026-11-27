// src/components/deliveryAgent/DeliveryRequestsTable.tsx
import React, { useMemo } from "react";
import { useRouter } from "next/router";
import DataTable from "react-data-table-component";
import CustomPagination from "@/components/ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";



interface DeliveryHistoryAgentTableProps {
  deliveryRequests: any[];
  page: number;
  perPage: number;
  setPage: (page: number) => void;
  setPerPage: (perPage: number) => void;
}

const DeliveryHistoryAgent: React.FC<DeliveryHistoryAgentTableProps> = ({
  deliveryRequests,
  page,
  perPage,
  setPage,
  setPerPage,
}) => {
  const router = useRouter();

  const totalCount = deliveryRequests?.length || 0;

  const visibleRequests = useMemo(() => {
    if (!deliveryRequests) return [];
    const start = (page - 1) * perPage;
    return deliveryRequests.slice(start, start + perPage);
  }, [deliveryRequests, page, perPage]);

  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) => (page - 1) * perPage + rowIndex + 1,
      width: "70px",
    },
    {
      name: "Pickup Address",
      selector: (row: any) => row.pickup_from_address,
      wrap: true,
    },
    {
      name: "Delivery Address",
      selector: (row: any) => row.deliver_to_address,
      wrap: true,
    },
    { name: "Fare Amount", selector: (row: any) => row.offer_fare_amount || "-" },
    {
      name: "Status",
      cell: (row: any) => {
        const status = row.status?.toLowerCase();
        let color = "text-gray-600 bg-gray-200";
        if (status === "pending") color = "text-yellow-600 bg-yellow-100";
        else if (status === "accepted") color = "text-green-600 bg-green-100";
        else if (status === "rejected") color = "text-red-600 bg-red-100";
        else if (status === "completed") color = "text-blue-600 bg-blue-100";

        return (
          <span className={`capitalize text-sm px-2 py-1 rounded ${color}`}>
            {status}
          </span>
        );
      },
    },
   {
  name: "Created at",
  selector: (row: any) => row.createdAt,
  sortable: true,
  width: "140px",
  cell: (row: any) => {
    const date = row.createdAt ? new Date(row.createdAt) : null;

    if (!date || isNaN(date.getTime())) {
      return (
        <div className="flex flex-col text-xs leading-tight">
          <span className="font-semibold text-gray-800 truncate">-</span>
          <span className="text-gray-500 truncate">-</span>
        </div>
      );
    }

    const relative = formatDistanceStrict(date, new Date(), { addSuffix: true });
    const formatted = format(date, "dd, MMM, yyyy");

    return (
      <div className="flex flex-col text-xs leading-tight">
        <span className="font-semibold text-gray-800 truncate">{relative}</span>
        <span className="text-gray-500 truncate">{formatted}</span>
      </div>
    );
  },
},

    {
      name: "Actions",
      width: "80px",
      cell: (row: any) => (
        <div className="flex gap-3 items-center">
          <button
            className="text-blue-600"
            onClick={() =>
              router.push(`/deliverySenders/view/${row.id}`)
            }
            title="View"
          >
            <i className="fa fa-eye"></i>
          </button>
        </div>
      ),
    },
  ];

  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm mt-8">
      <div className="p-3 shrink-0 bg-gray-300">
        <p className="text-sm text-gray-700 font-bold flex justify-center">Delivery History</p>
      </div>

      <div className="overflow-y-auto grow px-4">
        <DataTable
          columns={columns}
          data={visibleRequests}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
        />
      </div>

      <div className="p-2 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          <div>
            Showing {from} to {to} of {totalCount} entries
          </div>
              {totalCount > 0 && (

          <CustomPagination
            currentPage={page}
            rowCount={totalCount}
            rowsPerPage={perPage}
            onChangePage={(newPage) => setPage(newPage)}
          />
              )}

          <div className="flex items-center gap-2">
            <span className="text-sm">Show</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={perPage}
              onChange={(e) => {
                setPerPage(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 20, 30, 40, 50, 100].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <span className="text-sm">entries</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeliveryHistoryAgent;
