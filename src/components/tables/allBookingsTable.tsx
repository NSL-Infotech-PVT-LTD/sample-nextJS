// src/components/tables/AllBookingsTable.tsx
"use client";

import React, { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import {
  fetchAllBookings,
  setAllBookingsSearchQuery,
} from "@/store/allBookings/allBookingsSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";
import DataTable from "react-data-table-component";
import { useRouter } from "next/navigation";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

const AllBookingsTable = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { bookings, totalCount, searchQuery, loading } = useAppSelector(
    (state) => state.allBookings
  );

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1); // 1-based in UI
    const [sortField, setSortField] = useState<string>("createdAt");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Derived pagination values
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = totalCount === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = totalCount === 0 ? 0 : Math.min(safePage * perPage, totalCount);

  // Fetch when page, perPage, or search changes
  useEffect(() => {
    dispatch(
      fetchAllBookings({
        page: safePage, // thunk converts to start=(page-1)*limit
        limit: perPage,
        search: debouncedSearch,
        sortField,
        sortOrder,
      })
    );
  }, [safePage, perPage, debouncedSearch, dispatch, sortField, sortOrder]);

  // Snap back if current page is out of bounds after data loads
  useEffect(() => {
    const tp = Math.max(1, Math.ceil(totalCount / perPage));
    if (page > tp) {
      setPage(tp);
    }
  }, [totalCount, perPage, page]);
  
   const formatDateTime = (dateString: string) => {
  if (!dateString) return "-";
  const date = new Date(dateString);

  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  const hour = date.getHours() % 12 || 12;
  const minute = date.getMinutes().toString().padStart(2, "0");
  const ampm = date.getHours() >= 12 ? "PM" : "AM";

  return `${day}/${month}/${year} ${hour}:${minute}${ampm}`;
};


  const { renderCell } = useTableSkeleton(loading);

  /** Table Columns */
  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, index: number) =>
        renderCell((safePage - 1) * perPage + index + 1, "60px", "16px"),
      width: "70px",
    },
    {
      name: "User",
      selector: (row: any) => row.User?.name,
      cell: (row: any) =>
        renderCell(
          <div>
            <p className="font-medium">{row.User?.name || "N/A"}</p>
            <p className="text-xs text-gray-500">{row.User?.email || ""}</p>
          </div>,
          "90px",
          "16px"
        ),
        width:"180px"
    },
    {
      name: "Car",
      selector: (row: any) => row.Car?.vehicle_name,
      cell: (row: any) =>
        renderCell(
          <div>
            <p>{row.Car?.vehicle_name || "N/A"}</p>
            <p className="text-xs text-gray-500">{row.Car?.CarType?.type || ""}</p>
          </div>,
          "90px",
          "16px"
        ),
    },
    {
      name: "Pickup Date",
      selector: (row: any) => row.pickup_datetime,
      cell: (row: any) =>
        renderCell(
        formatDateTime  (
          (row.pickup_datetime)),
          "90px",
          "16px"
        ),
    },
    {
      name: "Drop Date",
      selector: (row: any) => row.drop_datetime,
      cell: (row: any) =>
        renderCell(
          formatDateTime(
          (row.drop_datetime)),
          "90px",
          "16px"
        ),
    },
   
    // {
    //   name: "Payment Price",
    //   selector: (row: any) => row.payment_price,
    //   cell: (row: any) =>
    //      renderCell(`$${row.payment_price}`, "90px", "16px"),
    // },

    {
      name: "Booking Status",
      cell: (row: any) => {
        const status = row.booking_status?.toLowerCase();
        const extStatus = row.extension_status?.toLowerCase();

        let displayStatus = "Unknown";
        let statusColor = "text-gray-600 bg-gray-200";

        switch (status) {
          case "upcoming":
            displayStatus = "Upcoming";
            statusColor = "text-yellow-600 bg-yellow-100";
            break;
             case "completed":
            displayStatus = "Completed";
            statusColor = "text-green-600 bg-blue-100";
            break;
          case "outgoing":
            displayStatus = "Outgoing";
            statusColor = "text-green-600 bg-green-100";
            break;
          case "pending_payment":
            displayStatus = "Pending Payment";
            statusColor = "text-orange-600 bg-orange-100";
            break;
          case "cancel":
            displayStatus = "Cancelled";
            statusColor = "text-red-600 bg-red-100";
            break;
          case "pending":
            displayStatus = "Pending";
            statusColor = "text-gray-600 bg-gray-100";
            break;
          case "extension":
            if (extStatus === "accept") {
              displayStatus = "Extension Accepted";
              statusColor = "text-green-600 bg-green-100";
            } else if (extStatus === "reject") {
              displayStatus = "Extension Rejected";
              statusColor = "text-red-600 bg-red-100";
            } else {
              displayStatus = "Extension Pending";
              statusColor = "text-blue-600 bg-blue-100";
            }
            break;
        }
        
         return renderCell(
          <span
            className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
          >
            {displayStatus.replace("_", " ")}
          </span>,
          "90px",
          "16px"
        );
       
      },
    },
      {
      name: "Created at",
      selector: (row: any) => row.createdAt,
      sortable: true,
      width: "140px", // Fixed width to prevent layout shifts
      cell: (row: any) => {
        const dateContent = () => {
          const date = new Date(row.createdAt);
          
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
          <button
            className="text-blue-600"
            onClick={() => router.push(`/allBookings/view/${row.id}`)}
            title="View"
          >
            <i className="fa fa-eye"></i>
          </button>,
          "50px",
          "16px"
        ),
    },
  ];

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Top - Header + Search */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">All Car Bookings</p>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by user or car..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setAllBookingsSearchQuery(e.target.value));
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                dispatch(setAllBookingsSearchQuery(""));
                setPage(1);
              }}
              className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Middle - Scrollable Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          keyField="id"
          columns={columns}
          data={bookings}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
            sortServer
          onSort={(column, direction) => {
            let field = "createdAt"; // default fallback
            if (column.name === "Created at") field = "createdAt";

            setSortField(field);
            setSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
        />
      </div>

      {/* Bottom - Footer Controls + Pagination */}
      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          <div>
            Showing {from} to {to} of {totalCount} entries
          </div>

          <CustomPagination
            currentPage={safePage}
            rowCount={totalCount}
            rowsPerPage={perPage}
            
            onChangePage={(newPage: number) => {
              const clamped = Math.min(Math.max(1, newPage), totalPages);
              setPage(clamped);
            }}
          />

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

export default AllBookingsTable;
