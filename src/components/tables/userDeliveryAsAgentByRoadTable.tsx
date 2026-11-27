

// "use client";
// import React, { useCallback, useEffect, useState, useMemo } from "react";
// import { useRouter } from "next/router";
// import axiosInstance from "@/utils/axiosInstance";
// import DataTable from "react-data-table-component";
// import { useDebounce } from "@/hooks/useDebounce";
// import { useTableSkeleton } from "../ui/tableLoadingAnimation";
// import { format, formatDistanceStrict } from "date-fns";
// import CustomPagination from "../ui/customPagination";
// import { X } from "lucide-react";

// interface User {
//   id: number;
//   name: string;
//   email: string;
//   phone_no?: string;
// }

// interface VehicleImage {
//   id: number;
//   image: string;
//   public_id: string;
//   status: string;
// }

// interface VehicleDocumentImage {
//   id: number;
//   image: string;
//   public_id: string;
//   status: string;
// }

// // Interface for agent details (from agent-details API)
// interface AgentDetails {
//   id: number;
//   user_id: number;
//   car_type: number;
//   vehicle_name: string;
//   vehicle_number: string;
//   model_year: string;
//   package_weight: string;
//   govt_id_type: string;
//   govt_id_number: string;
//   govt_id_front_image: string;
//   govt_id_back_image: string;
//   is_govt_id_same: string;
//   status: string;
//   current_latitude: string;
//   current_longitude: string;
//   is_on_delivery: string;
//   createdAt: string;
//   updatedAt: string;
//   user: User;
//   vehicleImages: VehicleImage[];
//   vehicleDocumentImages: VehicleDocumentImage[];
// }

// interface Sender {
//   id: number;
//   name: string;
//   email: string;
//   phone_no?: string;
// }

// // Basic delivery agent info (from table API)
// interface BasicDeliveryAgent {
//   id: number;
//   vehicle_name: string;
//   vehicle_number: string;
//   user: User;
// }

// // Interface for table data (from history API)
// interface Delivery {
//   id: number;
//   user_id: number;
//   assigned_agent_id: number;
//   pickup_from_address: string;
//   pickup_from_latitude: string;
//   pickup_from_longitude: string;
//   pickup_phone_no: string;
//   pickup_enter_name: string;
//   deliver_to_address: string;
//   deliver_to_latitude: string;
//   deliver_to_longitude: string;
//   deliver_phone_no: string;
//   deliver_enter_name: string;
//   pickup_email_id: string | null;
//   deliver_email_id: string | null;
//   package_weight: string;
//   package_instructions: string;
//   offer_fare_amount: string;
//   otp: string;
//   setup_intent_created: boolean;
//   setup_intent_status: string;
//   status: string;
//   delivery_start_image: string | null;
//   delivery_complete_image: string | null;
//   created_at: string;
//   updated_at: string;
//   sender: Sender;
//   deliveryAgent: BasicDeliveryAgent;
// }

// interface Summary {
//   totalDeliveries: string;
//   completedDeliveries: string;
//   ongoingDeliveries: string;
// }

// interface Props {
//   userId?: string;
// }

// const UserAsDeliveryAgentByRoadTable: React.FC<Props> = ({ userId }) => {
//   const router = useRouter();

//   // Table data state (changes with search/sort/pagination)
//   const [deliveries, setDeliveries] = useState<Delivery[]>([]);
//   const [totalCount, setTotalCount] = useState(0);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(0);
//   const [summary, setSummary] = useState<Summary | null>(null);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [tableError, setTableError] = useState<string | null>(null);

//   // Agent details state (loaded once, doesn't change)
//   const [agentDetails, setAgentDetails] = useState<AgentDetails | null>(null);
//   const [agentLoading, setAgentLoading] = useState(false);
//   const [agentError, setAgentError] = useState<string | null>(null);

//   // Search/Filter/Pagination state
//   const [perPage, setPerPage] = useState(10);
//   const [page, setPage] = useState(1);
//   const [search, setSearch] = useState("");
//   const debouncedSearch = useDebounce(search, 500);

//   // Sort state
//   const [sortField, setSortField] = useState<string>("created_at");
//   const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

//   // Image preview state
//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   const { renderCell } = useTableSkeleton(tableLoading);

//   // ✅ Agent details fetch - ONLY called once when userId changes
//   const fetchAgentDetails = useCallback(async (userIdParam: string) => {
//     try {
//       setAgentLoading(true);
//       setAgentError(null);
//       console.log('👤 Fetching agent details (once only) for userId:', userIdParam);

//       const res = await axiosInstance.get(`/admin/delivery-agent/agent-details/${userIdParam}`);
      
//       if (res.data.status && res.data.data?.agent) {
//         setAgentDetails(res.data.data.agent);
//         console.log('✅ Agent details loaded successfully');
//       } else {
//         setAgentError("Agent details not found");
//         setAgentDetails(null);
//       }
//     } catch (err: any) {
//       console.error('❌ Failed to fetch agent details:', err);
//       setAgentError("Failed to load agent details");
//       setAgentDetails(null);
//     } finally {
//       setAgentLoading(false);
//     }
//   }, []);

//   // ✅ Delivery history fetch - called when search/sort/pagination changes
//   const fetchDeliveryHistory = useCallback(async (
//     userIdParam: string,
//     pageParam: number,
//     perPageParam: number,
//     searchParam: string,
//     sortFieldParam: string,
//     sortOrderParam: string
//   ) => {
//     try {
//       setTableLoading(true);
//       setTableError(null);
      
//       const start = (pageParam - 1) * perPageParam;
      
//       const params = {
//         start,
//         limit: perPageParam,
//         ...(searchParam.trim() && { search: searchParam.trim() }),
//         sortField: sortFieldParam,
//         sortOrder: sortOrderParam.toUpperCase(),
//       };
      
//       console.log('📊 Fetching delivery history only:', params);
      
//       const res = await axiosInstance.get(
//         `/admin/delivery-agent/history/${userIdParam}`,
//         { params }
//       );
      
