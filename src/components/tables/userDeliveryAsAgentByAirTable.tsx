// "use client";
// import React, { useEffect, useState, useCallback, useMemo } from "react";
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
//   phone_no: string | null;
// }

// interface FlightTicket {
//   id: number;
//   image: string;
//   public_id: string;
//   status: string;
// }

// interface MultipleFlight {
//   id: number;
//   delivery_agent_by_air_id: number;
//   departure_from: string;
//   departure_date: string;
//   departure_time: string;
//   arrival_at: string;
//   arrival_date: string;
//   arrival_time: string;
//   airline_name: string;
//   flight_number: string;
//   booking_reference: string;
//   status: string;
//   departure_from_latitude: string | null;
//   departure_from_longitude: string | null;
//   arrival_at_latitude: string | null;
//   arrival_at_longitude: string | null;
//   created_at: string;
//   updated_at: string;
// }

// interface DeliveryAgentFlight {
//   id: number;
//   user_id: number;
//   departure_from: string;
//   departure_date: string;
//   departure_time: string;
//   arrival_at: string;
//   arrival_date: string;
//   arrival_time: string;
//   passport_number: string | null;
//   passport_image_front: string | null;
//   passport_image_back: string | null;
//   status: string;
//   departure_from_latitude: string | null;
//   departure_from_longitude: string | null;
//   arrival_at_latitude: string | null;
//   arrival_at_longitude: string | null;
//   created_at: string;
//   updated_at: string;
//   multipleFlights: MultipleFlight[];
//   flightTickets: FlightTicket[];
// }

// interface DeliveryAgentDetails {
//   id: number;
//   user_id: number;
//   departure_from: string;
//   departure_date: string;
//   departure_time: string;
//   arrival_at: string;
//   arrival_date: string;
//   arrival_time: string;
//   passport_number: string | null;
//   passport_image_front: string | null;
//   passport_image_back: string | null;
//   status: string;
//   departure_from_latitude: string | null;
//   departure_from_longitude: string | null;
//   arrival_at_latitude: string | null;
//   arrival_at_longitude: string | null;
//   created_at: string;
//   updated_at: string;
//   user: User;
// }

// interface Props {
//   userId?: string;
// }

// const UserAsDeliveryAgentByAirTable: React.FC<Props> = ({ userId }) => {
//   const router = useRouter();

//   // Table data state (changes with search/sort/pagination)
//   const [flights, setFlights] = useState<DeliveryAgentFlight[]>([]);
//   const [totalCount, setTotalCount] = useState(0);
//   const [currentPage, setCurrentPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(0);
//   const [tableLoading, setTableLoading] = useState(false);
//   const [tableError, setTableError] = useState<string | null>(null);

//   // Agent details state (loaded once, doesn't change)
//   const [agentDetails, setAgentDetails] = useState<DeliveryAgentDetails | null>(null);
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

//       const res = await axiosInstance.get(`/admin/delivery-agent-by-air/agent-details/${userIdParam}`);
      
//       if (res.data.status && res.data.data) {
//         setAgentDetails(res.data.data);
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
//   }, []); // No dependencies - pure function

//   // ✅ Flight history fetch - called when search/sort/pagination changes
//   const fetchFlightHistory = useCallback(async (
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
      
//       console.log('📊 Fetching flight history only:', params);
      
//       const res = await axiosInstance.get(
//         `/admin/delivery-agent-by-air/history/${userIdParam}`,
//         { params }
//       );
      
//       if (res.data.status) {
//         const { flights, totalCount, currentPage, totalPages } = res.data.data;
        
//         setFlights(flights || []);
//         setTotalCount(totalCount || 0);
//         setCurrentPage(currentPage || 1);
//         setTotalPages(totalPages || 0);
        
