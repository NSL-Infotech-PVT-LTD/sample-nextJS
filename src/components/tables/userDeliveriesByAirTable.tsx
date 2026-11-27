// "use client";

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import axiosInstance from "@/utils/axiosInstance";
// import DataTable from "react-data-table-component";
// import { useDebounce } from "@/hooks/useDebounce";
// import { useTableSkeleton } from "../ui/tableLoadingAnimation";
// import { toast } from "react-toastify";
// import CustomPagination from "../ui/customPagination";
// import { format, formatDistanceStrict } from "date-fns";

// interface DeliverySenderByAir {
//   id: number;
//   sender_name: string;
//   sender_phone_no: string;
//   sender_email_id: string;
//   receiver_name: string;
//   receiver_phone_no: string;
//   receiver_email_id: string;
//   package_weight: string;
//   package_instructions: string;
//   offer_fare_amount: string;
//   status: string;
//   booking_status: string;
//   created_at: string;
//   delivery_start_image?: string;
//   delivery_complete_image?: string;
//   assignedAgentFlight?: {
//     departure_from: string;
//     arrival_at: string;
//     departure_date: string;
//     arrival_date: string;
//     user?: {
//       name: string;
//     };
//     multipleFlights?: {
//       airline_name: string;
//       flight_number: string;
//     }[];
//   };
// }

// interface Props {
//   userId?: string;
// }

// const UserDeliveriesByAirTable: React.FC<Props> = ({ userId }) => {
//   const router = useRouter();

//   const [deliveries, setDeliveries] = useState<DeliverySenderByAir[]>([]);
//   const [totalCount, setTotalCount] = useState(0);
//   const [loading, setLoading] = useState(false);

//   const [perPage, setPerPage] = useState(10);
//   const [page, setPage] = useState(1);
//   const [search, setSearch] = useState("");
//   const debouncedSearch = useDebounce(search, 400);

//   const { renderCell } = useTableSkeleton(loading);

//   const fetchDeliveries = async () => {
//     if (!userId) return;
//     try {
//       setLoading(true);
//       const res = await axiosInstance.get(
//         `/admin/delivery-sender-by-air/list-by-user/${userId}`,
//         {
//           params: { page, limit: perPage, search: debouncedSearch },
//         }
//       );
//       if (res.data.status) {
//         setDeliveries(res.data.data.data || []);
//         setTotalCount(res.data.data.pagination?.totalItems || 0);
//       }
//     } catch (err) {
//       toast.error("Failed to fetch deliveries");
//       setDeliveries([]);
//       setTotalCount(0);
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchDeliveries();
//   }, [userId, page, perPage, debouncedSearch]);