//       if (res.data.status) {
//         const { deliveries, totalCount, currentPage, totalPages, summary } = res.data.data;
        
//         setDeliveries(deliveries || []);
//         setTotalCount(totalCount || 0);
//         setCurrentPage(currentPage || 1);
//         setTotalPages(totalPages || 0);
//         setSummary(summary || null);
        
//         if (!deliveries || deliveries.length === 0) {
//           setTableError(searchParam.trim() ? 
//             "No deliveries match your search criteria." : 
//             "No delivery history found."
//           );
//         }
//       } else {
//         setTableError(res.data.message || "No delivery history found.");
//         setDeliveries([]);
//         setTotalCount(0);
//         setSummary(null);
//       }
//     } catch (err: any) {
//       console.error('❌ Fetch deliveries error:', err);
//       setTableError("Failed to fetch delivery history.");
//       setDeliveries([]);
//       setTotalCount(0);
//       setSummary(null);
//     } finally {
//       setTableLoading(false);
//     }
//   }, []);

//   // ✅ Load agent details ONLY when userId changes
//   useEffect(() => {
//     if (userId) {
//       console.log('🚀 Initial load - fetching agent details for userId:', userId);
//       fetchAgentDetails(userId);
//     }
//   }, [userId, fetchAgentDetails]);

//   // ✅ Load delivery history when search/pagination/sort changes
//   useEffect(() => {
//     if (userId) {
//       console.log('🔄 Fetching delivery history due to search/sort/pagination change');
//       fetchDeliveryHistory(userId, page, perPage, debouncedSearch, sortField, sortOrder);
//     }
//   }, [userId, page, perPage, debouncedSearch, sortField, sortOrder, fetchDeliveryHistory]);

//   // ✅ Reset page to 1 when search changes
//   useEffect(() => {
//     if (page !== 1) {
//       console.log('🔍 Search changed, resetting to page 1');
//       setPage(1);
//     }
//   }, [debouncedSearch]);

//   // Page change handler
//   const handlePageChange = useCallback((newPage: number) => {
//     console.log('📄 Page change:', { from: page, to: newPage });
//     if (newPage !== page && newPage >= 1 && newPage <= totalPages) {
//       setPage(newPage);
//     }
//   }, [page, totalPages]);

//   // Per page change handler
//   const handlePerPageChange = useCallback((newPerPage: number) => {
//     console.log('📏 Per page change:', { from: perPage, to: newPerPage });
//     if (newPerPage !== perPage) {
//       setPerPage(newPerPage);
//       if (page !== 1) {
//         setPage(1);
//       }
//     }
//   }, [perPage, page]);

//   // Sort handler
//   const handleSort = useCallback((column: any, direction: "asc" | "desc") => {
//     console.log('🔀 Sort triggered - will only fetch delivery history:', { 
//       columnName: column.name, 
//       direction 
//     });
    
//     let field = "created_at";
    
//     switch (column.name) {
//       case "Created at":
//         field = "created_at";
//         break;
//       case "Status":
//         field = "status";
//         break;
//       case "Pickup Address":
//         field = "pickup_from_address";
//         break;
//       case "Weight":
//         field = "package_weight";
//         break;
//       default:
//         field = "created_at";
//     }
    
//     if (field !== sortField || direction !== sortOrder) {
//       setSortField(field);
//       setSortOrder(direction);
//       if (page !== 1) {
//         setPage(1);
//       }
//     }
//   }, [sortField, sortOrder, page]);

//   // Image preview functions
//   const openImagePreview = useCallback((images: string[], index: number) => {
//     setPreviewImages(images);
//     setCurrentIndex(index);
//     setShowModal(true);
//   }, []);

//   const closeModal = useCallback(() => setShowModal(false), []);
  
//   const nextImage = useCallback(() => {
//     setCurrentIndex((prev) => (prev + 1) % previewImages.length);
//   }, [previewImages.length]);
  
//   const prevImage = useCallback(() => {
//     setCurrentIndex((prev) => (prev - 1 + previewImages.length) % previewImages.length);
//   }, [previewImages.length]);

//   const clearSearch = useCallback(() => {
//     console.log('🗑️ Clearing search - will only fetch delivery history');
//     setSearch("");
//   }, []);

//   // ✅ Memoized delivery columns
//   const deliveryColumns = useMemo(() => [
//     {
//       name: "Sr. No",
//       cell: (_: Delivery, rowIndex: number) =>
//         renderCell((page - 1) * perPage + rowIndex + 1, "70px", "16px"),
//       width: "70px",
//       sortable: false,
//     },
//     {
//       name: "Pickup Address",
//       selector: (row: Delivery) => row.pickup_from_address,
//       cell: (row: Delivery) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="text-sm font-medium">{row.pickup_from_address}</span>
//             <span className="text-xs text-gray-500">
//               Contact: {row.pickup_enter_name} - {row.pickup_phone_no}
//             </span>
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: true,
//     },
//     {
//       name: "Deliver To",
//       selector: (row: Delivery) => row.deliver_to_address,
//       cell: (row: Delivery) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="text-sm font-medium">{row.deliver_to_address}</span>
//             <span className="text-xs text-gray-500">
//               Contact: {row.deliver_enter_name} - {row.deliver_phone_no}
//             </span>
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: false,
//     },
//     {
//       name: "Sender",
//       selector: (row: Delivery) => row.sender?.name,
//       cell: (row: Delivery) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="text-sm font-medium">{row.sender?.name}</span>
//             <span className="text-xs text-gray-500">{row.sender?.email}</span>
//             {row.sender?.phone_no && (
//               <span className="text-xs text-gray-500">{row.sender.phone_no}</span>
//             )}
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: false,
//     },
//     {
//       name: "Weight & Fare",
//       selector: (row: Delivery) => row.package_weight,
//       cell: (row: Delivery) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="text-sm font-semibold">{row.package_weight} lbs</span>
//             <span className="text-xs text-green-600 font-medium">
//               ₹{row.offer_fare_amount}
//             </span>
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: true,
//     },
   
