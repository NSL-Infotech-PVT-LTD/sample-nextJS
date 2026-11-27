"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import DataTable from "react-data-table-component";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { toast } from "react-toastify";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

interface Car {
  id: number;
  vehicle_name: string;
  model_year: string;
  status: string;
  CarType?: { type: string };
}

interface Props {
  userId?: string;
}

const UserListedCarsTable: React.FC<Props> = ({ userId }) => {
  const router = useRouter();

  const [cars, setCars] = useState<Car[]>([]);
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

  // Fetch cars API
 // ✅ fetchCars with useCallback to avoid duplicate triggers
// ✅ fetchCars with useCallback to avoid duplicate triggers
const fetchCars = React.useCallback(async () => {
  if (!userId) return;
  try {
    setLoading(true);
    const start = (page - 1) * perPage;
    const res = await axiosInstance.get(`/admin/cars/list-by-user/${userId}`, {
      params: { 
        start, 
        limit: perPage, 
        search: debouncedSearch, 
        sortField, 
        sortOrder 
      },
    });
    if (res.data.status) {
      setCars(res.data.data.cars || []);
      setTotalCount(res.data.data.totalCount || 0);
    }
  } catch (err) {
    toast.error("Failed to fetch cars");
    setCars([]);
    setTotalCount(0);
  } finally {
    setLoading(false);
  }
}, [userId, page, perPage, debouncedSearch, sortField, sortOrder]);

// ✅ useEffect calls only once per dep change
useEffect(() => {
  fetchCars();
}, [fetchCars]);

  const carColumns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "80px", "16px"),
      width: "80px",
    },
    {
      name: "Car Name",
      selector: (row: Car) => row.vehicle_name || "-",
      cell: (row: Car) =>
        renderCell(
          <span className="capitalize">{row.vehicle_name || "-"}</span>,
          "150px",
          "16px"
        ),
    },
    {
      name: "Type",
      selector: (row: Car) => row.CarType?.type || "-",
      cell: (row: Car) =>
        renderCell(
          <span className="capitalize">{row.CarType?.type || "-"}</span>,
          "120px",
          "16px"
        ),
    },
    {
      name: "Model Year",
      selector: (row: Car) => row.model_year || "-",
      cell: (row: Car) => renderCell(row.model_year || "-", "120px", "16px"),
    },

    {
      name: "Status",
      cell: (row: Car) => {
        const status = row.status?.toLowerCase() || "";
        const statusColor =
          status === "active"
            ? "text-green-600 bg-green-100"
            : status === "inactive"
            ? "text-red-600 bg-red-100"
            : status === "pending"
            ? "text-yellow-600 bg-yellow-100"
            : "text-gray-600 bg-gray-200";

        const displayStatus =
          status === "active"
            ? "Approved"
            : status === "inactive"
            ? "Rejected"
            : status
            ? status.charAt(0).toUpperCase() + status.slice(1)
            : "Unknown";

        return renderCell(
          <span
            className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
          >
            {displayStatus}
          </span>,
          "130px",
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
          const relative = formatDistanceStrict(date, new Date(), {
            addSuffix: true,
          });
          const formatted = format(date, "dd, MMM, yyyy");

          return (
            <div className="flex flex-col text-xs leading-tight">
              <span className="font-semibold text-gray-800 truncate">
                {relative}
              </span>
              <span className="text-gray-500 truncate">{formatted}</span>
            </div>
          );
        };

        return renderCell(dateContent(), "90px", "36px"); // Increased height for two lines
      },
    },
    {
      name: "Action",
      cell: (row: Car) =>
        renderCell(
          <button
            className="text-blue-800"
            onClick={() => router.push(`/carList/view/${row.id}`)}
            title="View"
          >
            <i className="fa fa-eye"></i>
          </button>,
          "100px",
          "16px"
        ),
    },
  ];

  const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col mt-2">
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
              User's Listed Cars
            </p>
          </button>
        </div>

        {/* Search input */}
        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by car name or type..."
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
              ✕
            </button>
          )}
        </div>
      </div>

      {/* Middle - Scrollable Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          columns={carColumns}
          data={cars}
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
          noDataComponent="No cars found."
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
              onChangePage={(p: number) => setPage(p)} // ✅ correct callback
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

export default UserListedCarsTable;