//   const deliveryColumns = [
//     {
//       name: "Sr. No",
//       cell: (_: any, rowIndex: number) =>
//         renderCell((page - 1) * perPage + rowIndex + 1, "80px", "16px"),
//       width: "80px",
//     },
//     {
//       name: "Sender",
//       selector: (row: DeliverySenderByAir) => row.sender_name,
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(
//           `${row.sender_name} (${row.sender_phone_no})`,
//           "200px",
//           "16px"
//         ),
//     },
//     {
//       name: "Assigned Flight Agent",
//       selector: (row: DeliverySenderByAir) =>
//         row.assignedAgentFlight?.user?.name || "-",
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(`${row.assignedAgentFlight?.user?.name} `, "200px", "16px"),
//     },
//     {
//       name: "Weight",
//       selector: (row: DeliverySenderByAir) => row.package_weight,
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(row.package_weight || "-", "120px", "16px"),
//     },
//     {
//       name: "Fare",
//       selector: (row: DeliverySenderByAir) => row.offer_fare_amount,
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(`₹${row.offer_fare_amount || "-"}`, "100px", "16px"),
//     },
//     {
//       name: "Status",
//       cell: (row: DeliverySenderByAir) => {
//         const status = row.status?.toLowerCase() || "";
//         const statusColor =
//           status === "pending"
//             ? "text-yellow-600 bg-yellow-100"
//             : status === "accepted"
//             ? "text-green-600 bg-green-100"
//             : status === "cancelled"
//             ? "text-red-600 bg-red-100"
//             : "text-gray-600 bg-gray-200";

//         return renderCell(
//           <span
//             className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
//           >
//             {status.replace("_", " ")}
//           </span>,
//           "130px",
//           "16px"
//         );
//       },
//     },
//     {
//       name: "Flight",
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(
//           row.assignedAgentFlight
//             ? `${row.assignedAgentFlight.departure_from} → ${row.assignedAgentFlight.arrival_at}`
//             : "-",
//           "180px",
//           "16px"
//         ),
//     },
//     {
//       name: "Airline",
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(
//           row.assignedAgentFlight?.multipleFlights?.[0]?.airline_name || "-",
//           "150px",
//           "16px"
//         ),
//     },
//     {
//       name: "Created at",
//       selector: (row: any) => row.created_at,
//       sortable: true,
//       width: "140px", // Fixed width to prevent layout shifts
//       cell: (row: any) => {
//         const dateContent = () => {
//           const date = new Date(row.created_at);
          
//           // Strict distance without "about"
//           const relative = formatDistanceStrict(date, new Date(), { addSuffix: true }); 
//           const formatted = format(date, "dd, MMM, yyyy"); 
    
//           return (
//             <div className="flex flex-col text-xs leading-tight">
//               <span className="font-semibold text-gray-800 truncate">{relative}</span>
//               <span className="text-gray-500 truncate">{formatted}</span>
//             </div>
//           );
//         };
    
//         return renderCell(dateContent(), "90px", "36px"); // Increased height for two lines
//       },
//     },
//     {
//       name: "Action",
//       cell: (row: DeliverySenderByAir) =>
//         renderCell(
//           <button
//             className="text-blue-800"
//             onClick={() => router.push(`/deliverySenderByAir/view/${row.id}`)}
//             title="View"
//           >
//             <i className="fa fa-eye"></i>
//           </button>,
//           "100px",
//           "16px"
//         ),
//     },
//   ];

//   const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
//   const to = Math.min(page * perPage, totalCount);

//   return (
//     <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col mt-2">
//       <div className="p-3 shrink-0 flex flex-col gap-3">
//         <div className="flex items-center justify-between mb-2">
//           <button
//             onClick={() => router.back()}
//             className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
//             title="Go Back"
//           >
//             <i className="fa fa-arrow-left"></i>
//             <p className="text-sm text-gray-800 font-bold text-center flex-1">
//               User's Deliveries (By Air)
//             </p>
//           </button>
//         </div>

//         <div className="relative w-full max-w-xs">
//           <input
//             placeholder="Search by sender or receiver..."
//             value={search}
//             onChange={(e) => setSearch(e.target.value)}
//             className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary pr-8"
//           />
//           {search && (
//             <button
//               type="button"
//               onClick={() => setSearch("")}
//               className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
//             >
//               ✕
//             </button>
//           )}
//         </div>
//       </div>

//       <div className="overflow-y-auto grow px-4">
//         <DataTable
//           columns={deliveryColumns}
//           data={deliveries}
//           pagination={false}
//           highlightOnHover
//           striped
//           responsive
//           noHeader
//           persistTableHead
//           className="rounded-md"
//           noDataComponent="No deliveries found."
//         />
//       </div>

//       <div className="p-2 shrink-0 flex flex-col gap-4">
//         <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
//           <div>
//             Showing {from} to {to} of {totalCount} entries
//           </div>
//           {totalCount > 0 && (
//             <CustomPagination
//               currentPage={page}
//               rowCount={totalCount}
//               rowsPerPage={perPage}
//               onChangePage={setPage}
//             />
//           )}
//           <div className="flex items-center gap-2">
//             <span className="text-sm">Show</span>
//             <select
//               className="border rounded px-2 py-1 text-sm"
//               value={perPage}
//               onChange={(e) => {
//                 setPerPage(Number(e.target.value));
//                 setPage(1);
//               }}
//             >
//               {[10, 20, 30, 40, 50, 100].map((num) => (
//                 <option key={num} value={num}>
//                   {num}
//                 </option>
//               ))}
//             </select>
//             <span className="text-sm">entries</span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// export default UserDeliveriesByAirTable;


"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import DataTable from "react-data-table-component";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { toast } from "react-toastify";
import CustomPagination from "../ui/customPagination";
import { format, formatDistanceStrict } from "date-fns";

interface DeliverySenderByAir {
  id: number;
  sender_name: string;
  sender_phone_no: string;
  sender_email_id: string;
  receiver_name: string;
  receiver_phone_no: string;
  receiver_email_id: string;
  package_weight: string;
  package_instructions: string;
  offer_fare_amount: string;
  status: string;
  booking_status: string;
  created_at: string;
  delivery_start_image?: string;
  delivery_complete_image?: string;
  assignedAgentFlight?: {
    departure_from: string;
    arrival_at: string;
    departure_date: string;
    arrival_date: string;
    user?: {
      name: string;
    };
    multipleFlights?: {
      airline_name: string;
      flight_number: string;
    }[];
  };
}

interface Props {
  userId?: string;
}

const UserDeliveriesByAirTable: React.FC<Props> = ({ userId }) => {
  const router = useRouter();

  const [deliveries, setDeliveries] = useState<DeliverySenderByAir[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false);

  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 400);
    const [sortField, setSortField] = useState<string>("created_at");
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const { renderCell } = useTableSkeleton(loading);

  const fetchDeliveries = async () => {
    if (!userId) return;
    try {
      setLoading(true);
      const res = await axiosInstance.get(
        `/admin/delivery-sender-by-air/list-by-user/${userId}`,
        {
          params: { page, limit: perPage, search: debouncedSearch,  sortField, sortOrder, },
        }
      );
      if (res.data.status) {
        setDeliveries(res.data.data.data || []);
        setTotalCount(res.data.data.pagination?.totalItems || 0);
      }
    } catch (err) {
      toast.error("Failed to fetch deliveries");
      setDeliveries([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDeliveries();
  }, [userId, page, perPage, debouncedSearch, sortField, sortOrder]);

  const deliveryColumns = [
    {
      name: "Sr. No",
      cell: (_: any, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "50px", "16px"),
      width: "70px",
    },
    {
      name: "Sender",
      selector: (row: DeliverySenderByAir) => row.sender_name,
      cell: (row: DeliverySenderByAir) =>
        renderCell(
          `${row.sender_name} (${row.sender_phone_no})`,
          "80px",
          "16px"
        ),
    },
    {
      name: "Assigned Flight Agent",
      selector: (row: DeliverySenderByAir) =>
        row.assignedAgentFlight?.user?.name || "-",
      cell: (row: DeliverySenderByAir) =>
        renderCell(`${row.assignedAgentFlight?.user?.name} `, "80px", "16px"),
    },
    {
      name: "Weight",
      selector: (row: DeliverySenderByAir) => row.package_weight,
      cell: (row: DeliverySenderByAir) =>
        renderCell(row.package_weight || "-", "50px", "16px"),
    },
    {
      name: "Fare",
      selector: (row: DeliverySenderByAir) => row.offer_fare_amount,
      cell: (row: DeliverySenderByAir) =>
        renderCell(`₹${row.offer_fare_amount || "-"}`, "50px", "16px"),
    },
    {
      name: "Status",
      cell: (row: DeliverySenderByAir) => {
        const status = row.status?.toLowerCase() || "";
        const statusColor =
          status === "pending"
            ? "text-yellow-600 bg-yellow-100"
            : status === "accepted"
            ? "text-green-600 bg-green-100"
            : status === "cancelled"
            ? "text-red-600 bg-red-100"
            : "text-gray-600 bg-gray-200";

        return renderCell(
          <span
            className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
          >
            {status.replace("_", " ")}
          </span>,
          "80px",
          "16px"
        );
      },
    },
    {
      name: "Flight",
      cell: (row: DeliverySenderByAir) =>
        renderCell(
          row.assignedAgentFlight
            ? `${row.assignedAgentFlight.departure_from} → ${row.assignedAgentFlight.arrival_at}`
            : "-",
          "70px",
          "16px"
        ),
    },
    {
      name: "Airline",
      cell: (row: DeliverySenderByAir) =>
        renderCell(
          row.assignedAgentFlight?.multipleFlights?.[0]?.airline_name || "-",
          "70px",
          "16px"
        ),
    },
    {
      name: "Created at",
      selector: (row: any) => row.created_at,
      sortable: true,
      cell: (row: any) => {
        const dateContent = () => {
          const date = new Date(row.created_at);
          
          // Strict distance without "about"
          const relative = formatDistanceStrict(date, new Date(), { addSuffix: true }); 
          const formatted = format(date, "dd, MMM, yyyy"); 
    
          return (
            <div className="flex flex-col text-xs leading-tight">
              <span className="font-semibold text-gray-800 truncate">{relative}</span>
              <span className="text-gray-500 truncate">{formatted}</span>
            </div>
          );
        };
    
        return renderCell(dateContent(), "70px", "36px"); // Increased height for two lines
      },
    },
    {
      name: "Action",
      cell: (row: DeliverySenderByAir) =>
        renderCell(
          <button
            className="text-blue-800"
            onClick={() => router.push(`/deliverySenderByAir/view/${row.id}`)}
            title="View"
          >
            <i className="fa fa-eye"></i>
          </button>,
          "70px",
          "16px"
        ),
    },
  ];

  const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
  const to = Math.min(page * perPage, totalCount);

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[75vh] flex flex-col mt-2">
      <div className="p-3 shrink-0 flex flex-col gap-3">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
            title="Go Back"
          >
            <i className="fa fa-arrow-left"></i>
            <p className="text-sm text-gray-800 font-bold text-center flex-1">
              User's Deliveries (By Air)
            </p>
          </button>
        </div>

        <div className="relative w-full max-w-xs">
          <input
            placeholder="Search by sender or receiver..."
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
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="overflow-y-auto grow px-4">
        <DataTable
          columns={deliveryColumns}
          data={deliveries}
          pagination={false}
          highlightOnHover
          striped
          responsive
          noHeader
          persistTableHead
          sortServer
             onSort={(column, direction) => {
            let field = "created_at"; // default fallback
            if (column.name === "Created at") field = "created_at";

            setSortField(field);
            setSortOrder(direction);
            setPage(1);
          }}
          className="rounded-md"
          noDataComponent="No deliveries found."
        />
      </div>

      <div className="p-2 shrink-0 flex flex-col gap-4">
        <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
          <div>
            Showing {from} to {to} of {totalCount} entries
          </div>
          {totalCount > 0 && (
            <CustomPagination
              currentPage={page}
              rowCount={totalCount}
              rowsPerPage={perPage}
              onChangePage={setPage}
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

export default UserDeliveriesByAirTable;
