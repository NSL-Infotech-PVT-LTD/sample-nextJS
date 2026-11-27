// src/components/tables/UserBookedCarsTable.tsx
"use client";

import React, { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import DataTable from "react-data-table-component";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { toast } from "react-toastify";
import CustomPagination from "../ui/customPagination";
import { X } from "lucide-react";
import { format, formatDistanceStrict } from "date-fns";

// Utility for date formatting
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

const UserBookedCarsTable: React.FC<{ userId?: string }> = ({ userId }) => {
  const router = useRouter();

  const [bookings, setBookings] = useState<any[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  
  // Skeleton loader
  const { renderCell } = useTableSkeleton(loading);

  // Fetch bookings API
  const fetchBookings = async () => {
    try {
      setLoading(true);
      const start = (page - 1) * perPage;
      const res = await axiosInstance.get(
        `/admin/car-booking/list-by-user/${userId}`,
        { params: { start, limit: perPage, search: debouncedSearch, sortField, sortOrder } }
      );
      if (res.data.status) {
        setBookings(res.data.data.carBookings || []);
        setTotalCount(res.data.data.totalCount || 0);
      }
    } catch (err) {
      toast.error("Failed to fetch car bookings");
      setBookings([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userId) fetchBookings();
  }, [userId, page, perPage, debouncedSearch, sortField, sortOrder]);

  // Columns definition
  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "80px", "16px"),
      width: "80px",
    },
    {
      name: "Car Name",
      selector: (row: any) => row.Car?.vehicle_name,
      cell: (row: any) =>
        renderCell(
          <span className="capitalize">{row.Car?.vehicle_name || "-"}</span>,
          "150px",
          "16px"
        ),
    },
    {
      name: "Pickup",
      selector: (row: any) => row.pickup_datetime,
      cell: (row: any) =>
        renderCell(formatDateTime(row.pickup_datetime), "90px", "16px"),
    },
    {
      name: "Drop",
      selector: (row: any) => row.drop_datetime,
      cell: (row: any) =>
        renderCell(formatDateTime(row.drop_datetime), "90px", "16px"),
    },
     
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
          case "outgoing":
            displayStatus = "Outgoing";
            statusColor = "text-blue-600 bg-green-100";
            break;
            case "completed":
            displayStatus = "Completed";
            statusColor = "text-green-600 bg-blue-100";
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
            {displayStatus}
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
      name: "Action",
      cell: (row: any) =>
        renderCell(
          <button
            className="text-blue-800"
            onClick={() => router.push(`/allBookings/view/${row.id}`)}
            title="View"
          >
            <i className="fa fa-eye"></i>
          </button>,
          "90px",
          "16px"
        ),
    },
  ];

  const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Top - Header + Search */}
     <div className="p-3 shrink-0 flex flex-col gap-3">
  <div className="flex items-center justify-between mb-2">
    {/* Back button */}
    <button
      onClick={() => router.back()}
      className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
      title="Go Back"
    >
      <i className="fa fa-arrow-left"></i> 
        <p className="text-sm text-gray-800 font-bold text-center flex-1">
      User Bookings
    </p>
    </button>
  </div>
        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by car name or status..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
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
          noDataComponent="No bookings found."
        />
      </div>

      {/* Bottom - Footer Controls */}
      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          <div>
            Showing {from} to {to} of {totalCount} entries
          </div>
          {totalCount > 0 && (
            <CustomPagination
              currentPage={page}
              rowCount={totalCount}
              rowsPerPage={perPage}
              onChangePage={setPage}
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

export default UserBookedCarsTable;
