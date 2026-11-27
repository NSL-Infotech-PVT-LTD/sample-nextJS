// // src/pages/deliveryAgent/by-air/view/[id].tsx
// "use client";

// import React, { useEffect, useMemo, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";

// type AirUser = {
//   id: number;
//   name: string | null;
//   email: string | null;
//   phone_no: string | null;
// };

// type MultipleFlight = {
//   id: number;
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
// };

// type FlightTicket = {
//   id: number;
//   image: string;
//   public_id: string;
//   status: string;
// };

// type AgentByAir = {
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
//   departure_from_latitude: number | null;
//   departure_from_longitude: number | null;
//   arrival_at_latitude: number | null;
//   arrival_at_longitude: number | null;
//   status: string;
//   created_at: string;
//   updated_at: string;
//   user: AirUser;
//   multipleFlights?: MultipleFlight[];
//   flightTickets?: FlightTicket[];
// };

// const DeliveryAgentByAirDetail: React.FC = () => {
//   const router = useRouter();
//   const { id } = router.query;

//   const [agent, setAgent] = useState<AgentByAir | null>(null);
//   const [loading, setLoading] = useState(true);

//   // Image preview modal state
//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   const statusMap = useMemo(
//     () =>
//       ({
//         active: { label: "Approved", color: "text-green-600 bg-green-100" },
//         inactive: { label: "Rejected", color: "text-red-600 bg-red-100" },
//         pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
//         draft: { label: "Waiting", color: "text-blue-600 bg-blue-100" },
//         document_uploaded: {
//           label: "Documents Uploaded",
//           color: "text-purple-600 bg-purple-100",
//         },
//         ticket_uploaded: {
//           label: "Ticket Uploaded",
//           color: "text-indigo-600 bg-indigo-100",
//         },
//       } as Record<string, { label: string; color: string }>),
//     []
//   );

//   useEffect(() => {
//     if (!id) return;
//     let cancelled = false;
//     setLoading(true);

//     axiosInstance
//       .get(`/admin/delivery-agent-by-air/view/${id}`)
//       .then((res) => {
//         if (cancelled) return;
//         const data = res?.data?.data as AgentByAir | undefined;
//         setAgent(data ?? null);
//       })
//       .catch((err) => {
//         console.error("API error:", err);
//         toast.error("Failed to load delivery agent (air) details");
//         setAgent(null);
//       })
//       .finally(() => {
//         if (!cancelled) setLoading(false);
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [id]);

//   // === Change Status Handler ===
//   const handleStatusChange = async (newStatus: string) => {
//     if (!agent) return;
//     try {
//       await axiosInstance.post(`/admin/delivery-agent-by-air/change-status`, {
//         id: agent.id,
//         status: newStatus,
//       });
//       toast.success(`Status changed to ${newStatus}`);

//       setAgent((prev) =>
//         prev ? { ...prev, status: newStatus } : prev
//       );
//     } catch (error: any) {
//       console.error("Failed to update status:", error?.response?.data || error.message);
//       toast.error("Failed to update status");
//     }
//   };

//   // === Format Date and Time ===
//   const formatDateTime = (dateStr: string) => {
//     try {
//       return new Date(dateStr).toLocaleString('en-US', {
//         year: 'numeric',
//         month: 'short',
//         day: 'numeric',
//         hour: '2-digit',
//         minute: '2-digit',
//         hour12: true
//       });
//     } catch {
//       return dateStr;
//     }
//   };

//   // === Image Preview Controls ===
//   const openImagePreview = (images: string[], index: number) => {
//     setPreviewImages(images);
//     setCurrentIndex(index);
//     setShowModal(true);
//   };
//   const closeModal = () => setShowModal(false);
//   const nextImage = () =>
//     setCurrentIndex((prev) => (prev + 1) % previewImages.length);
//   const prevImage = () =>
//     setCurrentIndex((prev) => (prev - 1 + previewImages.length) % previewImages.length);

//   if (loading) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-gray-600">
//             Loading delivery agent (air) details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   if (!agent) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">
//             No delivery agent (air) found.
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   const status = agent.status?.toLowerCase?.() || "";
//   const current = status ? statusMap[status] : undefined;
//   const statusColor = current ? current.color : "text-gray-600 bg-gray-200";
//   const statusLabel = current ? current.label : "Unknown";