//         if (!flights || flights.length === 0) {
//           setTableError(searchParam.trim() ? 
//             "No flights match your search criteria." : 
//             "No flight history found."
//           );
//         }
//       } else {
//         setTableError(res.data.message || "No flight history found.");
//         setFlights([]);
//         setTotalCount(0);
//       }
//     } catch (err: any) {
//       console.error('❌ Fetch flights error:', err);
//       setTableError("Failed to fetch flight history.");
//       setFlights([]);
//       setTotalCount(0);
//     } finally {
//       setTableLoading(false);
//     }
//   }, []); // No dependencies - pure function

//   // ✅ Load agent details ONLY when userId changes (component mount/userId change)
//   useEffect(() => {
//     if (userId) {
//       console.log('🚀 Initial load - fetching agent details for userId:', userId);
//       fetchAgentDetails(userId);
//     }
//   }, [userId, fetchAgentDetails]); // Only userId dependency

//   // ✅ Load flight history when search/pagination/sort changes
//   useEffect(() => {
//     if (userId) {
//       console.log('🔄 Fetching flight history due to search/sort/pagination change');
//       fetchFlightHistory(userId, page, perPage, debouncedSearch, sortField, sortOrder);
//     }
//   }, [userId, page, perPage, debouncedSearch, sortField, sortOrder, fetchFlightHistory]);

//   // ✅ Reset page to 1 when search changes (separate effect to avoid loops)
//   useEffect(() => {
//     if (page !== 1) {
//       console.log('🔍 Search changed, resetting to page 1');
//       setPage(1);
//     }
//   }, [debouncedSearch]); // Only debouncedSearch dependency

//   // ✅ Page change handler - only triggers flight history fetch
//   const handlePageChange = useCallback((newPage: number) => {
//     console.log('📄 Page change:', { from: page, to: newPage });
//     if (newPage !== page && newPage >= 1 && newPage <= totalPages) {
//       setPage(newPage);
//     }
//   }, [page, totalPages]);

//   // ✅ Per page change handler - only triggers flight history fetch
//   const handlePerPageChange = useCallback((newPerPage: number) => {
//     console.log('📏 Per page change:', { from: perPage, to: newPerPage });
//     if (newPerPage !== perPage) {
//       setPerPage(newPerPage);
//       if (page !== 1) {
//         setPage(1);
//       }
//     }
//   }, [perPage, page]);

//   // ✅ Sort handler - only triggers flight history fetch
//   const handleSort = useCallback((column: any, direction: "asc" | "desc") => {
//     console.log('🔀 Sort triggered - will only fetch flight history:', { 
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
//       case "Main Route":
//         field = "departure_from";
//         break;
//       case "Departure":
//         field = "departure_date";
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

//   // Image preview functions (no API calls)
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
//     console.log('🗑️ Clearing search - will only fetch flight history');
//     setSearch("");
//   }, []);

//   // ✅ Memoized columns (prevent unnecessary re-renders)
//   const flightColumns = useMemo(() => [
//     {
//       name: "Sr. No",
//       cell: (_: DeliveryAgentFlight, rowIndex: number) =>
//         renderCell((page - 1) * perPage + rowIndex + 1, "70px", "16px"),
//       width: "70px",
//       sortable: false,
//     },
//     {
//       name: "Main Route",
//       selector: (row: DeliveryAgentFlight) => `${row.departure_from} to ${row.arrival_at}`,
//       cell: (row: DeliveryAgentFlight) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="font-semibold text-sm">
//               {row.departure_from} → {row.arrival_at}
//             </span>
//             <span className="text-xs text-gray-500">
//               {row.departure_date} at {row.departure_time}
//             </span>
//             <span className="text-xs text-gray-500">
//               Arrives: {row.arrival_date} at {row.arrival_time}
//             </span>
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: true,
//     },
   
