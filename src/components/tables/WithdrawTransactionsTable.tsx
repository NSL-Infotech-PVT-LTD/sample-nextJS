"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import DataTable, { TableColumn } from "react-data-table-component";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import CustomPagination from "../ui/customPagination";
import { format } from "date-fns";
import Modal from "@/components/ui/Modal";
import Button from "@/components/ui/Button";
import { useDebounce } from "@/hooks/useDebounce";
import { X, Search, Eye } from "lucide-react";

interface User {
    id: number;
    name: string; // Updated to match usage
    email: string;
    profile_image: string;
}

interface Transaction {
    id: number;
    user: User;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    amount: number;
    attachment: string | null;
    description: string | null;
    created_at: string;
}

const WithdrawTransactionsTable: React.FC = () => {
    const [data, setData] = useState<Transaction[]>([]);
    const [loading, setLoading] = useState(false);
    const [totalRows, setTotalRows] = useState(0);
    const [perPage, setPerPage] = useState(10);
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<string>("");

    // Search State
    const [search, setSearch] = useState("");
    const debouncedSearch = useDebounce(search, 500);

    // Modal State
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [newStatus, setNewStatus] = useState<string>("");
    const [description, setDescription] = useState("");
    const [attachment, setAttachment] = useState<File | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const fetchTransactions = async () => {
        setLoading(true);
        try {
            const response = await axiosInstance.get("/admin/withdraw-transactions/list", {
                params: {
                    page,
                    limit: perPage,
                    status: statusFilter || undefined,
                    user_name: debouncedSearch || undefined, // Add search param
                },
            });
            // Adjust based on actual API response structure
            const result = response.data.data;
            setData(result.results);
            setTotalRows(result.totalRecords);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch transactions");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [page, perPage, statusFilter, debouncedSearch]);

    const handleStatusChangeSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedTransaction) return;

        if (['rejected', 'completed'].includes(newStatus)) {
            if (!attachment && !selectedTransaction.attachment) {
                if (!attachment) {
                    toast.error("Attachment is required for this status");
                    return;
                }
            }
            if (!description) {
                toast.error("Description is required for this status");
                return;
            }
        }

        const formData = new FormData();
        formData.append("id", String(selectedTransaction.id));
        formData.append("status", newStatus);
        if (description) formData.append("description", description);

        if (attachment) {
            formData.append("attachment", attachment);
        } else if (selectedTransaction.attachment) {
            formData.append("attachment", selectedTransaction.attachment);
        }

        setSubmitting(true);
        try {
            await axiosInstance.put("/admin/withdraw-transactions/change-status", formData, {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });
            toast.success("Transaction status updated successfully");
            setIsModalOpen(false);
            fetchTransactions();
        } catch (error: any) {
            console.error(error);
            toast.error(error.response?.data?.message || "Failed to update status");
        } finally {
            setSubmitting(false);
        }
    };

    const openModal = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setNewStatus(transaction.status);
        setDescription(transaction.description || "");
        setAttachment(null);
        setIsModalOpen(true);
    };

    const { renderCell } = useTableSkeleton(loading);

    const columns: TableColumn<Transaction>[] = [
        {
            name: "ID",
            selector: (row) => row.id,
            width: "80px",
            cell: (row) => renderCell(<span>#{row.id}</span>, "60px", "20px"),
        },
        {
            name: "User",
            cell: (row) =>
                renderCell(
                    <div className="flex flex-col">
                        <span className="font-semibold text-gray-800">{row.user?.name || "N/A"}</span>
                        <span className="text-gray-500 text-xs">{row.user?.email}</span>
                    </div>,
                    "150px", "40px"
                ),
        },
        {
            name: "Amount",
            selector: (row) => row.amount,
            cell: (row) => renderCell(<span className="font-bold">${row.amount}</span>, "80px", "20px"),
        },
        {
            name: "Status",
            cell: (row) => {
                let colorClass = "bg-yellow-100 text-yellow-800";
                if (row.status === "approved") colorClass = "bg-green-100 text-green-800";
                if (row.status === "rejected") colorClass = "bg-red-100 text-red-800";
                if (row.status === "completed") colorClass = "bg-blue-100 text-blue-800";

                return renderCell(
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold capitalize ${colorClass}`}>
                        {row.status}
                    </span>,
                    "80px", "24px"
                );
            },
        },
        {
            name: "Date",
            cell: (row) =>
                renderCell(
                    <span>{row.created_at ? format(new Date(row.created_at), "dd MMM yyyy, HH:mm") : "-"}</span>,
                    "120px", "20px"
                ),
        },
        {
            name: "Action",
            cell: (row) => (
                <div className="flex items-center gap-3">
                    <Link
                        href={`/transactions/${row.id}`}
                        className="text-gray-500 hover:text-blue-600 transition-colors p-1 rounded-full hover:bg-gray-100"
                        title="View Details"
                    >
                        <Eye size={18} />
                    </Link>
                    {['rejected', 'completed'].includes(row.status) ? (
                        <span className="text-gray-400 text-sm font-medium">No Action</span>
                    ) : (
                        <button
                            onClick={() => openModal(row)}
                            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                        >
                            Change Status
                        </button>
                    )}
                </div>
            ),
        },
    ];

    return (
        <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[85vh] flex flex-col mx-auto my-4">
            <div className="p-4 shrink-0 flex justify-between items-center border-b">
                <h2 className="text-lg font-bold text-gray-800">Transactions</h2>
                <div className="flex gap-2 items-center">
                    <div className="relative w-64">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                            <Search size={16} className="text-gray-400" />
                        </div>
                        <input
                            type="text"
                            placeholder="Search by user name..."
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                setPage(1);
                            }}
                            className="w-full rounded-md border border-gray-300 bg-white pl-10 pr-8 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                        {search && (
                            <button
                                onClick={() => {
                                    setSearch("");
                                    setPage(1);
                                }}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-400 hover:text-gray-600"
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <select
                        className="border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        value={statusFilter}
                        onChange={(e) => {
                            setStatusFilter(e.target.value);
                            setPage(1);
                        }}
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="approved">Approved</option>
                        <option value="rejected">Rejected</option>
                        <option value="completed">Completed</option>
                    </select>
                </div>
            </div>

            <div className="overflow-y-auto grow px-4 py-2">
                <DataTable
                    columns={columns}
                    data={data}
                    pagination={false}
                    highlightOnHover
                    striped
                    responsive
                    noHeader
                    className="rounded-md"
                    noDataComponent={<div className="p-8 text-center text-gray-500">No transactions found</div>}
                />
            </div>

            <div className="p-2 shrink-0 border-t">
                <CustomPagination
                    currentPage={page}
                    rowCount={totalRows}
                    rowsPerPage={perPage}
                    onChangePage={(newPage) => setPage(newPage)}
                />
            </div>

            {/* Change Status Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title="Change Transaction Status"
                size="md"
            >
                <form onSubmit={handleStatusChangeSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                        <select
                            className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                            value={newStatus}
                            onChange={(e) => setNewStatus(e.target.value)}
                        >
                            <option value="pending">Pending</option>
                            <option value="approved">Approved</option>
                            <option value="rejected">Rejected</option>
                            <option value="completed">Completed</option>
                        </select>
                    </div>

                    {(['rejected', 'completed'].includes(newStatus)) && (
                        <>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Attachment <span className="text-red-500">*</span>
                                </label>
                                <input
                                    type="file"
                                    className="w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                                    onChange={(e) => setAttachment(e.target.files ? e.target.files[0] : null)}
                                />
                                {selectedTransaction?.attachment && (
                                    <div className="mt-1 text-xs text-blue-600">
                                        <a href={selectedTransaction.attachment} target="_blank" rel="noopener noreferrer">View Current Attachment</a>
                                    </div>
                                )}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Description <span className="text-red-500">*</span>
                                </label>
                                <textarea
                                    className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                                    rows={4}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Enter reason or details..."
                                />
                            </div>
                        </>
                    )}

                    {!(['rejected', 'completed'].includes(newStatus)) && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Description (Optional)
                            </label>
                            <textarea
                                className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary"
                                rows={3}
                                value={description}
                                onChange={(e) => setDescription(e.target.value)}
                            />
                        </div>
                    )}

                    <div className="flex justify-end gap-3 mt-6">
                        <button
                            type="button"
                            className="px-6 py-2 border border-gray-300 rounded-lg text-gray-600 font-semibold hover:bg-gray-50 transition duration-200"
                            onClick={() => setIsModalOpen(false)}
                        >
                            Cancel
                        </button>
                        <Button
                            type="submit"
                            loading={submitting}
                        >
                            Update Status
                        </Button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default WithdrawTransactionsTable;