//   const ticketImages = (agent.flightTickets ?? []).map((t) => t.image).filter(Boolean) as string[];
//   const passportImages = [agent.passport_image_front, agent.passport_image_back].filter(Boolean) as string[];

//   return (
//     <ProtectedRoute>
//       <Layout>
//         <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] mx-auto overflow-y-auto relative">
//           <div className="flex gap-2 grid-cols-2">
//             <button
//               className="mb-4 text-lg flex items-center"
//               onClick={() => router.back()}
//             >
//               <i className="fa fa-chevron-left mr-2"></i>
//               <span>Delivery Agent (Air) Details</span>
//             </button>

//             {/* === Show Accept/Reject only when pending === */}
//             {agent.status?.toLowerCase() === "pending" && (
//               <div className="absolute top-4 right-40 flex gap-4">
//                 <button
//                   onClick={() => handleStatusChange("inactive")}
//                   className="px-6 py-2 rounded-lg border text-red-600 font-medium bg-red-100 border-red-600 hover:bg-red-200"
//                 >
//                   Reject
//                 </button>
//                 <button
//                   onClick={() => handleStatusChange("active")}
//                   className="px-6 py-2 rounded-lg border text-green-600 font-medium bg-green-100 border-green-600 hover:bg-green-200"
//                 >
//                   Accept
//                 </button>
//               </div>
//             )}
//           </div>

//           <div className="mx-auto max-w-[800px] space-y-8">
//             {/* Personal Info */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>Personal Information</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Name" value={agent.user?.name} />
//                 <TableRow label="Email" value={agent.user?.email} />
//                 <TableRow label="Phone" value={agent.user?.phone_no} />
//                 <TableRow
//                   label="Status"
//                   value={
//                     <span
//                       className={`px-2 py-1 rounded text-sm font-semibold ${statusColor}`}
//                       style={{ width: "150px", lineHeight: "16px", display: "inline-block" }}
//                     >
//                       {statusLabel}
//                     </span>
//                   }
//                 />
//                 <TableRow label="Created At" value={formatDateTime(agent.created_at)} />
//                 <TableRow label="Updated At" value={formatDateTime(agent.updated_at)} />
//               </tbody>
//             </table>

//             {/* Flight Details */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>Flight Information</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Departure From" value={agent.departure_from} />
//                 <TableRow label="Departure Date" value={agent.departure_date} />
//                 <TableRow label="Departure Time" value={agent.departure_time} />
//                 <TableRow label="Arrival At" value={agent.arrival_at} />
//                 <TableRow label="Arrival Date" value={agent.arrival_date} />
//                 <TableRow label="Arrival Time" value={agent.arrival_time} />
//                 {(agent.departure_from_latitude || agent.departure_from_longitude) && (
//                   <TableRow 
//                     label="Departure Coordinates" 
//                     value={`${agent.departure_from_latitude || 'N/A'}, ${agent.departure_from_longitude || 'N/A'}`} 
//                   />
//                 )}
//                 {(agent.arrival_at_latitude || agent.arrival_at_longitude) && (
//                   <TableRow 
//                     label="Arrival Coordinates" 
//                     value={`${agent.arrival_at_latitude || 'N/A'}, ${agent.arrival_at_longitude || 'N/A'}`} 
//                   />
//                 )}
//               </tbody>
//             </table>

//             {/* Passport Information */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700 font-medium">
//                   <th className="py-2 px-4" colSpan={2}>Passport Information</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Passport Number" value={agent.passport_number} />
//                 <tr>
//                   <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/4">
//                     Passport Images
//                   </td>
//                   <td className="py-2 px-4 text-left">
//                     {passportImages.length > 0 ? (
//                       <div className="flex gap-2 flex-wrap items-center justify-start">
//                         {passportImages.map((img, idx) => (
//                           <div key={idx} className="text-center">
//                             <img
//                               src={img}
//                               alt={`Passport ${idx === 0 ? 'Front' : 'Back'}`}
//                               className="w-32 h-24 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
//                               onClick={() => openImagePreview(passportImages, idx)}
//                             />
//                             <p className="text-xs text-gray-500 mt-1">
//                               {idx === 0 ? 'Front' : 'Back'}
//                             </p>
//                           </div>
//                         ))}
//                       </div>
//                     ) : (
//                       <span className="text-gray-500">No passport images available</span>
//                     )}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>