//     {
//       name: "Status",
//       selector: (row: Delivery) => row.status,
//       cell: (row: Delivery) => {
//         const status = row.status?.toLowerCase() || "";
//         const statusColor =
//           status === "completed"
//             ? "text-green-600 bg-green-100"
//             : status === "in_progress"
//             ? "text-blue-600 bg-blue-100"
//             : status === "accepted"
//             ? "text-yellow-600 bg-yellow-100"
//             : status === "cancelled"
//             ? "text-red-600 bg-red-100"
//             : "text-gray-600 bg-gray-200";
//         return renderCell(
//           <span
//             className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
//           >
//             {status.replace('_', ' ')}
//           </span>,
//           "90px",
//           "16px"
//         );
//       },
//       sortable: true,
//     },
//     {
//       name: "Created at",
//       selector: (row: Delivery) => row.created_at,
//       sortable: true,
//       width: "140px",
//       cell: (row: Delivery) => {
//         const dateContent = () => {
//           const date = new Date(row.created_at);
//           const relative = formatDistanceStrict(date, new Date(), { addSuffix: true });
//           const formatted = format(date, "dd, MMM, yyyy");
//           return (
//             <div className="flex flex-col text-xs leading-tight">
//               <span className="font-semibold text-gray-800 truncate">{relative}</span>
//               <span className="text-gray-500 truncate">{formatted}</span>
//             </div>
//           );
//         };
//         return renderCell(dateContent(), "90px", "36px");
//       },
//     },
//     {
//       name: "Actions",
//       width: "80px",
//       cell: (row: Delivery) => (
//         <div className="flex gap-3 items-center">
//           <button
//             className="text-blue-600 hover:text-blue-800"
//             onClick={() => router.push(`/deliverySenders/view/${row.id}`)}
//             title="View Details"
//           >
//             <i className="fa fa-eye"></i>
//           </button>
//         </div>
//       ),
//       sortable: false,
//     },
//   ], [page, perPage, renderCell, router]);

//   // ✅ Memoized calculations
//   const paginationInfo = useMemo(() => {
//     const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
//     const to = Math.min(page * perPage, totalCount);
//     return { from, to };
//   }, [totalCount, page, perPage]);

//   // ✅ Memoized image collections
//   const getVehicleImages = useMemo(() => {
//     return agentDetails?.vehicleImages?.map((img) => img.image) || [];
//   }, [agentDetails]);

//   const getVehicleDocumentImages = useMemo(() => {
//     return agentDetails?.vehicleDocumentImages?.map((img) => img.image) || [];
//   }, [agentDetails]);

//   const getGovernmentIdImages = useMemo(() => {
//     if (!agentDetails) return [];
//     return [agentDetails.govt_id_front_image, agentDetails.govt_id_back_image].filter(Boolean);
//   }, [agentDetails]);

//   const TableRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
//     <tr className="border-b border-gray-200 align-top">
//       <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/4">
//         {label}
//       </td>
//       <td className="py-2 px-4 text-left">{value ?? "-"}</td>
//     </tr>
//   );

//   const ImageTable = ({
//     title,
//     images,
//     openImagePreview,
//   }: {
//     title: string;
//     images: string[];
//     openImagePreview: (images: string[], index: number) => void;
//   }) => (
//     <table className="w-full text-sm text-left mb-6 border border-gray-300">
//       <thead>
//         <tr className="bg-gray-300 text-gray-700 font-medium">
//           <th className="py-2 px-4">{title}</th>
//         </tr>
//       </thead>
//       <tbody>
//         <tr>
//           <td className="py-2 px-4">
//             {images.length > 0 ? (
//               <div className="flex gap-2 flex-wrap items-center justify-start">
//                 {images.map((img, idx) => (
//                   <img
//                     key={idx}
//                     src={img}
//                     alt={`${title} ${idx + 1}`}
//                     className="w-32 h-24 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
//                     onClick={() => openImagePreview(images, idx)}
//                   />
//                 ))}
//               </div>
//             ) : (
//               <span className="text-gray-500">No images available</span>
//             )}
//           </td>
//         </tr>
//       </tbody>
//     </table>
//   );

//   return (
//     <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] min-h-[80vh] flex flex-col mt-2">
//       <div className="p-3 shrink-0 flex flex-col gap-3">
//         <div className="flex items-center justify-between mb-2">
//           <button
//             onClick={() => router.back()}
//             className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
//             title="Go Back"
//           >
//             <i className="fa fa-arrow-left"></i>
//             <p className="text-sm text-gray-800 font-bold text-center flex-1">
//               Agent Delivery History
//             </p>
//           </button>
//         </div>

//         {/* Show loading states separately */}
//         {agentLoading && (
//           <div className="text-center py-4 text-gray-500 text-sm">
//             Loading agent details...
//           </div>
//         )}

//         {agentError && !agentDetails && (
//           <div className="text-center py-4 text-red-500 text-sm">
//             {agentError}
//           </div>
//         )}

//         <div className="space-y-6">
//           {/* Agent details section - only renders when loaded, doesn't reload */}
//           {agentDetails && (
//             <>
//               {/* Personal Info */}
//               <table className="w-full text-sm text-left border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th className="py-2 px-4" colSpan={2}>
//                       Agent Personal Info
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow label="Name" value={agentDetails.user?.name} />
//                   <TableRow label="Email" value={agentDetails.user?.email} />
//                   <TableRow label="Phone Number" value={agentDetails.user?.phone_no || "-"} />
                
//                 </tbody>
//               </table>

