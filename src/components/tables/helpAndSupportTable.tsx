"use client";

import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { useRouter } from "next/navigation"; // Changed from next/router
import {
  fetchTickets,
  changeTicketStatus,
  updateTicketStatus,
  setSearchQuery,
  Ticket,
} from "@/store/helpAndSupport/helpAndSupportSlice";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation"; // Added skeleton loading
import "react-toastify/dist/ReactToastify.css";
import { toast } from "react-toastify";
import DataTable, { TableColumn } from "react-data-table-component";
import { X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

// Enhanced utility for date formatting
const formatDateTime = (dateString: string) => {
  if (!dateString) return { relative: "-", formatted: "--" };
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return { relative: "-", formatted: "--" };
  
  const relative = formatDistanceStrict(date, new Date(), { addSuffix: true });
  const formatted = format(date, "dd, MMM, yyyy");
  return { relative, formatted };
};

const HelpAndSupportTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { 
    tickets = [], 
    totalCount, 
    loading, 
    searchQuery, 
    sortField: reduxSortField, 
    sortOrder: reduxSortOrder 
  } = useAppSelector((state) => state.helpAndSupport);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [sortField, setSortField] = useState<string>(reduxSortField || "createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">(reduxSortOrder || "desc");

  // Add skeleton loading hook
  const { renderCell } = useTableSkeleton(loading);

  // Enhanced fetch effect with better dependency management
  useEffect(() => {
    dispatch(
      fetchTickets({
        page,
        limit: perPage,
        searchQuery: debouncedSearch,
        sortField,
        sortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, sortField, sortOrder, dispatch]);

  // Enhanced status change handler with better error handling
  const handleStatusChange = async (ticketId: number, status: Ticket["status"]) => {
    try {
      await dispatch(changeTicketStatus({ id: ticketId, status })).unwrap();
      dispatch(updateTicketStatus({ id: ticketId, status }));
      toast.success("Ticket status updated successfully");
    } catch (error) {
      console.error("Status update failed:", error);
      toast.error("Failed to update ticket status");
    }
  };

  // Enhanced columns with better formatting and skeleton loading
  const columns: TableColumn<Ticket>[] = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell(
          <span className="font-medium text-gray-700">
            {(page - 1) * perPage + rowIndex + 1}
          </span>,
          "60px",
          "16px"
        ),
      width: "70px",
      center: true,
    },
    {
      name: "User",
      selector: (row) => row.user.name,
      cell: (row) =>
        renderCell(
           
            <div className="flex flex-col">
              <span className="font-semibold text-gray-800 truncate">
                {row.user.name}
              </span>
              <span className="text-gray-500 text-xs truncate">
                {row.user.email}
              </span>
          </div>,
          "90px",
          "20px"
        ),
    },
    {
      name: "Title",
      selector: (row) => row.title,
      cell: (row) =>
        renderCell(
          <div className="max-w-[200px]">
            <span 
              className="font-medium text-gray-800 text-sm leading-tight line-clamp-2" 
              title={row.title}
            >
              {row.title}
            </span>
          </div>,
          "90px",
          "20px"
        ),
    },
    {
      name: "Description",
      selector: (row) => row.description,
      cell: (row) =>
        renderCell(
          <div className="max-w-[250px]">
            <span 
              className="text-gray-700 text-sm leading-tight line-clamp-3" 
              title={row.description}
            >
              {row.description}
            </span>
          </div>,
          "90",
          "24px"
        ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) => {
        const statusMap: Record<string, { label: string; color: string; selectColor: string }> = {
          pending: { 
            label: "Pending", 
            color: "text-yellow-700 bg-yellow-100", 
            selectColor: "bg-yellow-100 text-yellow-700" 
          },
          resolved: { 
            label: "Resolved", 
            color: "text-green-700 bg-green-100", 
            selectColor: "bg-green-100 text-green-700" 
          },
          rejected: { 
            label: "Rejected", 
            color: "text-red-700 bg-red-100", 
            selectColor: "bg-red-100 text-red-700" 
          },
          in_progress: { 
            label: "In Progress", 
            color: "text-blue-700 bg-blue-100", 
            selectColor: "bg-blue-100 text-blue-700" 
          },
        };

        const current = statusMap[row.status] || statusMap.pending;

        return renderCell(
          <select
            className={`px-3 py-1 rounded-full text-xs font-semibold border-0 focus:outline-none focus:ring-2 focus:ring-blue-500 ${current.selectColor}`}
            value={row.status}
            onChange={(e) => handleStatusChange(row.id, e.target.value as Ticket["status"])}
          >
            <option value="pending">Pending</option>
            <option value="in_progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="rejected">Rejected</option>
          </select>,
          "90px",
          "16px"
        );
      },
    },
   
    {
      name: "Created At",
      selector: (row) => row.createdAt,
      sortable: true,
      cell: (row) => {
        const { relative, formatted } = formatDateTime(row.createdAt);
        
        return renderCell(
          <div className="flex flex-col text-xs leading-tight text-center">
            <span className="font-semibold text-gray-800 truncate">
              {relative}
            </span>
            <span className="text-gray-500 truncate">
              {formatted}
            </span>
          </div>,
          "90px",
          "36px"
        );
      },
    },
  
  ];

  // Enhanced pagination calculations (matching DeliverySendersTable)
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
          <p className="text-sm text-gray-800 font-bold">Help & Support Tickets</p>
          
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by title, description or user..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setSearchQuery(e.target.value));
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                dispatch(setSearchQuery(""));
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
          data={tickets}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
          sortServer
          onSort={(column, direction) => {
            let field = "createdAt";
            
            if (column.name === "User") field = "user.name";
            if (column.name === "Title") field = "title";
            if (column.name === "Created At") field = "createdAt";

            setSortField(field);
            setSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
          noDataComponent={
            <div className="p-4 text-center text-gray-500">
              No support tickets found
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

export default HelpAndSupportTable;