//             {/* Flight Tickets */}
//             <ImageTable
//               title="Flight Ticket Images"
//               images={ticketImages}
//               openImagePreview={openImagePreview}
//             />

//             {/* Multiple Flights */}
//             {agent.multipleFlights && agent.multipleFlights.length > 0 && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th className="py-2 px-4" colSpan={10}>
//                       Flight Details ({agent.multipleFlights.length} flight{agent.multipleFlights.length > 1 ? 's' : ''})
//                     </th>
//                   </tr>
//                   <tr className="bg-gray-100 text-gray-700">
//                     <th className="py-2 px-2">ID</th>
//                     <th className="py-2 px-2">Airline</th>
//                     <th className="py-2 px-2">Flight No</th>
//                     <th className="py-2 px-2">Booking Ref</th>
//                     <th className="py-2 px-2">From</th>
//                     <th className="py-2 px-2">To</th>
//                     <th className="py-2 px-2">Departure</th>
//                     <th className="py-2 px-2">Arrival</th>
//                     <th className="py-2 px-2">Status</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {agent.multipleFlights.map((flight, idx) => {
//                     const flightStatus = flight.status?.toLowerCase?.() || "";
//                     const flightStatusConfig = statusMap[flightStatus];
//                     const flightStatusColor = flightStatusConfig ? flightStatusConfig.color : "text-gray-600 bg-gray-200";
//                     const flightStatusLabel = flightStatusConfig ? flightStatusConfig.label : flight.status;

//                     return (
//                       <tr key={flight.id} className="border-b border-gray-200">
//                         <td className="py-2 px-2 font-medium">{flight.id}</td>
//                         <td className="py-2 px-2">{flight.airline_name}</td>
//                         <td className="py-2 px-2">{flight.flight_number}</td>
//                         <td className="py-2 px-2">{flight.booking_reference}</td>
//                         <td className="py-2 px-2">{flight.departure_from}</td>
//                         <td className="py-2 px-2">{flight.arrival_at}</td>
//                         <td className="py-2 px-2">
//                           <div className="text-xs">
//                             <div>{flight.departure_date}</div>
//                             <div className="text-gray-600">{flight.departure_time}</div>
//                           </div>
//                         </td>
//                         <td className="py-2 px-2">
//                           <div className="text-xs">
//                             <div>{flight.arrival_date}</div>
//                             <div className="text-gray-600">{flight.arrival_time}</div>
//                           </div>
//                         </td>
//                         <td className="py-2 px-2">
//                           <span className={`px-2 py-1 rounded text-xs font-semibold ${flightStatusColor}`}>
//                             {flightStatusLabel}
//                           </span>
//                         </td>
//                       </tr>
//                     );
//                   })}
//                 </tbody>
//               </table>
//             )}

//             {/* Image Preview Modal */}
//             {showModal && (
//               <div
//                 className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
//                 onClick={closeModal}
//                 onKeyDown={(e) => {
//                   if (e.key === "ArrowRight") nextImage();
//                   if (e.key === "ArrowLeft") prevImage();
//                   if (e.key === "Escape") closeModal();
//                 }}
//                 tabIndex={0}
//               >
//                 <div
//                   className="relative flex items-center gap-4 px-6"
//                   onClick={(e) => e.stopPropagation()}
//                 >
//                   <button
//                     onClick={prevImage}
//                     className="text-4xl text-white fa fa-chevron-left p-2"
//                   />
//                   <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
//                     <img
//                       src={previewImages[currentIndex]}
//                       alt="Preview"
//                       className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl rounded"
//                     />
//                   </div>
//                   <button
//                     onClick={nextImage}
//                     className="text-4xl text-white fa fa-chevron-right p-2"
//                   />
//                   <button
//                     onClick={closeModal}
//                     className="absolute -top-10 right-8 fa fa-xmark bg-red-500 bg-opacity-50 text-white rounded-full w-7 h-7 flex items-center justify-center hover:bg-red-600"
//                   />
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </Layout>
//     </ProtectedRoute>
//   );
// };