//     {
//       name: "Passport Info",
//       selector: (row: DeliveryAgentFlight) => row.passport_number || "Not provided",
//       cell: (row: DeliveryAgentFlight) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="text-sm font-medium">
//               {row.passport_number || "Not provided"}
//             </span>
//             <span className="text-xs text-gray-500">
//               {row.passport_image_front || row.passport_image_back ? 
//                 "Images available" : "No images"}
//             </span>
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: false,
//     },
//     {
//       name: "Flight Tickets",
//       selector: (row: DeliveryAgentFlight) => row.flightTickets?.length || 0,
//       cell: (row: DeliveryAgentFlight) =>
//         renderCell(
//           <div className="flex flex-col">
//             <span className="font-semibold text-green-600 text-sm">
//               {row.flightTickets?.length || 0} tickets
//             </span>
//             {row.flightTickets && row.flightTickets.length > 0 && (
//               <span className="text-xs text-gray-500">
//                 Tickets uploaded
//               </span>
//             )}
//           </div>,
//           "90px",
//           "16px"
//         ),
//       sortable: false,
//     },
//     {
//       name: "Status",
//       selector: (row: DeliveryAgentFlight) => row.status,
//       cell: (row: DeliveryAgentFlight) => {
//         const status = row.status?.toLowerCase() || "";
//         const statusColor =
//           status === "active"
//             ? "text-green-600 bg-green-100"
//             : status === "draft"
//             ? "text-yellow-600 bg-yellow-100"
//             : status === "completed"
//             ? "text-blue-600 bg-blue-100"
//             : status === "pending"
//             ? "text-orange-600 bg-orange-100"
//             : status === "ticket_uploaded"
//             ? "text-purple-600 bg-purple-100"
//             : "text-gray-600 bg-gray-200";
//         return renderCell(
//           <span
//             className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
//           >
//             {status}
//           </span>,
//           "90px",
//           "16px"
//         );
//       },
//       sortable: true,
//     },
//     {
//       name: "Created at",
//       selector: (row: DeliveryAgentFlight) => row.created_at,
//       sortable: true,
//       width: "140px",
//       cell: (row: DeliveryAgentFlight) => {
//         const dateContent = () => {
//           const date = new Date(row.created_at);
//           const relative = formatDistanceStrict(date, new Date(), {
//             addSuffix: true,
//           });
//           const formatted = format(date, "dd, MMM, yyyy");
//           return (
//             <div className="flex flex-col text-xs leading-tight">
//               <span className="font-semibold text-gray-800 truncate">
//                 {relative}
//               </span>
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
//       cell: (row: DeliveryAgentFlight) => (
//         <div className="flex gap-3 items-center">
//           <button
//             className="text-blue-600 hover:text-blue-800"
//             onClick={() => router.push(`/DeliveryAgentByAir/view/${row.id}`)}
//             title="View Details"
//           >
//             <i className="fa fa-eye"></i>
//           </button>
//         </div>
//       ),
//       sortable: false,
//     },
//   ], [page, perPage, renderCell, router]);

//   // ✅ Memoized calculations (prevent unnecessary re-computations)
//   const paginationInfo = useMemo(() => {
//     const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
//     const to = Math.min(page * perPage, totalCount);
//     return { from, to };
//   }, [totalCount, page, perPage]);

//   const getAllFlightTickets = useMemo(() => {
//     if (!flights || flights.length === 0) return [];
//     return flights
//       .flatMap(flight => flight.flightTickets || [])
//       .map(ticket => ticket.image)
//       .filter(Boolean);
//   }, [flights]);

//   const getPassportImages = useMemo(() => {
//     if (agentDetails) {
//       return [
//         agentDetails.passport_image_front,
//         agentDetails.passport_image_back,
//       ].filter(Boolean) as string[];
//     }
    
//     const flightWithPassport = flights.find(flight => 
//       flight.passport_image_front || flight.passport_image_back
//     );
    
//     if (flightWithPassport) {
//       return [
//         flightWithPassport.passport_image_front,
//         flightWithPassport.passport_image_back,
//       ].filter(Boolean) as string[];
//     }
    
//     return [];
//   }, [agentDetails, flights]);

