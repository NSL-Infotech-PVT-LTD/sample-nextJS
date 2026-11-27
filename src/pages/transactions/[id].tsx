import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { ArrowLeft, User, CreditCard, FileText, Calendar, DollarSign, CheckCircle, XCircle, Clock } from "lucide-react";
import { format } from "date-fns";

interface WithdrawTransactionDetails {
    id: number;
    amount: number;
    status: 'pending' | 'approved' | 'rejected' | 'completed';
    attachment: string | null;
    description: string | null;
    created_at: string;
    user: {
        id: number;
        name: string;
        email: string;
        profileimage: string;
    };
    bankAccount: {
        id: number;
        account_holder_name: string;
        bank_name: string;
        account_number: string;
        ifsc_code?: string;
        routing_number?: string;
        // Add other potential fields as optional
        [key: string]: any;
    };
}

const WithdrawTransactionDetailsPage: React.FC = () => {
    const router = useRouter();
    const { id } = router.query;
    const [transaction, setTransaction] = useState<WithdrawTransactionDetails | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            console.warn("No token found in localStorage, redirecting to login.");
            router.push('/auth/login');
            return;
        }

        if (id) {
            console.log("Fetching details for ID:", id, "with token:", token ? "Present" : "Missing");
            fetchTransactionDetails(id as string);
        }
    }, [id]);

    const fetchTransactionDetails = async (transactionId: string) => {
        setLoading(true);
        try {
            const response = await axiosInstance.get(`/admin/withdraw-transactions/details/${transactionId}`);
            if (response.data && response.data.data && response.data.data.transaction) {
                setTransaction(response.data.data.transaction);
            } else {
                toast.error("Invalid response format");
            }
        } catch (error: any) {
            console.error("Error fetching transaction details:", error);
            toast.error(error.response?.data?.message || "Failed to fetch transaction details");
            // router.push("/withdrawTransactions"); // Optional redirect on error
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'approved':
                return <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1"><CheckCircle size={14} /> Approved</span>;
            case 'rejected':
                return <span className="bg-red-100 text-red-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1"><XCircle size={14} /> Rejected</span>;
            case 'completed':
                return <span className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1"><CheckCircle size={14} /> Completed</span>;
            default:
                return <span className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-semibold flex items-center gap-1"><Clock size={14} /> Pending</span>;
        }
    };

    if (loading) {
        return (
            <Layout>
                <div className="flex justify-center items-center h-[80vh]">
                    <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
                </div>
            </Layout>
        );
    }

    if (!transaction) {
        return (
            <Layout>
                <div className="p-8 text-center">
                    <h2 className="text-xl font-bold text-gray-700">Transaction not found</h2>
                    <button
                        onClick={() => router.back()}
                        className="mt-4 text-blue-600 hover:underline"
                    >
                        Go Back
                    </button>
                </div>
            </Layout>
        );
    }

    return (
        <Layout>
            <div className="mx-auto my-8 px-4">
                <button
                    onClick={() => router.back()}
                    className="flex items-center text-gray-500 hover:text-gray-800 mb-6 transition-colors"
                >
                    <ArrowLeft size={18} className="mr-2" /> Back to List
                </button>

                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    {/* Header */}
                    <div className="px-6 py-4 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-blue-100 rounded-lg text-blue-600">
                                <DollarSign size={24} />
                            </div>
                            <div>
                                <h1 className="text-xl font-bold text-gray-800">Transaction Details</h1>
                                <p className="text-sm text-gray-500">ID: #{transaction.id}</p>
                            </div>
                        </div>
                        <div>
                            {getStatusBadge(transaction.status)}
                        </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Transaction Info */}
                        <div className="space-y-6">
                            <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                                <FileText size={18} /> Transaction Info
                            </h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="text-sm text-gray-500 block">Amount</label>
                                    <span className="text-2xl font-bold text-gray-900">${transaction.amount.toFixed(2)}</span>
                                </div>
                                <div>
                                    <label className="text-sm text-gray-500 block">Created At</label>
                                    <span className="text-gray-800 font-medium flex items-center gap-2">
                                        <Calendar size={16} className="text-gray-400" />
                                        {format(new Date(transaction.created_at), "PPP p")}
                                    </span>
                                </div>
                                {transaction.description && (
                                    <div>
                                        <label className="text-sm text-gray-500 block">Description / Notes</label>
                                        <p className="text-gray-800 bg-gray-50 p-3 rounded-md mt-1 text-sm border">
                                            {transaction.description}
                                        </p>
                                    </div>
                                )}
                                {transaction.attachment && (
                                    <div>
                                        <label className="text-sm text-gray-500 block">Attachment</label>
                                        <a
                                            href={transaction.attachment}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-2 text-blue-600 hover:underline mt-1"
                                        >
                                            View Attachment
                                        </a>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Column: User & Bank Info */}
                        <div className="space-y-8">
                            {/* User Info */}
                            <div>
                                <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                                    <User size={18} /> User Info
                                </h3>
                                <div className="mt-4 flex items-center gap-4">
                                    {transaction.user.profileimage ? (
                                        <img
                                            src={transaction.user.profileimage}
                                            alt={transaction.user.name}
                                            className="w-16 h-16 rounded-full object-cover border"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold text-xl">
                                            {transaction.user.name.charAt(0)}
                                        </div>
                                    )}
                                    <div>
                                        <p className="font-bold text-gray-900 text-lg">{transaction.user.name}</p>
                                        <p className="text-gray-500 text-sm">{transaction.user.email}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Bank Info */}
                            {transaction.bankAccount && (
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 flex items-center gap-2">
                                        <CreditCard size={18} /> Bank Details
                                    </h3>
                                    <div className="mt-4 space-y-3 bg-gray-50 p-4 rounded-lg border">
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Bank Name</span>
                                            <span className="text-sm font-medium text-gray-900">{transaction.bankAccount.bank_name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Account Holder</span>
                                            <span className="text-sm font-medium text-gray-900">{transaction.bankAccount.account_holder_name}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-sm text-gray-500">Account Number</span>
                                            <span className="text-sm font-medium text-gray-900">{transaction.bankAccount.account_number}</span>
                                        </div>
                                        {transaction.bankAccount.ifsc_code && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">IFSC Code</span>
                                                <span className="text-sm font-medium text-gray-900">{transaction.bankAccount.ifsc_code}</span>
                                            </div>
                                        )}
                                        {transaction.bankAccount.routing_number && (
                                            <div className="flex justify-between">
                                                <span className="text-sm text-gray-500">Routing Number</span>
                                                <span className="text-sm font-medium text-gray-900">{transaction.bankAccount.routing_number}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </Layout>
    );
};

export default WithdrawTransactionDetailsPage;