//               {/* Vehicle & ID Info */}
//               <table className="w-full text-sm text-left border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th className="py-2 px-4" colSpan={2}>
//                       Delivery Agent Vehicle & ID Info
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow label="Vehicle Name" value={agentDetails.vehicle_name} />
//                   <TableRow label="Vehicle Number" value={agentDetails.vehicle_number} />
//                   <TableRow label="Model Year" value={agentDetails.model_year} />
//                   <TableRow label="Package Weight Capacity" value={`${agentDetails.package_weight} lbs`} />
//                   <TableRow label="Government ID Type" value={agentDetails.govt_id_type} />
//                   <TableRow label="Government ID Number" value={agentDetails.govt_id_number} />
//                   <TableRow
//                     label="Is Government ID Same"
//                     value={agentDetails.is_govt_id_same === "1" ? "Yes" : "No"}
//                   />
//                   <TableRow 
//                     label="Status" 
//                     value={
//                       <span className={`px-2 py-1 rounded text-sm capitalize ${
//                         agentDetails.status === 'active' ? 'bg-green-100 text-green-600' :
//                         agentDetails.status === 'inactive' ? 'bg-red-100 text-red-600' :
//                         agentDetails.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
//                         'bg-gray-100 text-gray-600'
//                       }`}>
//                         {agentDetails.status}
//                       </span>
//                     } 
//                   />
//                   <TableRow label="On Delivery" value={agentDetails.is_on_delivery === "1" ? "Yes" : "No"} />
//                   <TableRow 
//                     label="Current Location" 
//                     value={`${agentDetails.current_latitude}, ${agentDetails.current_longitude}`} 
//                   />
//                 </tbody>
//               </table>

//               {/* Summary Statistics - from table API */}
//               {summary && (
//                 <table className="w-full text-sm text-left border border-gray-300">
//                   <thead>
//                     <tr className="bg-gray-300 text-gray-700">
//                       <th className="py-2 px-4" colSpan={2}>
//                         Delivery Statistics
//                       </th>
//                     </tr>
//                   </thead>
//                   <tbody>
//                     <TableRow label="Total Deliveries" value={summary.totalDeliveries} />
//                     <TableRow label="Completed Deliveries" value={summary.completedDeliveries} />
//                     <TableRow label="Ongoing Deliveries" value={summary.ongoingDeliveries} />
//                   </tbody>
//                 </table>
//               )}
//             </>
//           )}

//           {/* Delivery History Section - this part reloads with search/sort */}
//           <table className="w-full text-sm text-left border border-gray-300 mt-6 mb-2">
//             <thead>
//               <tr className="bg-gray-300 text-gray-700 font-medium">
//                 <th className="py-2 px-4" colSpan={deliveryColumns.length}>
//                   Delivery History ({totalCount} total)
//                   {tableLoading && <span className="ml-2 text-sm">- Loading...</span>}
//                 </th>
//               </tr>
//             </thead>
//           </table>

//           {/* Search - only triggers delivery history API */}
//           <div className="relative w-full max-w-md mt-2 mb-4">
//             <input
//               placeholder="Search by pickup or deliver address, sender name..."
//               value={search}
//               onChange={(e) => setSearch(e.target.value)}
//               className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
//               disabled={tableLoading}
//             />
//             {search && (
//               <button
//                 type="button"
//                 onClick={clearSearch}
//                 className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
//                 title="Clear search"
//                 disabled={tableLoading}
//               >
//                 <X size={16} />
//               </button>
//             )}
//           </div>

//           {/* Table Error */}
//           {tableError && deliveries.length === 0 && (
//             <div className="text-center py-8 text-gray-500">
//               {tableError}
//             </div>
//           )}

//           {/* Delivery Table - only this section updates with search/sort */}
//           {(deliveries.length > 0 || tableLoading) && (
//             <>
//               <div className="overflow-x-auto">
//                 <DataTable
//                   columns={deliveryColumns}
//                   data={deliveries}
//                   pagination={false}
//                   highlightOnHover
//                   striped
//                   responsive
//                   noHeader
//                   persistTableHead
//                   sortServer={true}
//                   onSort={handleSort}
//                   className="rounded-md"
//                   noDataComponent={
//                     <div className="text-center py-8 text-gray-500">
//                       {search.trim() ? 
//                         `No deliveries match "${search.trim()}".` : 
//                         "No deliveries found."}
//                     </div>
//                   }
//                 />
//               </div>

//               {/* Pagination - only triggers delivery history API */}
//               <div className="p-2 shrink-0 flex flex-col gap-4">
//                 <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
//                   <div>
//                     Showing {paginationInfo.from} to {paginationInfo.to} of {totalCount} entries
//                     {search.trim() && (
//                       <span className="ml-2 text-blue-600">
//                         (filtered by "{search.trim()}")
//                       </span>
//                     )}
//                   </div>
//                   {totalCount > 0 && (
//                     <CustomPagination
//                       currentPage={page}
//                       rowCount={totalCount}
//                       rowsPerPage={perPage}
//                       onChangePage={handlePageChange}
//                     />
//                   )}
//                   <div className="flex items-center gap-2">
//                     <span className="text-sm">Show</span>
//                     <select
//                       className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
//                       value={perPage}
//                       onChange={(e) => handlePerPageChange(Number(e.target.value))}
//                       disabled={tableLoading}
//                     >
//                       {[10, 20, 30, 40, 50, 100].map((num) => (
//                         <option key={num} value={num}>
//                           {num}
//                         </option>
//                       ))}
//                     </select>
//                     <span className="text-sm">entries</span>
//                   </div>
//                 </div>
//               </div>
//             </>
//           )}

//           {/* Image sections - don't reload with search/sort */}
//           {agentDetails && (
//             <>
//               <ImageTable
//                 title="Government ID Images"
//                 images={getGovernmentIdImages}
//                 openImagePreview={openImagePreview}
//               />

//               <ImageTable
//                 title="Vehicle Images"
//                 images={getVehicleImages}
//                 openImagePreview={openImagePreview}
//               />

//               <ImageTable
//                 title="Vehicle Document Images"
//                 images={getVehicleDocumentImages}
//                 openImagePreview={openImagePreview}
//               />
//             </>
//           )}
//         </div>

