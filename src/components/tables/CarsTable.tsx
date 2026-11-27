import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { useAppDispatch, useAppSelector } from "@/store/store";
import { useDebounce } from "@/hooks/useDebounce";
import { toast } from "react-toastify";
import Button from "@/components/ui/Button";
import Switcher9 from "../ui/switch";
import DeleteCarTypeModal from "@/components/carModal/DeleteCarModal";
import ConfirmationModal from "@/components/ui/Modals/ConfirmationModal";
import DataTable from "react-data-table-component";
import EditCarModal from "../carModal/EditCarModal";
import { format, formatDistanceStrict } from "date-fns";

import {
  fetchCars,
  updateCarStatus,
  setCarSearchQuery,
  updateDeliveryStatus,
  updateRentalStatus,
} from "@/store/cars/carsSlice";
import axiosInstance from "@/utils/axiosInstance";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { Edit, Trash2, X } from "lucide-react";
import CustomPagination from "../ui/customPagination";

const CarsTable: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();

  const cars = useAppSelector((state) => state.cars.cars);
  const totalCount = useAppSelector((state) => state.cars.totalCount);
  const loading = useAppSelector((state) => state.cars.loading);
  const currentChunkIndex = useAppSelector(
    (state) => state.cars.currentChunkIndex
  );
  const searchQuery = useAppSelector((state) => state.cars.searchQuery);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);

  // Calculate chunk index based on current page and perPage
  const chunkIndex = Math.floor(((page - 1) * perPage) / perPage);
  const chunkSize = perPage;

  const [search, setSearch] = useState(searchQuery);
  const debouncedSearch = useDebounce(search, 400);

  const [deleteModalCarId, setDeleteModalCarId] = useState<string | null>(null);
  
  // FIXED: Enhanced confirmation state with loading and proper data preservation
  const [confirmationCar, setConfirmationCar] = useState<{
    id: string;
    name: string;
    newStatus: boolean;
    isLoading: boolean;
  } | null>(null);
  const [showModal, setShowModal] = useState(false);

  const [previewImage, setPreviewImage] = useState<string | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedCar, setSelectedCar] = useState<any | null>(null);

  // FIXED: Enhanced delivery modal states with loading
  const [deliveryModal, setDeliveryModal] = useState<{
    id: string;
    packageWeight: string | null;
  } | null>(null);
  const [deliveryConfirm, setDeliveryConfirm] = useState<{ 
    id: string; 
    isLoading: boolean;
  } | null>(null);

  // FIXED: Enhanced rental modal states with loading
  const [rentalModal, setRentalModal] = useState<{ 
    id: string; 
    isLoading: boolean;
  } | null>(null);
  const [rentalConfirm, setRentalConfirm] = useState<{ 
    id: string; 
    isLoading: boolean;
  } | null>(null);

  const [sortField, setSortField] = useState<string>("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Initial fetch on component mount
  useEffect(() => {
    dispatch(
      fetchCars({
        chunkIndex: 0,
        chunkSize: perPage,
        searchQuery: "",
        sortField,
        sortOrder,
      })
    );
  }, [sortField, sortOrder]); // Only run on mount

  // Handle router refresh
  useEffect(() => {
    if (router.query.refresh === "true") {
      setPage(1);
      setSearch("");
      dispatch(
        fetchCars({ chunkIndex: 0, chunkSize: perPage, searchQuery: "" })
      );
    }
  }, [router.query.refresh, dispatch, perPage]);

  // Handle search changes
  useEffect(() => {
    if (debouncedSearch !== searchQuery) {
      setPage(1); // Reset to first page
      dispatch(setCarSearchQuery(debouncedSearch));
      dispatch(
        fetchCars({
          chunkIndex: 0,
          chunkSize: perPage,
          searchQuery: debouncedSearch,
        })
      );
    }
  }, [debouncedSearch, dispatch, perPage, searchQuery]);

  // Handle page changes
  useEffect(() => {
    const newChunkIndex = page - 1; // page 1 → chunk 0, page 2 → chunk 1 ...
    dispatch(
      fetchCars({
        chunkIndex: newChunkIndex,
        chunkSize: perPage,
        searchQuery: debouncedSearch,
      })
    );
  }, [page, perPage, dispatch, debouncedSearch]);

  // Handle perPage changes
  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setPage(1);
    dispatch(
      fetchCars({
        chunkIndex: 0,
        chunkSize: newPerPage,
        searchQuery: debouncedSearch,
      })
    );
  };

  // FIXED: Enhanced status change with proper state preservation
  const handleStatusChange = async (id: string, checked: boolean) => {
    if (!confirmationCar) return;

    // Store the current confirmation data before updating state
    const confirmationData = { ...confirmationCar };
    
    // Update loading state without clearing the confirmation
    setConfirmationCar(prev => prev ? { ...prev, isLoading: true } : null);

    try {
      await axiosInstance.put(`/admin/car-type/status/${id}`, {
        status: checked ? "active" : "inactive",
      });
      toast.success("Car type status updated successfully");
      dispatch(
        updateCarStatus({
          id: Number(id),
          status: checked ? "active" : "inactive",
        })
      );
      
      // Clear confirmation state on success
      setConfirmationCar(null);
      setShowModal(false);
    } catch (err) {
      toast.error("Failed to update car type status");
      // Reset loading state on error
      setConfirmationCar(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // Handle Delivery toggle ON/OFF
  const handleDeliveryToggle = (row: any, checked: boolean) => {
    if (checked) {
      setDeliveryModal({
        id: row.id.toString(),
        packageWeight: row.package_weight || "",
      });
    } else {
      setDeliveryConfirm({ 
        id: row.id.toString(),
        isLoading: false
      });
    }
  };

  const saveDeliveryStatus = async (car_type_id: string, weight: string) => {
    const numericWeight = parseFloat(weight);

    if (isNaN(numericWeight) || numericWeight <= 0) {
      toast.error("Package weight must be greater than 0");
      return;
    }

    try {
      await axiosInstance.post("/admin/car-type/delivery-status", {
        car_type_id,
        is_for_delivery: "1",
        package_weight: numericWeight,
      });
      toast.success("Delivery status updated successfully");
      setDeliveryModal(null);

      // Update local state
      dispatch(
        updateDeliveryStatus({
          id: Number(car_type_id),
          is_for_delivery: "1",
          package_weight: weight,
        })
      );

      // If status is inactive, turn it on
      const row = cars.find((c) => c.id.toString() === car_type_id);
      if (row && row.status === "inactive") {
        await handleMainStatusChange(car_type_id, true);
      }
    } catch (err) {
      toast.error("Failed to update delivery status");
    }
  };

  // FIXED: Enhanced disable delivery with proper state preservation
  const disableDeliveryStatus = async () => {
    if (!deliveryConfirm) return;

    // Store the current confirmation data before updating state
    const confirmationData = { ...deliveryConfirm };
    
    // Update loading state without clearing the confirmation
    setDeliveryConfirm(prev => prev ? { ...prev, isLoading: true } : null);

    try {
      await axiosInstance.post("/admin/car-type/delivery-status", {
        car_type_id: confirmationData.id,
        is_for_delivery: "0",
      });
      toast.success("Delivery disabled");
      setDeliveryConfirm(null);

      // Update local state
      dispatch(
        updateDeliveryStatus({
          id: Number(confirmationData.id),
          is_for_delivery: "0",
        })
      );
    } catch (err) {
      toast.error("Failed to disable delivery");
      // Reset loading state on error
      setDeliveryConfirm(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // Handle Rental toggle ON/OFF
  const handleRentalToggle = (row: any, checked: boolean) => {
    if (checked) {
      setRentalModal({ 
        id: row.id.toString(),
        isLoading: false
      });
    } else {
      setRentalConfirm({ 
        id: row.id.toString(),
        isLoading: false
      });
    }
  };

  // FIXED: Enhanced enable rental with proper state preservation
  const enableRentalStatus = async () => {
    if (!rentalModal) return;

    // Store the current confirmation data before updating state
    const confirmationData = { ...rentalModal };
    
    // Update loading state without clearing the confirmation
    setRentalModal(prev => prev ? { ...prev, isLoading: true } : null);

    try {
      await axiosInstance.post("/admin/car-type/rental-status", {
        car_type_id: confirmationData.id,
        is_for_rental: "1",
      });
      toast.success("Rental status enabled successfully");
      setRentalModal(null);

      // Update local state
      dispatch(
        updateRentalStatus({
          id: Number(confirmationData.id),
          is_for_rental: "1",
        })
      );

      // If status is inactive, turn it on
      const row = cars.find((c) => c.id.toString() === confirmationData.id);
      if (row && row.status === "inactive") {
        await handleMainStatusChange(confirmationData.id, true);
      }
    } catch (err) {
      toast.error("Failed to enable rental status");
      // Reset loading state on error
      setRentalModal(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // FIXED: Enhanced disable rental with proper state preservation
  const disableRentalStatus = async () => {
    if (!rentalConfirm) return;

    // Store the current confirmation data before updating state
    const confirmationData = { ...rentalConfirm };
    
    // Update loading state without clearing the confirmation
    setRentalConfirm(prev => prev ? { ...prev, isLoading: true } : null);

    try {
      const row = cars.find((c) => c.id.toString() === confirmationData.id);
      
      await axiosInstance.post("/admin/car-type/rental-status", {
        car_type_id: confirmationData.id,
        is_for_rental: "0",
      });

      // Update local state
      dispatch(
        updateRentalStatus({
          id: Number(confirmationData.id),
          is_for_rental: "0",
        })
      );

      // If both rental & delivery are OFF → set main status inactive
      if (row && row.is_for_delivery === "0") {
        await handleMainStatusChange(confirmationData.id, false);
      }

      toast.success("Rental disabled");
      setRentalConfirm(null);
    } catch (err) {
      toast.error("Failed to disable rental status");
      // Reset loading state on error
      setRentalConfirm(prev => prev ? { ...prev, isLoading: false } : null);
    }
  };

  // FIXED: Separate function for main status changes to avoid conflicts
  const handleMainStatusChange = async (id: string, checked: boolean) => {
    try {
      await axiosInstance.put(`/admin/car-type/status/${id}`, {
        status: checked ? "active" : "inactive",
      });
      dispatch(
        updateCarStatus({
          id: Number(id),
          status: checked ? "active" : "inactive",
        })
      );
    } catch (err) {
      console.error("Failed to update main status:", err);
    }
  };

  const handleEditClick = (car: any) => {
    setSelectedCar(car);
    setEditModalOpen(true);
  };

  const handleModalClose = () => {
    setEditModalOpen(false);
  };

  const handleModalUpdate = () => {
    setSelectedCar(null);
    // Refresh current page data
    dispatch(
      fetchCars({
        chunkIndex,
        chunkSize: perPage,
        searchQuery: debouncedSearch,
      })
    );
  };

  const { renderCell } = useTableSkeleton(loading);

  const columns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "60px", "16px"),
      sortable: false,
    },
    {
      name: "Vehicle Type",
      selector: (row: any) => row.type,
      cell: (row: any) =>
        renderCell(
          <span className="capitalize">{row.type}</span>,
          "90px",
          "16px"
        ),
    },
    {
      name: "Image",
      cell: (row: any) =>
        renderCell(
          <img
            src={row.image}
            alt="car"
            className="w-16 h-12 object-cover rounded cursor-pointer transition-transform duration-200 hover:scale-105"
            onClick={() => setPreviewImage(row.image)}
          />,
          "80px",
          "48px"
        ),
    },
    {
      name: "Status",
      cell: (row: any) =>
        renderCell(
          <Switcher9
            checked={row.status === "active"}
            onChange={() => {
              setConfirmationCar({
                id: row.id.toString(),
                name: row.type,
                newStatus: row.status !== "active",
                isLoading: false,
              });
              setShowModal(true);
            }}
          />,
          "90px",
          "16px"
        ),
    },
    {
      name: "For Delivery",
      cell: (row: any) =>
        renderCell(
          <Switcher9
            checked={
              row.status === "active" ? row.is_for_delivery === "1" : false
            }
            aria-disabled={row.status !== "active"}
            onChange={(checked) => handleDeliveryToggle(row, checked)}
          />,
          "90px",
          "16px"
        ),
    },
    {
      name: "For Rental",
      cell: (row: any) =>
        renderCell(
          <Switcher9
            checked={
              row.status === "active" ? row.is_for_rental === "1" : false
            }
            aria-disabled={row.status !== "active"}
            onChange={(checked) => handleRentalToggle(row, checked)}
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
              className="text-green-800"
              onClick={() => handleEditClick(row)}
              title="Edit"
            >
              <Edit size={14} />
            </button>
            <button
              className="text-red-800"
              onClick={() => setDeleteModalCarId(row.id.toString())}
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

  // Calculate pagination info
  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
      {/* Header */}
      <div className="p-2 shrink-0">
        <div className="flex justify-between items-center mb-4">
          <p className="text-sm text-gray-800 font-bold">Vehicle Types</p>
          <Button
            onClick={() => router.push("/cars/add")}
            className="bg-secondary text-white text-sm px-3 py-1.5 rounded hover:bg-blue-700"
          >
            + Add Vehicle-Type
          </Button>
        </div>
        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by Vehicle type..."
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

      {/* Table */}
      <div className="overflow-y-auto grow px-4">
        <DataTable
          columns={columns}
          data={cars} // Use cars directly from Redux store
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
        />
      </div>

      {/* Footer */}
      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          {/* Showing count */}
          <div>
            {totalCount === 0 ? (
              "Showing 0 to 0 of 0 entries"
            ) : (
              <>
                Showing {(page - 1) * perPage + 1} to{" "}
                {Math.min(page * perPage, totalCount)} of {totalCount} entries
              </>
            )}
          </div>

          {/* Pagination only if data exceeds perPage */}
          {totalCount > perPage && (
            <CustomPagination
              currentPage={page}
              rowCount={totalCount}
              rowsPerPage={perPage}
              onChangePage={(newPage) => setPage(newPage)}
            />
          )}

          {/* Rows per page selector */}
          <div className="flex items-center gap-2">
            <span className="text-sm">Show</span>
            <select
              className="border rounded px-2 py-1 text-sm"
              value={perPage}
              onChange={(e) => handlePerPageChange(Number(e.target.value))}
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

      <DeleteCarTypeModal
        isOpen={!!deleteModalCarId}
        onClose={() => setDeleteModalCarId(null)}
        onSuccess={() => {
          setDeleteModalCarId(null);

          // Calculate if we need to go back a page
          const newTotal = totalCount - 1;
          const maxPage = Math.ceil(newTotal / perPage);

          if (page > maxPage && maxPage > 0) {
            setPage(maxPage);
          } else {
            // Refresh current page
            dispatch(
              fetchCars({
                chunkIndex,
                chunkSize: perPage,
                searchQuery: debouncedSearch,
              })
            );
          }
        }}
        id={deleteModalCarId || ""}
      />

      {/* FIXED: Main Status Confirmation Modal with proper state handling */}
      <ConfirmationModal
        open={showModal}
        onClose={() => {
          setConfirmationCar(null);
          setShowModal(false);
        }}
        onConfirm={() => {
          if (confirmationCar) {
            handleStatusChange(confirmationCar.id, confirmationCar.newStatus);
          }
        }}
        title="Confirm Status Change"
        description={`Are you sure you want to change the status of Vehicle ${
          confirmationCar?.name || 'this vehicle'
        } to ${confirmationCar?.newStatus ? "active" : "inactive"}?`}
        confirmText={confirmationCar?.isLoading ? "Updating..." : "Yes"}
        cancelText="No"
      />

      {/* Delivery Modal for setting weight */}
      {deliveryModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[999]">
          <div className="bg-white p-5 rounded shadow-md w-96">
            <h2 className="text-lg font-semibold mb-3">Set Package Weight</h2>
            <input
              type="text"
              value={deliveryModal.packageWeight || ""}
              onChange={(e) => {
                const value = e.target.value;
                if (/^\d*$/.test(value)) {
                  if (value === "" || Number(value) >= 1) {
                    setDeliveryModal({
                      ...deliveryModal,
                      packageWeight: value,
                    });
                  }
                }
              }}
              placeholder="Enter weight in lb"
              className="border px-3 py-2 rounded w-full mb-4"
            />
            <div className="flex justify-end gap-3">
              <Button
                onClick={() => setDeliveryModal(null)}
                className="bg-gray-300"
              >
                Cancel
              </Button>
              <Button
                onClick={() =>
                  saveDeliveryStatus(
                    deliveryModal.id,
                    deliveryModal.packageWeight || ""
                  )
                }
                className="bg-blue-500 text-white"
              >
                Save
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* FIXED: Delivery OFF confirmation with proper state handling */}
      <ConfirmationModal
        open={!!deliveryConfirm}
        onClose={() => setDeliveryConfirm(null)}
        onConfirm={disableDeliveryStatus}
        title="Disable Delivery"
        description="Are you sure you want to disable delivery for this Vehicle type?"
        confirmText={deliveryConfirm?.isLoading ? "Disabling..." : "Yes"}
        cancelText="No"
      />

      {/* FIXED: Rental ON confirmation with proper state handling */}
      <ConfirmationModal
        open={!!rentalModal}
        onClose={() => setRentalModal(null)}
        onConfirm={enableRentalStatus}
        title="Enable Rental"
        description="Are you sure you want to enable rental for this Vehicle type?"
        confirmText={rentalModal?.isLoading ? "Enabling..." : "Yes"}
        cancelText="No"
      />

      {/* FIXED: Rental OFF confirmation with proper state handling */}
      <ConfirmationModal
        open={!!rentalConfirm}
        onClose={() => setRentalConfirm(null)}
        onConfirm={disableRentalStatus}
        title="Disable Rental"
        description="Are you sure you want to disable rental for this Vehicle type?"
        confirmText={rentalConfirm?.isLoading ? "Disabling..." : "Yes"}
        cancelText="No"
      />

      {previewImage && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
          onClick={() => setPreviewImage(null)}
        >
          <img
            src={previewImage}
            alt="Preview"
            className="rounded shadow-lg object-contain max-h-[90vh] w-auto cursor-pointer"
          />
        </div>
      )}

      <EditCarModal
        car={selectedCar}
        isOpen={editModalOpen}
        onClose={handleModalClose}
        onUpdate={handleModalUpdate}
      />
    </div>
  );
};

export default CarsTable;