//   const TableRow = ({
//     label,
//     value,
//   }: {
//     label: string;
//     value: React.ReactNode;
//   }) => (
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
//               Air Agent Flight History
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
//                   <TableRow label="Phone" value={agentDetails.user?.phone_no || "Not provided"} />
//                    <TableRow 
//                     label="Passport Number" 
//                     value={agentDetails.passport_number || "Not provided"} 
//                   />
//                 </tbody>
//               </table>

             
//                 {agentDetails && (
//             <>
//               <ImageTable
//                 title="Passport Images"
//                 images={getPassportImages}
//                 openImagePreview={openImagePreview}
//               />

            
//             </>
//           )}
//             </>
            
//           )}

//           {/* Flight History Section - this part reloads with search/sort */}
//           <table className="w-full text-sm text-left border border-gray-300 mt-6 mb-2">
//             <thead>
//               <tr className="bg-gray-300 text-gray-700 font-medium">
//                 <th className="py-2 px-4" colSpan={flightColumns.length}>
//                   Flight History ({totalCount} total)
//                   {tableLoading && <span className="ml-2 text-sm">- Loading...</span>}
//                 </th>
//               </tr>
//             </thead>
//           </table>

//           {/* Search - only triggers flight history API */}
//           <div className="relative w-full max-w-md mt-2 mb-4">
//             <input
//               placeholder="Search by location, airline, flight number, or status..."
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
//           {tableError && flights.length === 0 && (
//             <div className="text-center py-8 text-gray-500">
//               {tableError}
//             </div>
//           )}

//           {/* Flight Table - only this section updates with search/sort */}
//           {(flights.length > 0 || tableLoading) && (
//             <>
//               <div className="overflow-x-auto">
//                 <DataTable
//                   columns={flightColumns}
//                   data={flights}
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
//                         `No flights match "${search.trim()}".` : 
//                         "No flights found."}
//                     </div>
//                   }
//                 />
//               </div>

//               {/* Pagination - only triggers flight history API */}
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
//                       {[5,10, 20, 30, 40, 50, 100].map((num) => (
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
         
//         </div>
//       </div>

//       {/* Image Preview Modal */}
//       {showModal && (
//         <div
//           className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
//           onClick={closeModal}
//           onKeyDown={(e) => {
//             if (e.key === "ArrowRight") nextImage();
//             if (e.key === "ArrowLeft") prevImage();
//             if (e.key === "Escape") closeModal();
//           }}
//           tabIndex={0}
//         >
//           <div
//             className="relative flex items-center gap-4 px-6"
//             onClick={(e) => e.stopPropagation()}
//           >
//             <button
//               onClick={prevImage}
//               className="text-4xl text-white fa fa-chevron-left p-2 hover:text-gray-300"
//               title="Previous image"
//             />
//             <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
//               <img
//                 src={previewImages[currentIndex]}
//                 alt="Preview"
//                 className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl rounded"
//               />
//             </div>
//             <button
//               onClick={nextImage}
//               className="text-4xl text-white fa fa-chevron-right p-2 hover:text-gray-300"
//               title="Next image"
//             />
//             <button
//               onClick={closeModal}
//               className="absolute -top-10 right-8 fa fa-xmark bg-red-500 bg-opacity-50 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600"
//               title="Close"
//             />
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default UserAsDeliveryAgentByAirTable;


"use client";
import React, { useEffect, useState, useCallback, useMemo } from "react";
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
  phone_no: string | null;
}

interface FlightTicket {
  id: number;
  image: string;
  public_id: string;
  status: string;
}

interface MultipleFlight {
  id: number;
  delivery_agent_by_air_id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  airline_name: string;
  flight_number: string;
  booking_reference: string;
  status: string;
  departure_from_latitude: string | null;
  departure_from_longitude: string | null;
  arrival_at_latitude: string | null;
  arrival_at_longitude: string | null;
  created_at: string;
  updated_at: string;
}

