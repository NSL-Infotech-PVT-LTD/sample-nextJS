"use client";

import React, { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import {
  fetchDeliverySenders,
  setDeliverySendersSearchQuery,
} from "@/store/deliverySenders/deliverySendersSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";
import DataTable from "react-data-table-component";
import { useRouter } from "next/navigation";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

const DeliverySendersTable = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { senders, totalCount, searchQuery, loading } = useAppSelector(
    (state) => state.deliverySenders
  );

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [sortField, setSortField] = useState<string>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");


  // Fetch delivery senders
  useEffect(() => {
    dispatch(
      fetchDeliverySenders({
        page,
        limit: perPage,
        search: debouncedSearch,
        sortField,
        sortOrder,  
      })
    );
  }, [page, perPage, debouncedSearch, dispatch, sortField, sortOrder]);

  const { renderCell } = useTableSkeleton(loading);

  /** Table Columns */
  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, index: number) =>
        renderCell((page - 1) * perPage + index + 1, "60px", "16px"),
      width: "70px",
    },
    {
      name: "Sender",
      selector: (row: any) => row.sender?.name,
      cell: (row: any) =>
        renderCell(
          <div className="flex items-center gap-2">
            <span>{row.sender?.name || "N/A"}</span>
          </div>,
          "80px",
          "16px"
        ),
      width: "100px",
    },
    {
      name: "Delivery Agent",
      selector: (row: any) => row.deliveryAgent?.user?.name,
      cell: (row: any) =>
        renderCell(
          <div className="flex items-center gap-2">
            <span>{row.deliveryAgent?.user?.name || "N/A"}</span>
          </div>,
          "80px",
          "16px"
        ),
      width: "100px",
    },
    {
      name: "Pickup address",
      selector: (row: any) => row.pickup_from_address,
      cell: (row: any) =>
        renderCell(
          <span className="block max-w-[300px] truncate">
            {row.pickup_from_address || "N/A"}
          </span>,
          "90px",
          "16px"
        ),
      width: "120px",
    },
    {
      name: "Delivery address",
      selector: (row: any) => row.deliver_to_address,
      cell: (row: any) =>
        renderCell(
          <span className="block max-w-[300px] truncate">
            {row.deliver_to_address || "N/A"}
          </span>,
          "90px",
          "16px"
        ),
      width: "120px",
    },
    {
      name: "Package Weight",
      selector: (row: any) => row.package_weight,
      cell: (row: any) =>
        renderCell(`${row.package_weight} lb`, "90px", "16px"),
      width: "80px",
    },
    {
      name: "Fare Amount",
      selector: (row: any) => row.offer_fare_amount,
      cell: (row: any) =>
        renderCell(`$${row.offer_fare_amount}`, "90px", "16px"),
      width: "90px",
    },

    {
      name: "Status",
      selector: (row: any) => row.status,
      cell: (row: any) => {
        const statusMap: Record<string, { label: string; color: string }> = {
          pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
          accepted: { label: "Accepted", color: "text-blue-600 bg-blue-100" },
          rejected: { label: "Rejected", color: "text-red-600 bg-red-100" },
          in_progress: {
            label: "In Progress",
            color: "text-purple-600 bg-purple-100",
          },
          completed: {
            label: "Completed",
            color: "text-green-600 bg-green-100",
          },
          cancelled: {
            label: "Cancelled",
            color: "text-gray-600 bg-gray-200",
          },
        };

        const current = statusMap[row.status] || {
          label: "Unknown",
          color: "text-gray-600 bg-gray-200",
        };

        return renderCell(
          <span
            className={`px-2 py-1 rounded text-sm font-semibold ${current.color}`}
          >
            {current.label}
          </span>,
          "90px",
          "16px"
        );
      },
    },
    {
      name: "Created at",
      selector: (row: any) => row.created_at,
      sortable: true,
      cell: (row: any) => {
        const date = new Date(row.created_at);

        // Handle missing or invalid dates
        if (!row.created_at || isNaN(date.getTime())) {
          return renderCell(
            <div className="flex flex-col text-xs leading-tight">
              <span className="font-semibold text-gray-400 truncate">-</span>
              <span className="text-gray-400 truncate">--</span>
            </div>,
            "90px",
            "36px"
          );
        }

        // Strict distance without "about"
        const relative = formatDistanceStrict(date, new Date(), {
          addSuffix: true,
        });
        const formatted = format(date, "dd, MMM, yyyy");

        return renderCell(
          <div className="flex flex-col text-xs leading-tight">
            <span className="font-semibold text-gray-800 truncate">
              {relative}
            </span>
            <span className="text-gray-500 truncate">{formatted}</span>
          </div>,
          "90px",
          "36px"
        );
      },
    },
    {
      name: "Actions",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3 items-center">
            <button
              className="text-blue-600"
              onClick={() => router.push(`/deliverySenders/view/${row.id}`)}
              title="View"
            >
              <i className="fa fa-eye"></i>
            </button>
          </div>,
          "50px",
          "16px"
        ),
      width: "80px",
    },
  ];

  // Safe page clamping
  const safePage = Math.min(
    Math.max(1, page),
    Math.max(1, Math.ceil(totalCount / perPage))
  );
  const from = totalCount === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = Math.min(safePage * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Top - Header + Search */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">Deliveries By Road</p>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by pickup, delivery or sender..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setDeliverySendersSearchQuery(e.target.value));
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                dispatch(setDeliverySendersSearchQuery(""));
                setPage(1);
              }}
              className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Middle - Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          keyField="id"
          columns={columns}
          data={senders}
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
              No deliveries found
            </div>
          }
        />
      </div>

      {/* Bottom - Footer + Pagination */}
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

export default DeliverySendersTable;
