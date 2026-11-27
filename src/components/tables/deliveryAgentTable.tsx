"use client";

import React, { useEffect, useState } from "react";
import { useDebounce } from "@/hooks/useDebounce";
import {
  changeDeliveryAgentStatus,
  deleteDeliveryAgent,
  fetchDeliveryAgents,
  setDeliveryAgentsSearchQuery,
} from "@/store/deliveryAgent/deliveryAgentSlice";
import { useAppDispatch, useAppSelector } from "@/store/store";
import DataTable from "react-data-table-component";
import { toast } from "react-toastify";
import { useRouter } from "next/navigation";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { Trash2, X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import axiosInstance from "@/utils/axiosInstance";
import { format, formatDistanceStrict } from "date-fns";

export default function DeliveryAgentsTable() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { agents, totalCount, searchQuery, loading } = useAppSelector(
    (state) => state.deliveryAgents
  );

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [deleteModalId, setDeleteModalId] = useState<number | null>(null);
  const [statusModal, setStatusModal] = useState<{
    agentId: number;
    action: string;
  } | null>(null);
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const debouncedSearch = useDebounce(searchQuery, 400);

  // Fetch delivery agents
  useEffect(() => {
    dispatch(
      fetchDeliveryAgents({
        start: (page - 1) * perPage,
        limit: perPage,
        search: debouncedSearch,
        sortField,
        sortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, dispatch, sortField, sortOrder]);

  /** Handle status click - open modal if pending */
  const handleStatusClick = (agent: any) => {
    if (agent.status?.toLowerCase() === "pending") {
      setStatusModal({ agentId: agent.id, action: "choose" });
    }
  };

  const handleViewClick = (agent: any) => {
    router.push(`/deliveryAgent/view/${agent.id}`);
  };

  /** Confirm Delete */
  const handleDeleteConfirm = async () => {
    if (!deleteModalId) return;
    try {
      await dispatch(deleteDeliveryAgent(deleteModalId)).unwrap();
      toast.success("Delivery agent deleted successfully");
      setDeleteModalId(null);

      const remainingItems = totalCount - 1;
      const lastPage = Math.max(1, Math.ceil(remainingItems / perPage));
      const newPage = page > lastPage ? lastPage : page;
      setPage(newPage);

      dispatch(
        fetchDeliveryAgents({
          start: (newPage - 1) * perPage,
          limit: perPage,
          search: debouncedSearch,
        })
      );
    } catch {
      toast.error("Failed to delete delivery agent");
    }
  };

  /** Handle status change API */
  const handleStatusChange = async (agentId: number, newStatus: string) => {
    try {
      await axiosInstance.post(`/admin/delivery-agent/change-status`, {
        id: agentId,
        status: newStatus,
      });
      toast.success(`Status changed to ${newStatus}`);

      dispatch(
        fetchDeliveryAgents({
          start: (page - 1) * perPage,
          limit: perPage,
          search: debouncedSearch,
        })
      );
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Failed to update status");
    }
  };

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
      name: "Agent",
      selector: (row: any) => row.user?.name,
      cell: (row: any) =>
        renderCell(
          <div>
            <p className="font-medium">{row.user?.name || "N/A"}</p>
            <p className="text-xs text-gray-500">{row.user?.email || ""}</p>
          </div>,
          "90px",
          "16px"
        ),
        width:"180px"
    },
    {
      name: "Vehicle Name",
      selector: (row: any) => row.vehicle_name,
      cell: (row: any) => renderCell(row.vehicle_name, "90px", "16px"),
    },
    {
      name: "Vehicle Number",
      selector: (row: any) => row.vehicle_number,
      cell: (row: any) => renderCell(row.vehicle_number, "90px", "16px"),
    },
    // {
    //   name: "Model Year",
    //   selector: (row: any) => row.model_year,
    //   sortable: true,
    //   cell: (row: any) => renderCell(row.model_year, "90px", "16px"),
    //   width: "80px",
    // },
    {
      name: "Package Weight(lbs)",
      selector: (row: any) => row.package_weight,
      cell: (row: any) =>
        renderCell(`${row.package_weight} lb`, "90px", "16px"),
    },

    {
      name: "Status",
      width: "130px",
      cell: (row: any) => {
        const status = row.status?.toLowerCase();
        const statusMap: Record<string, { label: string; color: string }> = {
          active: { label: "Approved", color: "text-green-600 bg-green-100" },
          inactive: { label: "Rejected", color: "text-red-600 bg-red-100" },
          pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
          waiting: { label: "Waiting", color: "text-blue-600 bg-blue-100" },
          document_uploaded: {
            label: "Documents Uploaded",
            color: "text-purple-600 bg-purple-100",
          },
        };

        const current = statusMap[status || ""] || {
          label: "Unknown",
          color: "text-gray-600 bg-gray-200",
        };

        return renderCell(
          <button
            disabled={status !== "pending"}
            className={`px-2 py-1 rounded text-sm font-semibold ${
              current.color
            } ${
              status === "pending"
                ? "cursor-pointer"
                : "cursor-not-allowed opacity-70"
            }`}
            style={{ minWidth: "80px" }}
            onClick={() => {
              if (status === "pending") {
                setStatusModal({ agentId: row.id, action: "choose" });
              }
            }}
          >
            {current.label}
          </button>,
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
      name: "Actions",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3 items-center">
            <button
              className="text-blue-600"
              onClick={() => handleViewClick(row)}
              title="View"
            >
              <i className="fa fa-eye"></i>
            </button>
            <button
              className="text-red-800"
              onClick={() => setDeleteModalId(row.id)}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>,
          "50px",
          "16px"
        ),
      width: "80px",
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
      {/* Top - Header + Search */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">
            Delivery Agents (By Road)
          </p>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by user, vehicle name or number..."
            value={searchQuery}
            onChange={(e) => {
              dispatch(setDeliveryAgentsSearchQuery(e.target.value));
              setPage(1);
            }}
            className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => {
                dispatch(setDeliveryAgentsSearchQuery(""));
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
          data={agents}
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
          noDataComponent={
            <div className="p-4 text-center text-gray-500">No agents found</div>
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

      {statusModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md relative">
            {/* Close button (cross) */}
            <button
              onClick={() => setStatusModal(null)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 transition"
            >
              &times;
            </button>

            <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
              Change Status
            </h2>

            {statusModal.action === "choose" ? (
              <>
                <p className="mb-6 text-gray-600">
                  Do you want to approve or reject this agent?
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={() =>
                      setStatusModal({ ...statusModal, action: "active" })
                    }
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-green-100 text-green-700 hover:bg-green-200 transition"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() =>
                      setStatusModal({ ...statusModal, action: "inactive" })
                    }
                    className="px-4 py-2 rounded-lg text-sm font-medium bg-red-100 text-red-700 hover:bg-red-200 transition"
                  >
                    Reject
                  </button>
                </div>
              </>
            ) : (
              <>
                <p className="mb-6 text-gray-600">
                  Are you sure you want to set this agent’s status to{" "}
                  <span
                    className={`font-semibold ${
                      statusModal.action === "active"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {statusModal.action === "active" ? "Approved" : "Rejected"}
                  </span>
                  ?
                </p>
                <div className="flex justify-end gap-3">
                  <button
                    onClick={async () => {
                      if (!statusModal) return;
                      await handleStatusChange(
                        statusModal.agentId,
                        statusModal.action
                      );
                      setStatusModal(null);
                    }}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
                      statusModal.action === "active"
                        ? "bg-green-100 text-green-700 hover:bg-green-200"
                        : "bg-red-100 text-red-700 hover:bg-red-200"
                    }`}
                  >
                    Confirm
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Delete Modal */}
      {deleteModalId && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
            <p className="mb-4 text-gray-700">
              Are you sure you want to delete this delivery agent?
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setDeleteModalId(null)}
                className="px-4 py-2 bg-gray-300 rounded font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteConfirm}
                className="px-4 py-2 bg-red-600 text-white rounded font-semibold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
