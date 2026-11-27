import React, { useEffect, useState, useMemo } from "react";
import DataTable, { TableColumn } from "react-data-table-component";
import axiosInstance from "@/utils/axiosInstance";
import { useRouter } from "next/router";
import { useDebounce } from "@/hooks/useDebounce";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";
// Types
interface User {
  id: number;
  name: string;
  email: string;
  profileimage?: string;
}

interface Booking {
  id: number;
  car_id: number;
  User: User;
  pickup_datetime: string;
  drop_datetime: string;
  payment_price: string;
  status: string;
  booking_status: string;
}

interface Props {
  carId: string | number;
}

const formatDateTime = (dateString: string) => {
  if (!dateString) return "-";
  const date = new Date(dateString);

  const day = date.getDate();
  const month = date.toLocaleString("en-US", { month: "short" });
  const year = date.getFullYear();
  const hour = date.getHours() % 12 || 12;
  const minute = date.getMinutes().toString().padStart(2, "0");
  const ampm = date.getHours() >= 12 ? "PM" : "AM";

  return `${day}/${month}/${year} ${hour}:${minute}${ampm}`;
};


const BookingsTable: React.FC<Props> = ({ carId }) => {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalRows, setTotalRows] = useState(0);
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);

  useEffect(() => {
    if (carId) {
      fetchBookings(page, perPage, debouncedSearch);
    }
  }, [carId, page, perPage, debouncedSearch]);

  const fetchBookings = async (page: number, limit: number, search: string) => {
    try {
      setLoading(true);
      const start = (page - 1) * limit;

      const res = await axiosInstance.get(`/admin/car-booking/list/${carId}`, {
        params: {id:carId, search, start, limit },
      });

      const bookingsData = res.data?.data?.carBookings || [];
      const total = res.data?.data?.totalCount || 0;

      setBookings(bookingsData);
      setTotalRows(total);
    } catch (err) {
      console.error("Failed to fetch bookings:", err);
      setBookings([]);
      setTotalRows(0);
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumn<Booking>[] = [
    {
      name: "Sr.No",
      cell: (row, rowIndex) => (page - 1) * perPage + rowIndex + 1,
      width: "70px",
    },
    { name: "User", selector: (row) => row.User?.name || "-" },
    {
      name: "Pickup",
      selector: (row) => formatDateTime(row.pickup_datetime),
    },
    {
      name: "Drop",
      selector: (row) => formatDateTime(row.drop_datetime),
    },

  {
  name: "Booking Status",
  cell: (row: any) => {
    const status = row.booking_status?.toLowerCase();
    const extStatus = row.extension_status?.toLowerCase();

    let displayStatus = "Unknown";
    let statusColor = "text-gray-600 bg-gray-200";

    switch (status) {
      case "upcoming":
        displayStatus = "Upcoming";
        statusColor = "text-yellow-600 bg-yellow-100";
        break;
         case "completed":
            displayStatus = "Completed";
            statusColor = "text-green-600 bg-blue-100";
            break;
      case "outgoing":
        displayStatus = "Outgoing";
        statusColor = "text-green-600 bg-green-100";
        break;
      case "pending_payment":
        displayStatus = "Pending Payment";
        statusColor = "text-orange-600 bg-orange-100";
        break;
      case "cancel":
        displayStatus = "Cancelled";
        statusColor = "text-red-600 bg-red-100";
        break;
      case "pending":
        displayStatus = "Pending";
        statusColor = "text-gray-600 bg-gray-100";
        break;
      case "extension":
        if (extStatus === "accept") {
          displayStatus = "Extension Accepted";
          statusColor = "text-green-600 bg-green-100";
        } else if (extStatus === "reject") {
          displayStatus = "Extension Rejected";
          statusColor = "text-red-600 bg-red-100";
        } else {
          displayStatus = "Extension Pending";
          statusColor = "text-blue-600 bg-blue-100";
        }
        break;
    }

    return (
      <span className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}>
        {displayStatus}
      </span>
    );
  },
  },
   {
  name: "Created at",
  selector: (row: any) => row.createdAt,
  sortable: true,
  width: "140px", // Fixed width to prevent layout shifts
  cell: (row: any) => {
    const date = new Date(row.createdAt);

    // Strict distance without "about"
    const relative = formatDistanceStrict(date, new Date(), { addSuffix: true }); 
    const formatted = format(date, "dd, MMM, yyyy"); 

    return (
      <div className="flex flex-col text-xs leading-tight">
        <span className="font-semibold text-gray-800 truncate">{relative}</span>
        <span className="text-gray-500 truncate">{formatted}</span>
      </div>
    );
  },
},
  


    {
      name: "Action",
      cell: (row) => (
        <button
          className="text-blue-800"
          onClick={() => router.push(`/allBookings/view/${row.id}`)}
          title="View"
        >
          <i className="fa fa-eye"></i>
        </button>
      ),
    },
  ];

  const from = (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalRows);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col">
  {/* Header */}
  <div className="p-3 shrink-0 bg-gray-300">
    <p className="text-sm text-gray-700 font-bold flex justify-center">
      Car Bookings
    </p>
  </div>

  {/* Middle - Scrollable Table */}
  <div className="overflow-y-auto grow px-4">
    <DataTable
      columns={columns}
      data={bookings}
      progressPending={loading}
      pagination={false}
      highlightOnHover
      striped
      responsive
      noHeader
      persistTableHead
      noDataComponent="No bookings found for this car."
      customStyles={{
        table: { style: { minHeight: "200px" } },
        headCells: {
          style: { fontWeight: "600", fontSize: "13px", padding: "8px" },
        },
        cells: { style: { fontSize: "12px", padding: "8px" } },
      }}
    />
  </div>

  {/* Footer Controls + Pagination */}
  <div className="p-2 flex flex-col gap-4">
    <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
      <div>
        Showing {from} to {to} of {totalRows} entries
      </div>
     {totalRows > 0 && (

      <CustomPagination
        currentPage={page}
        rowCount={totalRows}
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
          {[10, 20, 30, 50, 100].map((num) => (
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

export default BookingsTable;
