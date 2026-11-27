"use client";

import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { useRouter } from "next/navigation";
import {
  fetchDeletedAccounts,
  setSearchQuery,
  DeletedAccount,
} from "@/store/deletedAccounts/deletedAccountsSlice";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import DataTable, { TableColumn } from "react-data-table-component";
import { X, UserX, Calendar } from "lucide-react";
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

const DeletedAccountsTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { 
    deletedAccounts = [], 
    totalCount, 
    loading, 
    searchQuery, 
    sortField, 
    sortOrder 
  } = useAppSelector((state) => state.deletedAccounts);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [currentSortField, setCurrentSortField] = useState<string>(sortField || "createdAt");
  const [currentSortOrder, setCurrentSortOrder] = useState<"asc" | "desc">(sortOrder || "desc");

  // Add skeleton loading hook
  const { renderCell } = useTableSkeleton(loading);

  // Enhanced fetch effect with better dependency management
  useEffect(() => {
    dispatch(
      fetchDeletedAccounts({
        page,
        limit: perPage,
        searchQuery: debouncedSearch,
        sortField: currentSortField,
        sortOrder: currentSortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, currentSortField, currentSortOrder, dispatch]);

  // Enhanced columns with better formatting and skeleton loading
  const columns: TableColumn<DeletedAccount>[] = [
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
      selector: (row) => row.user.name || "-",
      cell: (row) =>
        renderCell(
         
            <div className="flex flex-col">
              <span className="font-semibold text-gray-800 truncate">
                {row?.user?.name || "-"}
              </span>
              <span className="text-gray-500 text-xs truncate">
                {row?.user?.email || "-"}
              </span>
              
            </div>,
          "90px",
          "24px"
        ),
    },
   
    {
      name: "Deletion Reason",
      selector: (row) => row.reason || "-",
      cell: (row) =>
        renderCell(
          <div className="max-w-[200px]">
            {row.deleteReason ? (
              <div className="flex flex-col gap-1">
                <span className="font-medium text-gray-800 text-sm truncate" title={row.deleteReason.reason}>
                  {row.deleteReason.reason}
                </span>
                {row.reason && row.reason !== row.deleteReason.reason && (
                  <span className="text-gray-500 text-xs truncate" title={row.reason}>
                    Custom: {row.reason}
                  </span>
                )}
              </div>
            ) : (
              <span className="text-gray-700 text-sm truncate" title={row.reason}>
                {row.reason || "No reason provided"}
              </span>
            )}
          </div>,
          "90px",
          "24px"
        ),
    },
   
    {
      name: "Account Age",
      selector: (row) => row.createdAt || "-",
      cell: (row) => {
        // Calculate account age (this would ideally come from user creation date)
        const deletionDate = new Date(row.createdAt);
        const now = new Date();
        const diffTime = Math.abs(now.getTime() - deletionDate.getTime());
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let ageDisplay = "";
        let colorClass = "";

        if (diffDays < 7) {
          ageDisplay = "< 1 week";
          colorClass = "text-red-600 bg-red-100";
        } else if (diffDays < 30) {
          ageDisplay = "< 1 month"; 
          colorClass = "text-orange-600 bg-orange-100";
        } else if (diffDays < 90) {
          ageDisplay = "< 3 months";
          colorClass = "text-yellow-600 bg-yellow-100";
        } else if (diffDays < 365) {
          ageDisplay = "< 1 year";
          colorClass = "text-blue-600 bg-blue-100";
        } else {
          ageDisplay = "1+ years";
          colorClass = "text-green-600 bg-green-100";
        }

        return renderCell(
          <span className={`px-2 py-1 rounded text-xs font-semibold ${colorClass}`}>
            {ageDisplay}
          </span>,
          "90px",
          "16px"
        );
      },
      center: true,
    },
    {
      name: "Deleted At",
      selector: (row) => row.createdAt || "-",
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
          "100px",
          "36px"
        );
      },
      width: "120px",
    },
   
  ];

  // Enhanced pagination calculations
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
          <p className="text-sm text-gray-800 font-bold">Deleted User Accounts</p>
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <UserX size={14} className="text-red-500" />
              <span className="font-medium">{totalCount} Total Deletions</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar size={14} className="text-blue-500" />
              <span>{deletedAccounts.filter(account => {
                const deletionDate = new Date(account.createdAt);
                const thirtyDaysAgo = new Date();
                thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
                return deletionDate >= thirtyDaysAgo;
              }).length} This Month</span>
            </div>
          </div>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by name, email or phone..."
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
          data={deletedAccounts}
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
            if (column.name === "User ID") field = "user_id";
            if (column.name === "Deleted At") field = "createdAt";

            setCurrentSortField(field);
            setCurrentSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
          noDataComponent={
            <div className="p-4 text-center text-gray-500">
              No deleted accounts found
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

export default DeletedAccountsTable;
