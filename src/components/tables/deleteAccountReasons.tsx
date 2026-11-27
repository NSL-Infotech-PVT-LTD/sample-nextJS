"use client";

import React, { useEffect, useState } from "react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import {
  fetchDeleteReasons,
  addDeleteReason,
  deleteReason,
  changeReasonStatus,
  setSearchQuery,
  DeleteReason,
} from "@/store/deleteAccountReasons/deleteAccountReasonsSlice";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import DataTable, { TableColumn } from "react-data-table-component";
import { X, Plus, Trash2, Settings, Edit } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";
import { toast } from "react-toastify";
import Switcher9 from "../ui/switch";
import ConfirmationModal from "@/components/ui/Modals/ConfirmationModal";
import axiosInstance from "@/utils/axiosInstance";

// Enhanced utility for date formatting
const formatDateTime = (dateString: string) => {
  if (!dateString) return { relative: "-", formatted: "--" };
  
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return { relative: "-", formatted: "--" };
  
  const relative = formatDistanceStrict(date, new Date(), { addSuffix: true });
  const formatted = format(date, "dd, MMM, yyyy");
  return { relative, formatted };
};

// Add Reason Modal Component
const AddReasonModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string) => void;
  loading: boolean;
}> = ({ isOpen, onClose, onSubmit, loading }) => {
  const [reason, setReason] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      onSubmit(reason.trim());
      setReason("");
    }
  };

  const handleClose = () => {
    setReason("");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Add New Delete Reason</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter delete reason..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
              required
              disabled={loading}
            />
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50"
              disabled={loading || !reason.trim()}
            >
              {loading ? "Adding..." : "Add Reason"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Edit Reason Modal Component
const EditReasonModal: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (reason: string, status: "active" | "inactive") => void;
  loading: boolean;
  initialData: DeleteReason | null;
}> = ({ isOpen, onClose, onSubmit, loading, initialData }) => {
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState<"active" | "inactive">("active");

  useEffect(() => {
    if (initialData) {
      setReason(initialData.reason);
      setStatus(initialData.status);
    }
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (reason.trim()) {
      onSubmit(reason.trim(), status);
    }
  };

  const handleClose = () => {
    setReason("");
    setStatus("active");
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md mx-4">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Edit Delete Reason</h2>
          <button
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
            disabled={loading}
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Reason
            </label>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Enter delete reason..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
              rows={3}
              required
              disabled={loading}
            />
          </div>

          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as "active" | "inactive")}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex gap-3 justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors disabled:opacity-50"
              disabled={loading || !reason.trim()}
            >
              {loading ? "Updating..." : "Update Reason"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const DeleteReasonsTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const { 
    reasons = [], 
    totalCount, 
    loading, 
    searchQuery, 
    sortField, 
    sortOrder,
    error 
  } = useAppSelector((state) => state.deleteReasons);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(searchQuery, 400);
  const [currentSortField, setCurrentSortField] = useState<string>(sortField || "createdAt");
  const [currentSortOrder, setCurrentSortOrder] = useState<"asc" | "desc">(sortOrder || "desc");
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [addingReason, setAddingReason] = useState(false);
  const [editingReason, setEditingReason] = useState(false);
  const [selectedReason, setSelectedReason] = useState<DeleteReason | null>(null);
  
  // FIXED: Better state management for confirmation modals
  const [deleteConfirmation, setDeleteConfirmation] = useState<{
    id: number;
    reason: string;
    isLoading: boolean;
  } | null>(null);

  const [statusConfirmation, setStatusConfirmation] = useState<{
    id: number;
    reason: string;
    newStatus: "active" | "inactive";
    isLoading: boolean;
  } | null>(null);

  // Add skeleton loading hook
  const { renderCell } = useTableSkeleton(loading);

  // Enhanced fetch effect
  useEffect(() => {
    dispatch(
      fetchDeleteReasons({
        page,
        limit: perPage,
        searchQuery: debouncedSearch,
        sortField: currentSortField,
        sortOrder: currentSortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, currentSortField, currentSortOrder, dispatch]);

  // Show error toast
  useEffect(() => {
    if (error) {
      toast.error(error);
    }
  }, [error]);

  // Handle add reason
  const handleAddReason = async (reasonText: string) => {
    setAddingReason(true);
    try {
      await dispatch(addDeleteReason({ reason: reasonText, status: "active" })).unwrap();
      toast.success("Reason added successfully");
      setIsAddModalOpen(false);
    } catch (error) {
      toast.error("Failed to add reason");
    } finally {
      setAddingReason(false);
    }
  };

  // Handle edit reason
  const handleEditReason = async (reasonText: string, status: "active" | "inactive") => {
    if (!selectedReason) return;

    setEditingReason(true);
    try {
      await axiosInstance.put(`/admin/deleted-accounts/delete-reasons/${selectedReason.id}`, {
        reason: reasonText,
        status: status,
      });

      // Update the reason in the local state
      dispatch(
        fetchDeleteReasons({
          page,
          limit: perPage,
          searchQuery: debouncedSearch,
          sortField: currentSortField,
          sortOrder: currentSortOrder,
        })
      );

      toast.success("Reason updated successfully");
      setIsEditModalOpen(false);
      setSelectedReason(null);
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to update reason");
    } finally {
      setEditingReason(false);
    }
  };

  // FIXED: Handle delete reason confirmation with proper state preservation
  const handleDeleteReason = async () => {
    if (!deleteConfirmation) return;
    
    // Store the current confirmation data before updating state
    const confirmationData = { ...deleteConfirmation };
    
    // Update loading state without clearing the confirmation
    setDeleteConfirmation(prev => prev ? { ...prev, isLoading: true } : null);
    
    try {
      await dispatch(deleteReason(confirmationData.id)).unwrap();
      toast.success("Reason deleted successfully");
      setDeleteConfirmation(null);
    } catch (error) {
      toast.error("Failed to delete reason");
      // Reset loading state on error
      setDeleteConfirmation(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // FIXED: Handle status change confirmation with proper state preservation
  const handleStatusChange = async () => {
    if (!statusConfirmation) return;

    // Store the current confirmation data before updating state
    const confirmationData = { ...statusConfirmation };
    
    // Update loading state without clearing the confirmation
    setStatusConfirmation(prev => prev ? { ...prev, isLoading: true } : null);

    try {
      await dispatch(changeReasonStatus({ 
        id: confirmationData.id, 
        status: confirmationData.newStatus 
      })).unwrap();
      toast.success(`Status updated to ${confirmationData.newStatus}`);
      setStatusConfirmation(null);
    } catch (error) {
      toast.error("Failed to update status");
      // Reset loading state on error
      setStatusConfirmation(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // Handle status toggle click
  const handleStatusToggle = (row: DeleteReason, checked: boolean) => {
    setStatusConfirmation({
      id: row.id,
      reason: row.reason,
      newStatus: checked ? "active" : "inactive",
      isLoading: false
    });
  };

  // Handle edit button click
  const handleEditClick = (row: DeleteReason) => {
    setSelectedReason(row);
    setIsEditModalOpen(true);
  };

  // FIXED: Handle delete button click with proper state setting
  const handleDeleteClick = (row: DeleteReason) => {
    setDeleteConfirmation({
      id: row.id,
      reason: row.reason,
      isLoading: false
    });
  };

  // Enhanced columns
  const columns: TableColumn<DeleteReason>[] = [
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
      name: "Reason",
      selector: (row) => row.reason,
      cell: (row) =>
        renderCell(
          <div className="max-w-[300px]">
            <span className="text-gray-800 text-sm font-medium leading-tight line-clamp-3" title={row.reason}>
              {row.reason}
            </span>
          </div>,
          "300px",
          "24px"
        ),
    },
    {
      name: "Status",
      selector: (row) => row.status,
      cell: (row) =>
        renderCell(
          <Switcher9
            checked={row.status === "active"}
            onChange={(checked) => handleStatusToggle(row, checked)}
          />,
          "90px",
          "16px"
        ),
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
          "100px",
          "36px"
        );
      },
    },
    {
      name: "Actions",
      cell: (row) =>
        renderCell(
          <div className="flex gap-1 items-center justify-center">
            <button
              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors duration-200"
              onClick={() => handleEditClick(row)}
              title="Edit Reason"
            >
              <Edit size={14} />
            </button>
            <button
              className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-200"
              onClick={() => handleDeleteClick(row)}
              title="Delete Reason"
            >
              <Trash2 size={14} />
            </button>
          </div>,
          "80px",
          "20px"
        ),
      width: "100px",
      center: true,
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
      {/* Top - Header + Search + Add Button */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <div>
            <p className="text-sm text-gray-800 font-bold">Delete Account Reasons</p>
            <p className="text-xs text-gray-500">Manage predefined reasons for account deletion</p>
          </div>
          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200"
          >
            <Plus size={16} />
            Add Reason
          </button>
        </div>

        <div className="flex justify-between items-center gap-4">
          <div className="relative w-full max-w-xs">
            <input
              placeholder="Search reasons..."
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

          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <Settings size={14} className="text-blue-500" />
              <span className="font-medium">{totalCount} Total Reasons</span>
            </div>
            <div className="flex items-center gap-1">
              <span>{reasons.filter(r => r.status === "active").length} Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Middle - Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          keyField="id"
          columns={columns}
          data={reasons}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
          sortServer
          onSort={(column, direction) => {
            let field = "createdAt";
            
            if (column.name === "Reason") field = "reason";
            if (column.name === "Created At") field = "createdAt";

            setCurrentSortField(field);
            setCurrentSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
          noDataComponent={
            <div className="p-4 text-center text-gray-500">
              No delete reasons found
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

      {/* Add Reason Modal */}
      <AddReasonModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onSubmit={handleAddReason}
        loading={addingReason}
      />

      {/* Edit Reason Modal */}
      <EditReasonModal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setSelectedReason(null);
        }}
        onSubmit={handleEditReason}
        loading={editingReason}
        initialData={selectedReason}
      />

      {/* FIXED: Delete Confirmation Modal with proper state handling */}
      <ConfirmationModal
        open={!!deleteConfirmation}
        onClose={() => setDeleteConfirmation(null)}
        onConfirm={handleDeleteReason}
        title="Delete Reason"
        description={`Are you sure you want to delete "${deleteConfirmation?.reason || 'this reason'}"? This action cannot be undone.`}
        confirmText={deleteConfirmation?.isLoading ? "Deleting..." : "Delete"}
        cancelText="Cancel"
      />

      {/* FIXED: Status Change Confirmation Modal with proper state handling */}
      <ConfirmationModal
        open={!!statusConfirmation}
        onClose={() => setStatusConfirmation(null)}
        onConfirm={handleStatusChange}
        title="Change Status"
        description={`Are you sure you want to change the status of "${statusConfirmation?.reason || 'this reason'}" to ${statusConfirmation?.newStatus || 'the new status'}?`}
        confirmText={statusConfirmation?.isLoading ? "Changing..." : "Change"}
        cancelText="Cancel"
      />
    </div>
  );
};

export default DeleteReasonsTable;