//         {/* Image Preview Modal */}
//         {showModal && (
//           <div
//             className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
//             onClick={closeModal}
//             onKeyDown={(e) => {
//               if (e.key === "ArrowRight") nextImage();
//               if (e.key === "ArrowLeft") prevImage();
//               if (e.key === "Escape") closeModal();
//             }}
//             tabIndex={0}
//           >
//             <div
//               className="relative flex items-center gap-4 px-6"
//               onClick={(e) => e.stopPropagation()}
//             >
//               <button
//                 onClick={prevImage}
//                 className="text-4xl text-white fa fa-chevron-left p-2 hover:text-gray-300"
//                 title="Previous image"
//               />
//               <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
//                 <img
//                   src={previewImages[currentIndex]}
//                   alt="Preview"
//                   className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl rounded"
//                 />
//               </div>
//               <button
//                 onClick={nextImage}
//                 className="text-4xl text-white fa fa-chevron-right p-2 hover:text-gray-300"
//                 title="Next image"
//               />
//               <button
//                 onClick={closeModal}
//                 className="absolute -top-10 right-8 fa fa-xmark bg-red-500 bg-opacity-50 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600"
//                 title="Close"
//               />
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// };

// export default UserAsDeliveryAgentByRoadTable;


"use client";
import React, { useCallback, useEffect, useState, useMemo } from "react";
import { useRouter } from "next/router";
import axiosInstance from "@/utils/axiosInstance";
import DataTable from "react-data-table-component";
import { useDebounce } from "@/hooks/useDebounce";
import { useTableSkeleton } from "../ui/tableLoadingAnimation";
import { format, formatDistanceStrict } from "date-fns";
import CustomPagination from "../ui/customPagination";
import { X } from "lucide-react";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no?: string;
}

interface VehicleImage {
  id: number;
  image: string;
  public_id: string;
  status: string;
}

interface VehicleDocumentImage {
  id: number;
  image: string;
  public_id: string;
  status: string;
}

// Interface for agent details (from agent-details API)
interface AgentDetails {
  id: number;
  user_id: number;
  car_type: number;
  vehicle_name: string;
  vehicle_number: string;
  model_year: string;
  package_weight: string;
  govt_id_type: string;
  govt_id_number: string;
  govt_id_front_image: string;
  govt_id_back_image: string;
  is_govt_id_same: string;
  status: string;
  current_latitude: string;
  current_longitude: string;
  is_on_delivery: string;
  createdAt: string;
  updatedAt: string;
  user: User;
  vehicleImages: VehicleImage[];
  vehicleDocumentImages: VehicleDocumentImage[];
}

interface Sender {
  id: number;
  name: string;
  email: string;
  phone_no?: string;
}

// Basic delivery agent info (from table API)
interface BasicDeliveryAgent {
  id: number;
  vehicle_name: string;
  vehicle_number: string;
  user: User;
}

// Interface for table data (from history API)
interface Delivery {
  id: number;
  user_id: number;
  assigned_agent_id: number;
  pickup_from_address: string;
  pickup_from_latitude: string;
  pickup_from_longitude: string;
  pickup_phone_no: string;
  pickup_enter_name: string;
  deliver_to_address: string;
  deliver_to_latitude: string;
  deliver_to_longitude: string;
  deliver_phone_no: string;
  deliver_enter_name: string;
  pickup_email_id: string | null;
  deliver_email_id: string | null;
  package_weight: string;
  package_instructions: string;
  offer_fare_amount: string;
  otp: string;
  setup_intent_created: boolean;
  setup_intent_status: string;
  status: string;
  delivery_start_image: string | null;
  delivery_complete_image: string | null;
  created_at: string;
  updated_at: string;
  sender: Sender;
  deliveryAgent: BasicDeliveryAgent;
}

interface Summary {
  totalDeliveries: string;
  completedDeliveries: string;
  ongoingDeliveries: string;
}

interface Props {
  userId?: string;
}