// const TableRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
//   <tr className="border-b border-gray-200 align-top">
//     <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/4">
//       {label}
//     </td>
//     <td className="py-2 px-4 text-left">{value ?? "-"}</td>
//   </tr>
// );

// const ImageTable = ({
//   title,
//   images,
//   openImagePreview,
//   showTicketDetails,
//   flightTickets,
// }: {
//   title: string;
//   images: string[];
//   openImagePreview: (images: string[], index: number) => void;
//   showTicketDetails?: boolean;
//   flightTickets?: FlightTicket[];
// }) => (
//   <table className="w-full text-sm text-left mb-8 border border-gray-300">
//     <thead>
//       <tr className="bg-gray-300 text-gray-700 font-medium">
//         <th className="py-2 px-4" colSpan={showTicketDetails ? 2 : 1}>{title}</th>
//       </tr>
//       {showTicketDetails && flightTickets && flightTickets.length > 0 && (
//         <tr className="bg-gray-100 text-gray-700">
//           <th className="py-2 px-4 w-1/4">Details</th>
//           <th className="py-2 px-4">Images</th>
//         </tr>
//       )}
//     </thead>
//     <tbody>
//       {showTicketDetails && flightTickets && flightTickets.length > 0 ? (
//         flightTickets.map((ticket, idx) => (
//           <tr key={ticket.id}>
//             <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50">
//               <div className="space-y-1">
//                 <div>ID: {ticket.id}</div>
//                 <div>Public ID: {ticket.public_id}</div>
//                 <div>
//                   Status: <span className={`px-2 py-1 rounded text-xs ${
//                     ticket.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
//                   }`}>
//                     {ticket.status}
//                   </span>
//                 </div>
//               </div>
//             </td>
//             <td className="py-2 px-4">
//               {ticket.image ? (
//                 <img
//                   src={ticket.image}
//                   alt={`Ticket ${idx + 1}`}
//                   className="w-32 h-24 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
//                   onClick={() => openImagePreview([ticket.image], 0)}
//                 />
//               ) : (
//                 <span className="text-gray-500">No image available</span>
//               )}
//             </td>
//           </tr>
//         ))
//       ) : (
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
//       )}
//     </tbody>
//   </table>
// );

// export default DeliveryAgentByAirDetail;

// src/pages/deliveryAgent/by-air/view/[id].tsx
"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";

type AirUser = {
  id: number;
  name: string | null;
  email: string | null;
  phone_no: string | null;
};

type MultipleFlight = {
  id: number;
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
};

type FlightTicket = {
  id: number;
  image: string;
  public_id: string;
  status: string;
};

type AgentByAir = {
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
  departure_from_latitude: number | null;
  departure_from_longitude: number | null;
  arrival_at_latitude: number | null;
  arrival_at_longitude: number | null;
  status: string;
  created_at: string;
  updated_at: string;
  user: AirUser;
  multipleFlights?: MultipleFlight[];
  flightTickets?: FlightTicket[];
};

