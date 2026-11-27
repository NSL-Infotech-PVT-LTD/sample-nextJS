"use client";
import React from "react";
import DataTable from "react-data-table-component";

// Props for our reusable table
interface CustomTableProps {
  columns: any[];
  data: any[];
  loading?: boolean;
  totalCount: number;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
  renderFooter?: React.ReactNode;
}

const CustomPagination = ({
  currentPage,
  rowCount,
  rowsPerPage,
  onChangePage,
}: {
  currentPage: number;
  rowCount: number;
  rowsPerPage: number;
  onChangePage: (page: number) => void;
}) => {
  const totalPages = Math.ceil(rowCount / rowsPerPage);

  return (
    <div className="flex justify-center items-center gap-2 mt-4">
      <button
        onClick={() => onChangePage(currentPage - 1)}
        disabled={currentPage === 1}
        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
      >
        &lt;
      </button>
      <span>
        Page {currentPage} of {totalPages}
      </span>
      <button
        onClick={() => onChangePage(currentPage + 1)}
        disabled={currentPage === totalPages}
        className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
      >
        &gt;
      </button>
    </div>
  );
};

const CustomTable: React.FC<CustomTableProps> = ({
  columns,
  data,
  loading,
  totalCount,
  page,
  perPage,
  onPageChange,
  onPerPageChange,
  searchValue,
  onSearchChange,
  renderFooter,
}) => {
  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Header + Search */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">Table</p>
        </div>
        <input
          placeholder="Search..."
          value={searchValue}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full max-w-xs rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Data Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          columns={columns}
          data={data}
          progressPending={loading}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
        />
      </div>

      {/* Footer */}
      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex justify-between items-center text-sm text-gray-600">
          <div>
            Showing {(page - 1) * perPage + 1} to{" "}
            {Math.min(page * perPage, totalCount)} of {totalCount} entries
          </div>

          <CustomPagination
            currentPage={page}
            rowCount={totalCount}
            rowsPerPage={perPage}
            onChangePage={onPageChange}
          />

          <div className="flex items-center gap-2">
            <span>Show</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={perPage}
              onChange={(e) => onPerPageChange(Number(e.target.value))}
            >
              {[10, 20, 30, 50].map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
            <span>entries</span>
          </div>
        </div>
        {renderFooter}
      </div>
    </div>
  );
};

export default CustomTable;