const UserAsDeliveryAgentByRoadTable: React.FC<Props> = ({ userId }) => {
  const router = useRouter();

  // Table data state (changes with search/sort/pagination)
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [summary, setSummary] = useState<Summary | null>(null);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  // Agent details state (loaded once, doesn't change)
  const [agentDetails, setAgentDetails] = useState<AgentDetails | null>(null);
  const [agentLoading, setAgentLoading] = useState(false);
  const [agentError, setAgentError] = useState<string | null>(null);

  // Search/Filter/Pagination state
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);

  // Sort state
  const [sortField, setSortField] = useState<string>("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Image preview state
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  const { renderCell } = useTableSkeleton(tableLoading);

  // ✅ Check if both agent details and delivery history are unavailable
  const showNoAgentImage = useMemo(() => {
    const noAgentDetails = !agentLoading && (!agentDetails || agentError);
    const noDeliveryHistory = !tableLoading && (deliveries.length === 0 || tableError) && totalCount === 0;
    return noAgentDetails && noDeliveryHistory && !search.trim();
  }, [agentLoading, agentDetails, agentError, tableLoading, deliveries.length, tableError, totalCount, search]);

  // ✅ Agent details fetch - ONLY called once when userId changes
  const fetchAgentDetails = useCallback(async (userIdParam: string) => {
    try {
      setAgentLoading(true);
      setAgentError(null);

      const res = await axiosInstance.get(`/admin/delivery-agent/agent-details/${userIdParam}`);
      
      if (res.data.status && res.data.data?.agent) {
        setAgentDetails(res.data.data.agent);
      } else {
        setAgentError("Agent details not found");
        setAgentDetails(null);
      }
    } catch (err: any) {
      setAgentError("Failed to load agent details");
      setAgentDetails(null);
    } finally {
      setAgentLoading(false);
    }
  }, []);

  // ✅ Delivery history fetch - called when search/sort/pagination changes
  const fetchDeliveryHistory = useCallback(async (
    userIdParam: string,
    pageParam: number,
    perPageParam: number,
    searchParam: string,
    sortFieldParam: string,
    sortOrderParam: string
  ) => {
    try {
      setTableLoading(true);
      setTableError(null);
      
      const start = (pageParam - 1) * perPageParam;
      
      const params = {
        start,
        limit: perPageParam,
        ...(searchParam.trim() && { search: searchParam.trim() }),
        sortField: sortFieldParam,
        sortOrder: sortOrderParam.toUpperCase(),
      };
      
      
      const res = await axiosInstance.get(
        `/admin/delivery-agent/history/${userIdParam}`,
        { params }
      );
      
      if (res.data.status) {
        const { deliveries, totalCount, currentPage, totalPages, summary } = res.data.data;
        
        setDeliveries(deliveries || []);
        setTotalCount(totalCount || 0);
        setCurrentPage(currentPage || 1);
        setTotalPages(totalPages || 0);
        setSummary(summary || null);
        
        if (!deliveries || deliveries.length === 0) {
          setTableError(searchParam.trim() ? 
            "No deliveries match your search criteria." : 
            "No delivery history found."
          );
        }
      } else {
        setTableError(res.data.message || "No delivery history found.");
        setDeliveries([]);
        setTotalCount(0);
        setSummary(null);
      }
    } catch (err: any) {
      setTableError("Failed to fetch delivery history.");
      setDeliveries([]);
      setTotalCount(0);
      setSummary(null);
    } finally {
      setTableLoading(false);
    }
  }, []);

  // ✅ Load agent details ONLY when userId changes
  useEffect(() => {
    if (userId) {
      fetchAgentDetails(userId);
    }
  }, [userId, fetchAgentDetails]);

  // ✅ Load delivery history when search/pagination/sort changes
  useEffect(() => {
    if (userId) {
      fetchDeliveryHistory(userId, page, perPage, debouncedSearch, sortField, sortOrder);
    }
  }, [userId, page, perPage, debouncedSearch, sortField, sortOrder, fetchDeliveryHistory]);

  // ✅ Reset page to 1 when search changes
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [debouncedSearch]);

  // Page change handler
  const handlePageChange = useCallback((newPage: number) => {
    if (newPage !== page && newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  }, [page, totalPages]);

  // Per page change handler
  const handlePerPageChange = useCallback((newPerPage: number) => {
    if (newPerPage !== perPage) {
      setPerPage(newPerPage);
      if (page !== 1) {
        setPage(1);
      }
    }
  }, [perPage, page]);

  // Sort handler
  const handleSort = useCallback((column: any, direction: "asc" | "desc") => {
   
    
    let field = "created_at";
    
    switch (column.name) {
      case "Created at":
        field = "created_at";
        break;
      case "Status":
        field = "status";
        break;
      case "Pickup Address":
        field = "pickup_from_address";
        break;
      case "Weight":
        field = "package_weight";
        break;
      default:
        field = "created_at";
    }
    
    if (field !== sortField || direction !== sortOrder) {
      setSortField(field);
      setSortOrder(direction);
      if (page !== 1) {
        setPage(1);
      }
    }
  }, [sortField, sortOrder, page]);

  // Image preview functions
  const openImagePreview = useCallback((images: string[], index: number) => {
    setPreviewImages(images);
    setCurrentIndex(index);
    setShowModal(true);
  }, []);

  const closeModal = useCallback(() => setShowModal(false), []);
  
  const nextImage = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % previewImages.length);
  }, [previewImages.length]);
  
  const prevImage = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + previewImages.length) % previewImages.length);
  }, [previewImages.length]);

  const clearSearch = useCallback(() => {
    setSearch("");
  }, []);

  // ✅ Memoized delivery columns
  const deliveryColumns = useMemo(() => [
    {
      name: "Sr. No",
      cell: (_: Delivery, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "70px", "16px"),
      width: "70px",
      sortable: false,
    },
    {
      name: "Pickup Address",
      selector: (row: Delivery) => row.pickup_from_address,
      cell: (row: Delivery) =>
        renderCell(
          <div className="flex flex-col">
            <span className="text-sm font-medium">{row.pickup_from_address}</span>
            <span className="text-xs text-gray-500">
              Contact: {row.pickup_enter_name} - {row.pickup_phone_no}
            </span>
          </div>,
          "90px",
          "16px"
        ),
      sortable: true,
    },
    {
      name: "Deliver To",
      selector: (row: Delivery) => row.deliver_to_address,
      cell: (row: Delivery) =>
        renderCell(
          <div className="flex flex-col">
            <span className="text-sm font-medium">{row.deliver_to_address}</span>
            <span className="text-xs text-gray-500">
              Contact: {row.deliver_enter_name} - {row.deliver_phone_no}
            </span>
          </div>,
          "90px",
          "16px"
        ),
      sortable: false,
    },
    {
      name: "Sender",
      selector: (row: Delivery) => row.sender?.name,
      cell: (row: Delivery) =>
        renderCell(
          <div className="flex flex-col">
            <span className="text-sm font-medium">{row.sender?.name}</span>
            <span className="text-xs text-gray-500">{row.sender?.email}</span>
            {row.sender?.phone_no && (
              <span className="text-xs text-gray-500">{row.sender.phone_no}</span>
            )}
          </div>,
          "90px",
          "16px"
        ),
      sortable: false,
    },
    {
      name: "Weight & Fare",
      selector: (row: Delivery) => row.package_weight,
      cell: (row: Delivery) =>
        renderCell(
          <div className="flex flex-col">
            <span className="text-sm font-semibold">{row.package_weight} lbs</span>
            <span className="text-xs text-green-600 font-medium">
              ₹{row.offer_fare_amount}
            </span>
          </div>,
          "90px",
          "16px"
        ),
      sortable: true,
    },
   
    {
      name: "Status",
      selector: (row: Delivery) => row.status,
      cell: (row: Delivery) => {
        const status = row.status?.toLowerCase() || "";
        const statusColor =
          status === "completed"
            ? "text-green-600 bg-green-100"
            : status === "in_progress"
            ? "text-blue-600 bg-blue-100"
            : status === "accepted"
            ? "text-yellow-600 bg-yellow-100"
            : status === "cancelled"
            ? "text-red-600 bg-red-100"
            : "text-gray-600 bg-gray-200";
        return renderCell(
          <span
            className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
          >
            {status.replace('_', ' ')}
          </span>,
          "90px",
          "16px"
        );
      },
      sortable: true,
    },
    {
      name: "Created at",
      selector: (row: Delivery) => row.created_at,
      sortable: true,
      width: "140px",
      cell: (row: Delivery) => {
        const dateContent = () => {
          const date = new Date(row.created_at);
          const relative = formatDistanceStrict(date, new Date(), { addSuffix: true });
          const formatted = format(date, "dd, MMM, yyyy");
          return (
            <div className="flex flex-col text-xs leading-tight">
              <span className="font-semibold text-gray-800 truncate">{relative}</span>
              <span className="text-gray-500 truncate">{formatted}</span>
            </div>
          );
        };
        return renderCell(dateContent(), "90px", "36px");
      },
    },
    {
      name: "Actions",
      width: "80px",
      cell: (row: Delivery) => (
        <div className="flex gap-3 items-center">
          <button
            className="text-blue-600 hover:text-blue-800"
            onClick={() => router.push(`/deliverySenders/view/${row.id}`)}
            title="View Details"
          >
            <i className="fa fa-eye"></i>
          </button>
        </div>
      ),
      sortable: false,
    },
  ], [page, perPage, renderCell, router]);

  // ✅ Memoized calculations
  const paginationInfo = useMemo(() => {
    const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, totalCount);
    return { from, to };
  }, [totalCount, page, perPage]);

  // ✅ Memoized image collections
  const getVehicleImages = useMemo(() => {
    return agentDetails?.vehicleImages?.map((img) => img.image) || [];
  }, [agentDetails]);

  const getVehicleDocumentImages = useMemo(() => {
    return agentDetails?.vehicleDocumentImages?.map((img) => img.image) || [];
  }, [agentDetails]);

  const getGovernmentIdImages = useMemo(() => {
    if (!agentDetails) return [];
    return [agentDetails.govt_id_front_image, agentDetails.govt_id_back_image].filter(Boolean);
  }, [agentDetails]);

  const TableRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
    <tr className="border-b border-gray-200 align-top">
      <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/4">
        {label}
      </td>
      <td className="py-2 px-4 text-left">{value ?? "-"}</td>
    </tr>
  );

  const ImageTable = ({
    title,
    images,
    openImagePreview,
  }: {
    title: string;
    images: string[];
    openImagePreview: (images: string[], index: number) => void;
  }) => (
    <table className="w-full text-sm text-left mb-6 border border-gray-300">
      <thead>
        <tr className="bg-gray-300 text-gray-700 font-medium">
          <th className="py-2 px-4">{title}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td className="py-2 px-4">
            {images.length > 0 ? (
              <div className="flex gap-2 flex-wrap items-center justify-start">
                {images.map((img, idx) => (
                  <img
                    key={idx}
                    src={img}
                    alt={`${title} ${idx + 1}`}
                    className="w-32 h-24 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
                    onClick={() => openImagePreview(images, idx)}
                  />
                ))}
              </div>
            ) : (
              <span className="text-gray-500">No images available</span>
            )}
          </td>
        </tr>
      </tbody>
    </table>
  );

  // ✅ Show No Agent Image when both data sources are unavailable
  if (showNoAgentImage) {
    return (
      <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] min-h-[80vh] flex flex-col items-center justify-center mt-2">
        <div className="flex items-center justify-between mb-4 w-full px-3 py-3">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
            title="Go Back"
          >
            <i className="fa fa-arrow-left"></i>
            <p className="text-sm text-gray-800 font-bold text-center flex-1">
              Agent Delivery History
            </p>
          </button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center">
          <img 
            src="/images/noAgent.png" 
            alt="No Agent Data Available" 
            className="max-w-md max-h-96 object-contain mb-4"
          />
          <p className="text-lg text-gray-600 font-medium">This User is Not Registered as an Agent Yet</p>
          <p className="text-sm text-gray-500 mt-2 text-center max-w-md">
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] min-h-[80vh] flex flex-col mt-2">
      <div className="p-3 shrink-0 flex flex-col gap-3">
        <div className="flex items-center justify-between mb-2">
          <button
            onClick={() => router.back()}
            className="text-gray-600 hover:text-gray-800 text-lg flex items-center gap-1"
            title="Go Back"
          >
            <i className="fa fa-arrow-left"></i>
            <p className="text-sm text-gray-800 font-bold text-center flex-1">
              Agent Delivery History
            </p>
          </button>
        </div>

        {/* Show loading states separately - but only if not showing noAgent image */}
        {agentLoading && (
          <div className="text-center py-4 text-gray-500 text-sm">
            Loading agent details...
          </div>
        )}

        {/* Only show individual errors if we have some data to work with */}
        {agentError && !agentDetails && (agentLoading || deliveries.length > 0 || !tableError) && (
          <div className="text-center py-4 text-red-500 text-sm">
            {agentError}
          </div>
        )}

        <div className="space-y-6">
          {/* Agent details section - only renders when loaded, doesn't reload */}
          {agentDetails && (
            <>
              {/* Personal Info */}
              <table className="w-full text-sm text-left border border-gray-300">
                <thead>
                  <tr className="bg-gray-300 text-gray-700">
                    <th className="py-2 px-4" colSpan={2}>
                      Agent Personal Info
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <TableRow label="Name" value={agentDetails.user?.name} />
                  <TableRow label="Email" value={agentDetails.user?.email} />
                  <TableRow label="Phone Number" value={agentDetails.user?.phone_no || "-"} />
                </tbody>
              </table>

              {/* Vehicle & ID Info */}
              <table className="w-full text-sm text-left border border-gray-300">
                <thead>
                  <tr className="bg-gray-300 text-gray-700">
                    <th className="py-2 px-4" colSpan={2}>
                      Delivery Agent Vehicle & ID Info
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <TableRow label="Vehicle Name" value={agentDetails.vehicle_name} />
                  <TableRow label="Vehicle Number" value={agentDetails.vehicle_number} />
                  <TableRow label="Model Year" value={agentDetails.model_year} />
                  <TableRow label="Package Weight Capacity" value={`${agentDetails.package_weight} lbs`} />
                  <TableRow label="Government ID Type" value={agentDetails.govt_id_type} />
                  <TableRow label="Government ID Number" value={agentDetails.govt_id_number} />
                  <TableRow
                    label="Is Government ID Same"
                    value={agentDetails.is_govt_id_same === "1" ? "Yes" : "No"}
                  />
                  <TableRow 
                    label="Status" 
                    value={
                      <span className={`px-2 py-1 rounded text-sm capitalize ${
                        agentDetails.status === 'active' ? 'bg-green-100 text-green-600' :
                        agentDetails.status === 'inactive' ? 'bg-red-100 text-red-600' :
                        agentDetails.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {agentDetails.status}
                      </span>
                    } 
                  />
                  <TableRow label="On Delivery" value={agentDetails.is_on_delivery === "1" ? "Yes" : "No"} />
                  <TableRow 
                    label="Current Location" 
                    value={`${agentDetails.current_latitude}, ${agentDetails.current_longitude}`} 
                  />
                </tbody>
              </table>

              {/* Summary Statistics - from table API */}
              {summary && (
                <table className="w-full text-sm text-left border border-gray-300">
                  <thead>
                    <tr className="bg-gray-300 text-gray-700">
                      <th className="py-2 px-4" colSpan={2}>
                        Delivery Statistics
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <TableRow label="Total Deliveries" value={summary.totalDeliveries} />
                    <TableRow label="Completed Deliveries" value={summary.completedDeliveries} />
                    <TableRow label="Ongoing Deliveries" value={summary.ongoingDeliveries} />
                  </tbody>
                </table>
              )}
            </>
          )}

          {/* Delivery History Section - this part reloads with search/sort */}
          <table className="w-full text-sm text-left border border-gray-300 mt-6 mb-2">
            <thead>
              <tr className="bg-gray-300 text-gray-700 font-medium">
                <th className="py-2 px-4" colSpan={deliveryColumns.length}>
                  Delivery History ({totalCount} total)
                  {tableLoading && <span className="ml-2 text-sm">- Loading...</span>}
                </th>
              </tr>
            </thead>
          </table>

          {/* Search - only triggers delivery history API */}
          <div className="relative w-full max-w-md mt-2 mb-4">
            <input
              placeholder="Search by pickup or deliver address, sender name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500 pr-8"
              disabled={tableLoading}
            />
            {search && (
              <button
                type="button"
                onClick={clearSearch}
                className="absolute inset-y-0 right-2 flex items-center text-gray-400 hover:text-gray-600 focus:outline-none"
                title="Clear search"
                disabled={tableLoading}
              >
                <X size={16} />
              </button>
            )}
          </div>

          {/* Table Error - only show if we have agent details or are actively searching */}
          {tableError && deliveries.length === 0 && (agentDetails || search.trim()) && (
            <div className="text-center py-8 text-gray-500">
              {tableError}
            </div>
          )}

          {/* Delivery Table - only this section updates with search/sort */}
          {(deliveries.length > 0 || tableLoading) && (
            <>
              <div className="overflow-x-auto">
                <DataTable
                  columns={deliveryColumns}
                  data={deliveries}
                  pagination={false}
                  highlightOnHover
                  striped
                  responsive
                  noHeader
                  persistTableHead
                  sortServer={true}
                  onSort={handleSort}
                  className="rounded-md"
                  noDataComponent={
                    <div className="text-center py-8 text-gray-500">
                      {search.trim() ? 
                        `No deliveries match "${search.trim()}".` : 
                        "No deliveries found."}
                    </div>
                  }
                />
              </div>

              {/* Pagination - only triggers delivery history API */}
              <div className="p-2 shrink-0 flex flex-col gap-4">
                <div className="flex flex-wrap justify-between items-center text-sm text-gray-600 gap-2">
                  <div>
                    Showing {paginationInfo.from} to {paginationInfo.to} of {totalCount} entries
                    {search.trim() && (
                      <span className="ml-2 text-blue-600">
                        (filtered by "{search.trim()}")
                      </span>
                    )}
                  </div>
                  {totalCount > 0 && (
                    <CustomPagination
                      currentPage={page}
                      rowCount={totalCount}
                      rowsPerPage={perPage}
                      onChangePage={handlePageChange}
                    />
                  )}
                  <div className="flex items-center gap-2">
                    <span className="text-sm">Show</span>
                    <select
                      className="border rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      value={perPage}
                      onChange={(e) => handlePerPageChange(Number(e.target.value))}
                      disabled={tableLoading}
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
            </>
          )}

          {/* Image sections - don't reload with search/sort */}
          {agentDetails && (
            <>
              <ImageTable
                title="Government ID Images"
                images={getGovernmentIdImages}
                openImagePreview={openImagePreview}
              />

              <ImageTable
                title="Vehicle Images"
                images={getVehicleImages}
                openImagePreview={openImagePreview}
              />

              <ImageTable
                title="Vehicle Document Images"
                images={getVehicleDocumentImages}
                openImagePreview={openImagePreview}
              />
            </>
          )}
        </div>

        {/* Image Preview Modal */}
        {showModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
            onClick={closeModal}
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") nextImage();
              if (e.key === "ArrowLeft") prevImage();
              if (e.key === "Escape") closeModal();
            }}
            tabIndex={0}
          >
            <div
              className="relative flex items-center gap-4 px-6"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                onClick={prevImage}
                className="text-4xl text-white fa fa-chevron-left p-2 hover:text-gray-300"
                title="Previous image"
              />
              <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
                <img
                  src={previewImages[currentIndex]}
                  alt="Preview"
                  className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl rounded"
                />
              </div>
              <button
                onClick={nextImage}
                className="text-4xl text-white fa fa-chevron-right p-2 hover:text-gray-300"
                title="Next image"
              />
              <button
                onClick={closeModal}
                className="absolute -top-10 right-8 fa fa-xmark bg-red-500 bg-opacity-50 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600"
                title="Close"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UserAsDeliveryAgentByRoadTable;