const DeliveryAgentByAirDetail: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;

  const [agent, setAgent] = useState<AgentByAir | null>(null);
  const [loading, setLoading] = useState(true);

  // Image preview modal state
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  const statusMap = useMemo(
    () =>
      ({
        active: { label: "Approved", color: "text-green-700 bg-green-100 border-green-200" },
        inactive: { label: "Rejected", color: "text-red-700 bg-red-100 border-red-200" },
        pending: { label: "Pending", color: "text-yellow-700 bg-yellow-100 border-yellow-200" },
        draft: { label: "Waiting", color: "text-blue-700 bg-blue-100 border-blue-200" },
        document_uploaded: {
          label: "Documents Uploaded",
          color: "text-purple-700 bg-purple-100 border-purple-200",
        },
        ticket_uploaded: {
          label: "Ticket Uploaded",
          color: "text-indigo-700 bg-indigo-100 border-indigo-200",
        },
      } as Record<string, { label: string; color: string }>),
    []
  );

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    setLoading(true);

    axiosInstance
      .get(`/admin/delivery-agent-by-air/view/${id}`)
      .then((res) => {
        if (cancelled) return;
        const data = res?.data?.data as AgentByAir | undefined;
        setAgent(data ?? null);
      })
      .catch((err) => {
        console.error("API error:", err);
        toast.error("Failed to load delivery agent (air) details");
        setAgent(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [id]);

  // === Change Status Handler ===
  const handleStatusChange = async (newStatus: string) => {
    if (!agent) return;
    try {
      await axiosInstance.post(`/admin/delivery-agent-by-air/change-status`, {
        id: agent.id,
        status: newStatus,
      });
      toast.success(`Status changed to ${newStatus}`);

      setAgent((prev) =>
        prev ? { ...prev, status: newStatus } : prev
      );
    } catch (error: any) {
      console.error("Failed to update status:", error?.response?.data || error.message);
      toast.error("Failed to update status");
    }
  };

  // === Format Date and Time ===
  const formatDateTime = (dateStr: string) => {
    try {
      return new Date(dateStr).toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
    } catch {
      return dateStr;
    }
  };

  // === Image Preview Controls ===
  const openImagePreview = (images: string[], index: number) => {
    setPreviewImages(images);
    setCurrentIndex(index);
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);
  const nextImage = () =>
    setCurrentIndex((prev) => (prev + 1) % previewImages.length);
  const prevImage = () =>
    setCurrentIndex((prev) => (prev - 1 + previewImages.length) % previewImages.length);

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-gray-600">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading delivery agent (air) details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!agent) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No delivery agent (air) found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const status = agent.status?.toLowerCase?.() || "";
  const current = status ? statusMap[status] : undefined;
  const statusColor = current ? current.color : "text-gray-700 bg-gray-100 border-gray-200";
  const statusLabel = current ? current.label : "Unknown";

  const ticketImages = (agent.flightTickets ?? []).map((t) => t.image).filter(Boolean) as string[];
  const passportImages = [agent.passport_image_front, agent.passport_image_back].filter(Boolean) as string[];

  return (
    <ProtectedRoute>
      <Layout>
        <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] mx-auto overflow-y-auto relative">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => router.back()}
            >
              <i className="fa fa-chevron-left mr-2 text-lg"></i>
              <span className="text-lg font-medium">Delivery Agent (Air) Details</span>
            </button>
            
          </div>

          {/* Action Buttons for Pending Status */}
          {agent.status?.toLowerCase() === "pending" && (
            <div className="mb-6 flex justify-center gap-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-4">
                <span className="text-yellow-700 font-medium">
                  <i className="fa fa-clock mr-2"></i>
                  This air agent is pending approval
                </span>
                <div className="flex gap-3">
                  <button
                    onClick={() => handleStatusChange("inactive")}
                    className="px-6 py-2 rounded-lg text-red-700 font-medium bg-red-100 border border-red-200 hover:bg-red-200 transition-colors"
                  >
                    <i className="fa fa-times mr-1"></i>
                    Reject
                  </button>
                  <button
                    onClick={() => handleStatusChange("active")}
                    className="px-6 py-2 rounded-lg text-green-700 font-medium bg-green-100 border border-green-200 hover:bg-green-200 transition-colors"
                  >
                    <i className="fa fa-check mr-1"></i>
                    Accept
                  </button>
                </div>
              </div>
            </div>
          )}

          <div className="max-w-[900px] mx-auto space-y-6">
            {/* Agent Summary Card */}
            <div className="bg-gradient-to-r from-sky-50 to-blue-50 rounded-lg border border-sky-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-plane mr-2 text-sky-600"></i>
                Air Agent Summary
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${statusColor} w-fit mt-1`}>
                    {statusLabel}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Route</span>
                  <span className="text-lg font-semibold text-gray-800">{agent.departure_from}</span>
                  <span className="text-xs text-gray-500">→ {agent.arrival_at}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Flight Tickets</span>
                  <span className="text-lg font-semibold text-sky-600">{agent.flightTickets?.length || 0}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Registered</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDistanceStrict(new Date(agent.created_at), new Date(), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <i className="fa fa-clock mr-1"></i>
                {format(new Date(agent.created_at), "MMM dd, yyyy 'at' hh:mm a")}
              </div>
            </div>

            {/* Personal Information */}
            <InfoCard title="Personal Information" icon="fa-user">
              <InfoRow label="Name" value={agent.user?.name} />
              <InfoRow label="Email" value={agent.user?.email} />
              <InfoRow label="Phone" value={agent.user?.phone_no} />
              <InfoRow label="User ID" value={agent.user_id} />
              <InfoRow label="Last Updated" value={formatDateTime(agent.updated_at)} />
            </InfoCard>

            {/* Main Flight Information */}
            <InfoCard title="Primary Flight Information" icon="fa-plane-departure">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Departure Details</h4>
                  <InfoRow label="From" value={agent.departure_from} />
                  <InfoRow label="Date" value={agent.departure_date} />
                  <InfoRow label="Time" value={agent.departure_time} />
                  {(agent.departure_from_latitude || agent.departure_from_longitude) && (
                    <InfoRow 
                      label="Coordinates" 
                      value={`${agent.departure_from_latitude || 'N/A'}, ${agent.departure_from_longitude || 'N/A'}`} 
                    />
                  )}
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Arrival Details</h4>
                  <InfoRow label="To" value={agent.arrival_at} />
                  <InfoRow label="Date" value={agent.arrival_date} />
                  <InfoRow label="Time" value={agent.arrival_time} />
                  {(agent.arrival_at_latitude || agent.arrival_at_longitude) && (
                    <InfoRow 
                      label="Coordinates" 
                      value={`${agent.arrival_at_latitude || 'N/A'}, ${agent.arrival_at_longitude || 'N/A'}`} 
                    />
                  )}
                </div>
              </div>
            </InfoCard>

            {/* Passport Information */}
            <InfoCard title="Passport Information" icon="fa-passport">
              <InfoRow label="Passport Number" value={agent.passport_number} />
              <div className="mt-4">
                <span className="text-sm font-medium text-gray-600 block mb-2">Passport Images:</span>
                {passportImages.length > 0 ? (
                  <div className="grid grid-cols-2 gap-4 max-w-md">
                    {passportImages.map((img, idx) => (
                      <div key={idx} className="relative rounded-lg border-2 bg-blue-50 border-blue-200 p-2">
                        <img
                          src={img}
                          alt={`Passport ${idx === 0 ? 'Front' : 'Back'}`}
                          className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => openImagePreview(passportImages, idx)}
                        />
                        <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                          {idx === 0 ? 'Front' : 'Back'}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <span className="text-gray-500 text-sm">No passport images available</span>
                )}
              </div>
            </InfoCard>

            {/* Multiple Flights Details */}
            {agent.multipleFlights && agent.multipleFlights.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <i className="fa fa-list mr-2 text-gray-600"></i>
                  Flight Details ({agent.multipleFlights.length} flight{agent.multipleFlights.length > 1 ? 's' : ''})
                </h3>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50 border-b">
                        <th className="py-3 px-3 text-left font-medium text-gray-700">ID</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Airline</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Flight No</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Route</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Departure</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Arrival</th>
                        <th className="py-3 px-3 text-left font-medium text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {agent.multipleFlights.map((flight) => {
                        const flightStatus = flight.status?.toLowerCase?.() || "";
                        const flightStatusConfig = statusMap[flightStatus];
                        const flightStatusColor = flightStatusConfig ? flightStatusConfig.color : "text-gray-700 bg-gray-100 border-gray-200";
                        const flightStatusLabel = flightStatusConfig ? flightStatusConfig.label : flight.status;

                        return (
                          <tr key={flight.id} className="border-b hover:bg-gray-50">
                            <td className="py-3 px-3 font-medium">{flight.id}</td>
                            <td className="py-3 px-3">
                              <div className="font-medium">{flight.airline_name}</div>
                              <div className="text-xs text-gray-500">Ref: {flight.booking_reference}</div>
                            </td>
                            <td className="py-3 px-3 font-mono">{flight.flight_number}</td>
                            <td className="py-3 px-3">
                              <div className="text-sm">{flight.departure_from} → {flight.arrival_at}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-sm font-medium">{flight.departure_date}</div>
                              <div className="text-xs text-gray-600">{flight.departure_time}</div>
                            </td>
                            <td className="py-3 px-3">
                              <div className="text-sm font-medium">{flight.arrival_date}</div>
                              <div className="text-xs text-gray-600">{flight.arrival_time}</div>
                            </td>
                            <td className="py-3 px-3">
                              <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${flightStatusColor}`}>
                                {flightStatusLabel}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Flight Tickets Section */}
            {agent.flightTickets && agent.flightTickets.length > 0 && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <i className="fa fa-ticket-alt mr-2 text-gray-600"></i>
                  Flight Tickets ({agent.flightTickets.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {agent.flightTickets.map((ticket, idx) => (
                    <div key={ticket.id} className="border rounded-lg p-4 bg-indigo-50 border-indigo-200">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <div className="font-medium text-gray-800">Ticket </div>
                        </div>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          ticket.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                        }`}>
                          {ticket.status}
                        </span>
                      </div>
                      {ticket.image && (
                        <img
                          src={ticket.image}
                          alt={`Flight Ticket ${idx + 1}`}
                          className="w-full h-40 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                          onClick={() => openImagePreview([ticket.image], 0)}
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Image Preview Modal */}
          {showModal && (
            <ImagePreviewModal
              images={previewImages}
              currentIndex={currentIndex}
              closeModal={closeModal}
              prevImage={prevImage}
              nextImage={nextImage}
            />
          )}
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

// Reusable Components
const InfoCard = ({ 
  title, 
  icon, 
  children 
}: { 
  title: string; 
  icon: string; 
  children: React.ReactNode 
}) => (
  <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
    <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
      <i className={`fa ${icon} mr-2 text-gray-600`}></i>
      {title}
    </h3>
    <div className="space-y-3">
      {children}
    </div>
  </div>
);

const InfoRow = ({ 
  label, 
  value 
}: { 
  label: string; 
  value: React.ReactNode 
}) => (
  <div className="flex flex-col sm:flex-row sm:items-center">
    <span className="text-sm font-medium text-gray-600 sm:w-1/3 mb-1 sm:mb-0">
      {label}:
    </span>
    <div className="text-sm text-gray-800 sm:w-2/3">
      {value || "-"}
    </div>
  </div>
);
const ImagePreviewModal = ({
  images,
  currentIndex,
  closeModal,
  prevImage,
  nextImage,
}: {
  images: string[];
  currentIndex: number;
  closeModal: () => void;
  prevImage: () => void;
  nextImage: () => void;
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-75"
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
      {images.length > 1 && (
        <button
          onClick={prevImage}
          className="text-4xl text-white hover:text-gray-300 fa fa-chevron-left p-2 transition-colors"
          title="Previous image"
        />
      )}

      {/* Fixed height container */}
      <div className="bg-white rounded-lg shadow-2xl p-4 flex items-center justify-center">
        <img
          src={images[currentIndex]}
          alt="Preview"
          className="max-w-[80vw] max-h-[500px] object-contain rounded"
        />
      </div>

      {images.length > 1 && (
        <button
          onClick={nextImage}
          className="text-4xl text-white hover:text-gray-300 fa fa-chevron-right p-2 transition-colors"
          title="Next image"
        />
      )}

      {/* Close button */}
      <button
        onClick={closeModal}
        className="absolute -top-4 -right-4 w-6 h-6 bg-red-400 hover:bg-red-700 text-white rounded-full flex items-center justify-center transition-colors"
        title="Close"
      >
        <i className="fa fa-times text-lg"></i>
      </button>

      {/* Index counter */}
      {images.length > 1 && (
        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 text-white text-sm">
          {currentIndex + 1} of {images.length}
        </div>
      )}
    </div>
  </div>
);

export default DeliveryAgentByAirDetail;