interface DeliveryAgentFlight {
  id: number;
  user_id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  passport_number: string | null;
  passport_image_front: string | null;
  passport_image_back: string | null;
  status: string;
  departure_from_latitude: string | null;
  departure_from_longitude: string | null;
  arrival_at_latitude: string | null;
  arrival_at_longitude: string | null;
  created_at: string;
  updated_at: string;
  multipleFlights: MultipleFlight[];
  flightTickets: FlightTicket[];
}

interface DeliveryAgentDetails {
  id: number;
  user_id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  passport_number: string | null;
  passport_image_front: string | null;
  passport_image_back: string | null;
  status: string;
  departure_from_latitude: string | null;
  departure_from_longitude: string | null;
  arrival_at_latitude: string | null;
  arrival_at_longitude: string | null;
  created_at: string;
  updated_at: string;
  user: User;
}

interface Props {
  userId?: string;
}

const UserAsDeliveryAgentByAirTable: React.FC<Props> = ({ userId }) => {
  const router = useRouter();

  // Table data state (changes with search/sort/pagination)
  const [flights, setFlights] = useState<DeliveryAgentFlight[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [tableLoading, setTableLoading] = useState(false);
  const [tableError, setTableError] = useState<string | null>(null);

  // Agent details state (loaded once, doesn't change)
  const [agentDetails, setAgentDetails] = useState<DeliveryAgentDetails | null>(null);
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

  // ✅ Check if both agent details and flight history are unavailable
  const showNoAgentImage = useMemo(() => {
    const noAgentDetails = !agentLoading && (!agentDetails || agentError);
    const noFlightHistory = !tableLoading && (flights.length === 0 || tableError) && totalCount === 0;
    return noAgentDetails && noFlightHistory && !search.trim();
  }, [agentLoading, agentDetails, agentError, tableLoading, flights.length, tableError, totalCount, search]);

  // ✅ Agent details fetch - ONLY called once when userId changes
  const fetchAgentDetails = useCallback(async (userIdParam: string) => {
    try {
      setAgentLoading(true);
      setAgentError(null);

      const res = await axiosInstance.get(`/admin/delivery-agent-by-air/agent-details/${userIdParam}`);
      
      if (res.data.status && res.data.data) {
        setAgentDetails(res.data.data);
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
  }, []); // No dependencies - pure function

  // ✅ Flight history fetch - called when search/sort/pagination changes
  const fetchFlightHistory = useCallback(async (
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
        `/admin/delivery-agent-by-air/history/${userIdParam}`,
        { params }
      );
      
      if (res.data.status) {
        const { flights, totalCount, currentPage, totalPages } = res.data.data;
        
        setFlights(flights || []);
        setTotalCount(totalCount || 0);
        setCurrentPage(currentPage || 1);
        setTotalPages(totalPages || 0);
        
        if (!flights || flights.length === 0) {
          setTableError(searchParam.trim() ? 
            "No flights match your search criteria." : 
            "No flight history found."
          );
        }
      } else {
        setTableError(res.data.message || "No flight history found.");
        setFlights([]);
        setTotalCount(0);
      }
    } catch (err: any) {
      setTableError("Failed to fetch flight history.");
      setFlights([]);
      setTotalCount(0);
    } finally {
      setTableLoading(false);
    }
  }, []); // No dependencies - pure function

  // ✅ Load agent details ONLY when userId changes (component mount/userId change)
  useEffect(() => {
    if (userId) {
      fetchAgentDetails(userId);
    }
  }, [userId, fetchAgentDetails]); // Only userId dependency

  // ✅ Load flight history when search/pagination/sort changes
  useEffect(() => {
    if (userId) {
      fetchFlightHistory(userId, page, perPage, debouncedSearch, sortField, sortOrder);
    }
  }, [userId, page, perPage, debouncedSearch, sortField, sortOrder, fetchFlightHistory]);

  // ✅ Reset page to 1 when search changes (separate effect to avoid loops)
  useEffect(() => {
    if (page !== 1) {
      setPage(1);
    }
  }, [debouncedSearch]); // Only debouncedSearch dependency

  // ✅ Page change handler - only triggers flight history fetch
  const handlePageChange = useCallback((newPage: number) => {
    if (newPage !== page && newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  }, [page, totalPages]);

  // ✅ Per page change handler - only triggers flight history fetch
  const handlePerPageChange = useCallback((newPerPage: number) => {
    if (newPerPage !== perPage) {
      setPerPage(newPerPage);
      if (page !== 1) {
        setPage(1);
      }
    }
  }, [perPage, page]);

  // ✅ Sort handler - only triggers flight history fetch
  const handleSort = useCallback((column: any, direction: "asc" | "desc") => {
   
    
    let field = "created_at";
    
    switch (column.name) {
      case "Created at":
        field = "created_at";
        break;
      case "Status":
        field = "status";
        break;
      case "Main Route":
        field = "departure_from";
        break;
      case "Departure":
        field = "departure_date";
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

  // Image preview functions (no API calls)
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

  // ✅ Memoized columns (prevent unnecessary re-renders)
  const flightColumns = useMemo(() => [
    {
      name: "Sr. No",
      cell: (_: DeliveryAgentFlight, rowIndex: number) =>
        renderCell((page - 1) * perPage + rowIndex + 1, "70px", "16px"),
      width: "70px",
      sortable: false,
    },
    {
      name: "Main Route",
      selector: (row: DeliveryAgentFlight) => `${row.departure_from} to ${row.arrival_at}`,
      cell: (row: DeliveryAgentFlight) =>
        renderCell(
          <div className="flex flex-col">
            <span className="font-semibold text-sm">
              {row.departure_from} → {row.arrival_at}
            </span>
            <span className="text-xs text-gray-500">
              {row.departure_date} at {row.departure_time}
            </span>
            <span className="text-xs text-gray-500">
              Arrives: {row.arrival_date} at {row.arrival_time}
            </span>
          </div>,
          "90px",
          "16px"
        ),
      sortable: true,
    },
   
    {
      name: "Passport Info",
      selector: (row: DeliveryAgentFlight) => row.passport_number || "Not provided",
      cell: (row: DeliveryAgentFlight) =>
        renderCell(
          <div className="flex flex-col">
            <span className="text-sm font-medium">
              {row.passport_number || "Not provided"}
            </span>
            <span className="text-xs text-gray-500">
              {row.passport_image_front || row.passport_image_back ? 
                "Images available" : "No images"}
            </span>
          </div>,
          "90px",
          "16px"
        ),
      sortable: false,
    },
    {
      name: "Flight Tickets",
      selector: (row: DeliveryAgentFlight) => row.flightTickets?.length || 0,
      cell: (row: DeliveryAgentFlight) =>
        renderCell(
          <div className="flex flex-col">
            <span className="font-semibold text-green-600 text-sm">
              {row.flightTickets?.length || 0} tickets
            </span>
            {row.flightTickets && row.flightTickets.length > 0 && (
              <span className="text-xs text-gray-500">
                Tickets uploaded
              </span>
            )}
          </div>,
          "90px",
          "16px"
        ),
      sortable: false,
    },
    {
      name: "Status",
      selector: (row: DeliveryAgentFlight) => row.status,
      cell: (row: DeliveryAgentFlight) => {
        const status = row.status?.toLowerCase() || "";
        const statusColor =
          status === "active"
            ? "text-green-600 bg-green-100"
            : status === "draft"
            ? "text-yellow-600 bg-yellow-100"
            : status === "completed"
            ? "text-blue-600 bg-blue-100"
            : status === "pending"
            ? "text-orange-600 bg-orange-100"
            : status === "ticket_uploaded"
            ? "text-purple-600 bg-purple-100"
            : "text-gray-600 bg-gray-200";
        return renderCell(
          <span
            className={`capitalize text-sm px-2 py-1 rounded ${statusColor}`}
          >
            {status}
          </span>,
          "90px",
          "16px"
        );
      },
      sortable: true,
    },
    {
      name: "Created at",
      selector: (row: DeliveryAgentFlight) => row.created_at,
      sortable: true,
      width: "140px",
      cell: (row: DeliveryAgentFlight) => {
        const dateContent = () => {
          const date = new Date(row.created_at);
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
      name: "Actions",
      width: "80px",
      cell: (row: DeliveryAgentFlight) => (
        <div className="flex gap-3 items-center">
          <button
            className="text-blue-600 hover:text-blue-800"
            onClick={() => router.push(`/DeliveryAgentByAir/view/${row.id}`)}
            title="View Details"
          >
            <i className="fa fa-eye"></i>
          </button>
        </div>
      ),
      sortable: false,
    },
  ], [page, perPage, renderCell, router]);

  // ✅ Memoized calculations (prevent unnecessary re-computations)
  const paginationInfo = useMemo(() => {
    const from = totalCount === 0 ? 0 : (page - 1) * perPage + 1;
    const to = Math.min(page * perPage, totalCount);
    return { from, to };
  }, [totalCount, page, perPage]);

  const getAllFlightTickets = useMemo(() => {
    if (!flights || flights.length === 0) return [];
    return flights
      .flatMap(flight => flight.flightTickets || [])
      .map(ticket => ticket.image)
      .filter(Boolean);
  }, [flights]);

  const getPassportImages = useMemo(() => {
    if (agentDetails) {
      return [
        agentDetails.passport_image_front,
        agentDetails.passport_image_back,
      ].filter(Boolean) as string[];
    }
    
    const flightWithPassport = flights.find(flight => 
      flight.passport_image_front || flight.passport_image_back
    );
    
    if (flightWithPassport) {
      return [
        flightWithPassport.passport_image_front,
        flightWithPassport.passport_image_back,
      ].filter(Boolean) as string[];
    }
    
    return [];
  }, [agentDetails, flights]);

  const TableRow = ({
    label,
    value,
  }: {
    label: string;
    value: React.ReactNode;
  }) => (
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
              Air Agent Flight History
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
              Air Agent Flight History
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
        {agentError && !agentDetails && (agentLoading || flights.length > 0 || !tableError) && (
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
                  <TableRow label="Phone" value={agentDetails.user?.phone_no || "Not provided"} />
                  <TableRow 
                    label="Passport Number" 
                    value={agentDetails.passport_number || "Not provided"} 
                  />
                </tbody>
              </table>

              <ImageTable
                title="Passport Images"
                images={getPassportImages}
                openImagePreview={openImagePreview}
              />
            </>
          )}

          {/* Flight History Section - this part reloads with search/sort */}
          <table className="w-full text-sm text-left border border-gray-300 mt-6 mb-2">
            <thead>
              <tr className="bg-gray-300 text-gray-700 font-medium">
                <th className="py-2 px-4" colSpan={flightColumns.length}>
                  Flight History ({totalCount} total)
                  {tableLoading && <span className="ml-2 text-sm">- Loading...</span>}
                </th>
              </tr>
            </thead>
          </table>

          {/* Search - only triggers flight history API */}
          <div className="relative w-full max-w-md mt-2 mb-4">
            <input
              placeholder="Search by location, airline, flight number, or status..."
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
          {tableError && flights.length === 0 && (agentDetails || search.trim()) && (
            <div className="text-center py-8 text-gray-500">
              {tableError}
            </div>
          )}

          {/* Flight Table - only this section updates with search/sort */}
          {(flights.length > 0 || tableLoading) && (
            <>
              <div className="overflow-x-auto">
                <DataTable
                  columns={flightColumns}
                  data={flights}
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
                        `No flights match "${search.trim()}".` : 
                        "No flights found."}
                    </div>
                  }
                />
              </div>

              {/* Pagination - only triggers flight history API */}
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
                      {[5,10, 20, 30, 40, 50, 100].map((num) => (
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
        </div>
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
  );
};

export default UserAsDeliveryAgentByAirTable;
