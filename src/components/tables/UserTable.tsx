"use client";
import React, { useEffect, useState, useMemo } from "react";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { useRouter } from "next/router";
import {
  fetchUsers,
  updateUserStatus,
  setSearchQuery,
} from "@/store/user/userSlice";
import { useDebounce } from "@/hooks/useDebounce";
import "react-toastify/dist/ReactToastify.css";
import Switcher9 from "../ui/switch";
import DeleteModal from "@/components/ui/Modals/DeleteModal";
import ConfirmationModal from "@/components/ui/Modals/ConfirmationModal";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import DataTable from "react-data-table-component";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { Trash2, X } from "lucide-react";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";
const UserTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const {
    users = [],
    totalCount,
    loading,
    searchQuery,
  } = useAppSelector((state) => state.users);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState(searchQuery || "");
  const debouncedSearch = useDebounce(search, 400);
  const [deleteModalUserId, setDeleteModalUserId] = useState<string | null>(
    null
  );
  const [showModal, setShowModal] = useState(false);
  const [confirmationUser, setConfirmationUser] = useState<{
    id: string;
    name: string;
    newStatus: boolean;
  } | null>(null);
  // Sorting state
  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Update search query in Redux and reset page when search changes
  useEffect(() => {
    setPage(1);
    dispatch(setSearchQuery(debouncedSearch));
  }, [debouncedSearch, dispatch]);

  // Fetch users whenever page, perPage, search, or sort changes
  useEffect(() => {
    dispatch(
      fetchUsers({
        page,
        limit: perPage,
        searchQuery: debouncedSearch,
        sortField,
        sortOrder,
      })
    );
  }, [page, perPage, debouncedSearch, sortField, sortOrder, dispatch]);

  const handleStatusChange = async (id: string, checked: boolean) => {
    try {
      await axiosInstance.post("/admin/user/change-status", {
        id,
        status: checked ? "active" : "inactive",
      });
      toast.success("User status updated successfully");
      dispatch(
        updateUserStatus({
          id: Number(id),
          status: checked ? "active" : "inactive",
        })
      );
    } catch (err) {
      toast.error("Failed to update user status");
    }
  };

  const { renderCell } = useTableSkeleton(loading);

  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "80px", "16px"),
      sortable: false,
      width: "70px",
    },
     {
      name: "User",
      selector: (row: any) => row.name,
      cell: (row: any) =>
        renderCell(
           
            <div className="flex flex-col">
              <span className="font-semibold text-gray-800 truncate">
                {row.name}
              </span>
              <span className="text-gray-500 text-xs truncate">
                {row.email}
              </span>
          </div>,
          "90px",
          "20px"
        ),
        width: "200px",
    },
    // {
    //   name: "Name",
    //   selector: (row: any) => row.name,
    //   sortable: true,
    //   cell: (row: any) =>
    //     renderCell(
    //       <span className="capitalize">{row.name}</span>,
    //       "90px",
    //       "16px"
    //     ),
    // },
    // {
    //   name: "Email",
    //   selector: (row: any) => row.email,
    //   sortable: true,
    //   cell: (row: any) => renderCell(row.email, "90px", "16px"),
    // },
    {
      name: "Cars",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3">
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userBookingTable/user-booked-cars?userId=${row.id}`
                )
              }
              title="User Bookings"
            >
              <i className="fa fa-book"></i>
            </button>
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userListedCarTable/user-listed-cars?userId=${row.id}`
                )
              }
              title="User Listed Cars"
            >
              <i className="fa fa-car"></i>
            </button>
          </div>,
          "70px",
          "16px"
        ),
    },
    {
      name: "Road Carrier",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3">
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userAsAgentByRoadTable/user-as-delivery-agent-by-road?userId=${row.id}`
                )
              }
              title="Deliveries Done by User on Road as Agent"
            >
              <i className="fa fa-user"></i>
          
            </button>
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userDeliveriesByRoadTable/user-deliveries-by-road?userId=${row.id}`
                )
              }
              title="Deliveries Send by User by Road"
            >
              <i className="fa fa-truck"></i>
            </button>
          </div>,
          "70px",
          "16px"
        ),
    },
    {
      name: "Air Carrier",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3">
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userAsAgentsByAirTable/user-as-delivery-agent-by-air?userId=${row.id}`
                )
              }
              title="Deliveries Done by User on Air as Agent"
            >
              <i className="fa fa-user"></i>
            </button>
            <button
              className="text-blue-800"
              onClick={() =>
                router.push(
                  `/userDeliveriesByAirTable/user-deliveries-by-air?userId=${row.id}`
                )
              }
              title="Deliveries Send by User by Air"
            >
              <i className="fa-solid fa-plane"></i>
            </button>
          </div>,
          "70px",
          "16px"
        ),
    },
    {
      name: "Status",
      cell: (row: any) =>
        renderCell(
          <Switcher9
            checked={row.status === "active"}
            onChange={() => {
              setConfirmationUser({
                id: row.id,
                name: row.name,
                newStatus: row.status !== "active",
              });
              setShowModal(true);
            }}
          />,
          "90px",
          "16px"
        ),
    },
    {
      name: "Created at",
      selector: (row: any) => row.createdAt,
      sortable: true,
      width: "140px",
      cell: (row: any) => {
        const dateContent = () => {
          const date = new Date(row.createdAt);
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

        return renderCell(dateContent(), "90px", "36px");
      },
    },
    {
      name: "Action",
      cell: (row: any) =>
        renderCell(
          <div className="flex gap-3">
            <button
              className="text-blue-800"
              onClick={() => router.push(`/user/view/${row.id}`)}
              title="View"
            >
              <i className="fa fa-eye"></i>
            </button>
            <button
              className="text-red-800"
              onClick={() => setDeleteModalUserId(row.id)}
              title="Delete"
            >
              <Trash2 size={14} />
            </button>
          </div>,
          "90px",
          "16px"
        ),
    },
  ];

  // Calculate pagination info based on server-side data
  const totalPages = Math.max(1, Math.ceil(totalCount / perPage));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const from = totalCount === 0 ? 0 : (safePage - 1) * perPage + 1;
  const to = Math.min(safePage * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Top - Header + Search */}
      <div className="p-3 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">Users</p>
        </div>
        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by name or email..."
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
          data={users}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
          className="rounded-md"
          sortServer
          onSort={(column, direction) => {
            let field = "createdAt"; // default fallback
            if (column.name === "Name") field = "name";
            if (column.name === "Email") field = "email";
            if (column.name === "Created at") field = "createdAt";

            setSortField(field);
            setSortOrder(direction);
            setPage(1);
          }}
          noDataComponent={
            <div className="p-4 text-center text-gray-500">No users found</div>
          }
        />
      </div>

      {/* Bottom - Footer Controls + Pagination */}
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
              onChangePage={(newPage: number) => setPage(newPage)}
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

      {/* Delete Modal */}
      <DeleteModal
        isOpen={!!deleteModalUserId}
        onClose={() => setDeleteModalUserId(null)}
        onSuccess={() => {
          setDeleteModalUserId(null);
          const remainingItems = totalCount - 1;
          const lastPage = Math.max(1, Math.ceil(remainingItems / perPage));
          if (page > lastPage) {
            setPage(lastPage);
          } else {
            dispatch(
              fetchUsers({
                page,
                limit: perPage,
                searchQuery: debouncedSearch,
              })
            );
          }
        }}
        id={deleteModalUserId || ""}
        type="user"
      />

      {/* Confirmation Modal */}
      <ConfirmationModal
        open={showModal}
        onClose={() => setShowModal(false)}
        onConfirm={() => {
          if (confirmationUser) {
            handleStatusChange(confirmationUser.id, confirmationUser.newStatus);
            setShowModal(false);
          }
        }}
        title="Confirm Status Change"
        description={`Are you sure you want to change the status of user ${
          confirmationUser?.name
        } to ${confirmationUser?.newStatus ? "active" : "inactive"}?`}
        confirmText="Yes"
        cancelText="No"
      />
    </div>
  );
};

export default UserTable;
