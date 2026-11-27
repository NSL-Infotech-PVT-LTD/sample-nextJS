"use client";

import React, { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import {
  fetchDeliverySendersByAir,
  setDeliverySendersByAirSearchQuery,
} from "@/store/deliverySenderByAir/deliverySendersByAirSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";
import DataTable from "react-data-table-component";
import { useRouter } from "next/navigation";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

const DeliverySendersByAirTable = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { sendersByAir, totalCount, searchQuery, loading } = useAppSelector(
    (state) => state.deliverySendersByAir
  );

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
   const [sortField, setSortField] = useState<string>("created_at");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Fetch data
  useEffect(() => {
    dispatch(
      fetchDeliverySendersByAir({
        page,
        limit: perPage,
        search: debouncedSearch,
        sortField,
        sortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, dispatch, sortField, sortOrder]);

  const { renderCell } = useTableSkeleton(loading);

  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, index: number) =>
        renderCell((page - 1) * perPage + index + 1, "60px", "16px"),
      width: "70px",
    },
    {
      name: "Sender",
      selector: (row: any) => row.user?.name,
      cell: (row: any) =>
        renderCell(
          <div className="flex items-center gap-2">{row.user?.name || "N/A"}</div>,
          "80px",
          "16px"
        ),
    },
    {
      name: "Delivery Agent",
      selector: (row: any) => row.assignedAgentFlight?.user?.name,
      cell: (row: any) =>
        renderCell(
          <div className="flex items-center gap-2">
            {row.assignedAgentFlight?.user?.name || "N/A"}
          </div>,
          "80px",
          "16px"
        ),
    },
     {
      name: "Route",
      cell: (row: any) =>
        renderCell(
          `${row.assignedAgentFlight?.departure_from || "-"} → ${row.assignedAgentFlight?.arrival_at || "-"}`,
          "90px",
          "16px"
        ),
    },
    {
      name: "Package Weight",
      selector: (row: any) => row.package_weight,
      cell: (row: any) => renderCell(`${row.package_weight}`, "90px", "16px"),
    },
    {
      name: "Fare Amount",
      selector: (row: any) => row.offer_fare_amount,
      cell: (row: any) => renderCell(`$${row.offer_fare_amount}`, "90px", "16px"),
    },
    
    {
      name: "Status",
      selector: (row: any) => row.status,
      cell: (row: any) => {
        const statusMap: Record<string, { label: string; color: string }> = {
          pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
          accepted: { label: "Accepted", color: "text-blue-600 bg-blue-100" },
          rejected: { label: "Rejected", color: "text-red-600 bg-red-100" },
          in_progress: { label: "In Progress", color: "text-purple-600 bg-purple-100" },
          completed: { label: "Completed", color: "text-green-600 bg-green-100" },
          cancelled: { label: "Cancelled", color: "text-gray-600 bg-gray-200" },
        };

        const current = statusMap[row.status] || {
          label: "Unknown",
          color: "text-gray-600 bg-gray-200",
        };

        return renderCell(
          <span className={`px-2 py-1 rounded text-sm font-semibold ${current.color}`}>
            {current.label}
          </span>,
          "90px",
          "16px"
        );
        
      },
            width: "140px", // Fixed width to prevent layout shifts

    },
      {
      name: "Created at",
      selector: (row: any) => row.created_at,
      sortable: true,
      width: "130px", // Fixed width to prevent layout shifts
      cell: (row: any) => {
        const dateContent = () => {
          const date = new Date(row.created_at);
          
          // Strict distance without "about"
          const relative = formatDistanceStrict(date, new Date(), { addSuffix: true }); 
          const formatted = format(date, "dd, MMM, yyyy"); 
    
          return (
            <div className="flex flex-col text-xs leading-tight">
              <span className="font-semibold text-gray-800 truncate">{relative}</span>
              <span className="text-gray-500 truncate">{formatted}</span>
            </div>
          );
        };
    
        return renderCell(dateContent(), "90px", "36px"); // Increased height for two lines
      },
    },
    {
      name: "Actions",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3 items-center">
            <button
              className="text-blue-600"
              onClick={() => router.push(`/deliverySenderByAir/view/${row.id}`)}
              title="View"
            >
              <i className="fa fa-eye"></i>
            </button>
          </div>,
          "50px",
          "16px"
        ),
    },
  ];

  const safePage = Math.min(
    Math.max(1, page),
    Math.max(1, Math.ceil(totalCount / perPage))
  );
  const from = totalCount === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = Math.min(safePage * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">Deliveries By Air</p>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by sender or agent..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setDeliverySendersByAirSearchQuery(e.target.value));
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                dispatch(setDeliverySendersByAirSearchQuery(""));
                setPage(1);
              }}
              className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="overflow-y-auto grow px-4">
        <DataTable
          keyField="id"
          columns={columns}
          data={sendersByAir}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
           sortServer
          onSort={(column, direction) => {
            let field = "created_at"; // default fallback
            if (column.name === "Created at") field = "created_at";
         

            setSortField(field);
            setSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
          noDataComponent={
            <div className="p-4 text-center text-gray-500">
              No delivery senders found
            </div>
          }
        />
      </div>

      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          <div>
            Showing {from} to {to} of {totalCount} entries
          </div>

          {totalCount > perPage && (
            <CustomPagination
              currentPage={safePage}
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

export default DeliverySendersByAirTable;
