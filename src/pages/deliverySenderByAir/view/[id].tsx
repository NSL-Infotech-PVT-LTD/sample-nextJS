// // src/pages/deliverySendersByAir/view/[id].tsx
// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";

// const DeliverySenderByAirDetail: React.FC = () => {
//   const router = useRouter();
//   const { id } = router.query;
//   const senderId = Array.isArray(id) ? id[0] : id ?? null;

//   const [delivery, setDelivery] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   useEffect(() => {
//     if (!senderId) return;
//     axiosInstance
//       .get(`/admin/delivery-sender-by-air/details/${senderId}`)
//       .then((res) => {
//         if (res.data?.data?.data) setDelivery(res.data.data.data);
//         else setDelivery(null);
//         setLoading(false);
//       })
//       .catch(() => {
//         toast.error("Failed to load delivery details");
//         setDelivery(null);
//         setLoading(false);
//       });
//   }, [senderId]);

//   const statusMap: Record<string, { label: string; color: string }> = {
//     pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
//     accepted: { label: "Accepted", color: "text-blue-600 bg-blue-100" },
//     rejected: { label: "Rejected", color: "text-red-600 bg-red-100" },
//     in_progress: { label: "In Progress", color: "text-purple-600 bg-purple-100" },
//     completed: { label: "Completed", color: "text-green-600 bg-green-100" },
//     cancelled: { label: "Cancelled", color: "text-gray-600 bg-gray-200" },
//   };

//   const current =
//     delivery && delivery.status && statusMap[delivery.status]
//       ? statusMap[delivery.status]
//       : { label: "Unknown", color: "text-gray-600 bg-gray-200" };

//   const openImagePreview = (images: string[], index: number) => {
//     setPreviewImages(images);
//     setCurrentIndex(index);
//     setShowModal(true);
//   };
//   const closeModal = () => setShowModal(false);
//   const nextImage = () =>
//     setCurrentIndex((prev) => (prev + 1) % previewImages.length);
//   const prevImage = () =>
//     setCurrentIndex(
//       (prev) => (prev - 1 + previewImages.length) % previewImages.length
//     );

//   if (loading) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-gray-600">
//             Loading delivery by air details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   if (!delivery) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">No delivery found.</div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   return (
//     <ProtectedRoute>
//       <Layout>
//         <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] w-full overflow-y-auto scrollbar-hide relative mx-auto">
//           <button
//             className="mb-4 text-lg flex items-center"
//             onClick={() => router.back()}
//           >
//             <i className="fa fa-chevron-left mr-2"></i>
//             <span>Delivery By Air Details</span>
//           </button>

//           <div className="mx-auto max-w-[800px] space-y-8">
//             {/* Delivery Details */}
//             <DetailsTable title="Delivery Details">
//               <TableRow label="Package Weight" value={delivery.package_weight} />
//               <TableRow label="Instructions" value={delivery.package_instructions} />
//               <TableRow label="Fare Amount" value={`$${delivery.offer_fare_amount}`} />
//               <TableRow label="OTP" value={delivery.otp} />
//               <TableRow
//                 label="Status"
//                 value={
//                   <span
//                     className={`px-2 py-1 rounded text-sm font-semibold ${current.color}`}
//                   >
//                     {current.label}
//                   </span>
//                 }
//               />
//               <TableRow label="Booking Status" value={delivery.booking_status} />
//               <TableRow
//                 label="Created At"
//                 value={new Date(delivery.created_at).toLocaleString()}
//               />
//             </DetailsTable>

//             {/* Sender Details */}
//             <DetailsTable title="Sender Details">
//               <TableRow label="Name" value={delivery.sender_name} />
//               <TableRow label="Phone" value={delivery.sender_phone_no} />
//               <TableRow label="Email" value={delivery.sender_email_id} />
//             </DetailsTable>

//             {/* Receiver Details */}
//             <DetailsTable title="Receiver Details">
//               <TableRow label="Name" value={delivery.receiver_name} />
//               <TableRow label="Phone" value={delivery.receiver_phone_no} />
//               <TableRow label="Email" value={delivery.receiver_email_id} />
//             </DetailsTable>

//             {/* Assigned Agent Flight */}
//             {delivery.assignedAgentFlight && (
//               <DetailsTable title="Assigned Agent Flight">
//                 <TableRow
//                   label="Departure"
//                   value={`${delivery.assignedAgentFlight.departure_from} - ${delivery.assignedAgentFlight.departure_date} ${delivery.assignedAgentFlight.departure_time}`}
//                 />
//                 <TableRow
//                   label="Arrival"
//                   value={`${delivery.assignedAgentFlight.arrival_at} - ${delivery.assignedAgentFlight.arrival_date} ${delivery.assignedAgentFlight.arrival_time}`}
//                 />
//                 <TableRow
//                   label="Agent"
//                   value={delivery.assignedAgentFlight.user?.name}
//                 />
//                 <TableRow
//                   label="Email"
//                   value={delivery.assignedAgentFlight.user?.email}
//                 />
//               </DetailsTable>
//             )}

//             {/* Multiple Flights */}
//             {delivery.assignedAgentFlight?.multipleFlights?.length > 0 && (
//               <DetailsTable title="Multiple Flights">
//                 {delivery.assignedAgentFlight.multipleFlights.map((flight: any) => (
//                   <React.Fragment key={flight.id}>
//                     <TableRow label="Airline" value={flight.airline_name} />
//                     <TableRow label="Flight Number" value={flight.flight_number} />
//                     <TableRow label="Booking Ref" value={flight.booking_reference} />
//                     <TableRow
//                       label="Departure"
//                       value={`${flight.departure_from} - ${flight.departure_date} ${flight.departure_time}`}
//                     />
//                     <TableRow
//                       label="Arrival"
//                       value={`${flight.arrival_at} - ${flight.arrival_date} ${flight.arrival_time}`}
//                     />
//                   </React.Fragment>
//                 ))}
//               </DetailsTable>
//             )}

//             {/* Delivery Images */}
//             <DetailsTable title="Delivery Images">
//               <TableRow
//                 label="Delivery Start Image"
//                 value={
//                   delivery.delivery_start_image ? (
//                     <img
//                       src={delivery.delivery_start_image}
//                       alt="Start"
//                       className="w-24 h-20 object-cover rounded border cursor-pointer"
//                       onClick={() => openImagePreview([delivery.delivery_start_image], 0)}
//                     />
//                   ) : (
//                     "-"
//                   )
//                 }
//               />
//               <TableRow
//                 label="Delivery Complete Image"
//                 value={
//                   delivery.delivery_complete_image ? (
//                     <img
//                       src={delivery.delivery_complete_image}
//                       alt="Complete"
//                       className="w-24 h-20 object-cover rounded border cursor-pointer"
//                       onClick={() => openImagePreview([delivery.delivery_complete_image], 0)}
//                     />
//                   ) : (
//                     "-"
//                   )
//                 }
//               />
//             </DetailsTable>

//             {/* Flight Tickets */}
//             <ImageTable
//               title="Flight Tickets"
//               images={delivery.assignedAgentFlight?.flightTickets || []}
//               openPreview={openImagePreview}
//             />

//             {showModal && (
//               <ImagePreviewModal
//                 images={previewImages}
//                 currentIndex={currentIndex}
//                 closeModal={closeModal}
//                 prevImage={prevImage}
//                 nextImage={nextImage}
//               />
//             )}
//           </div>
//         </div>
//       </Layout>
//     </ProtectedRoute>
//   );
// };

// const DetailsTable = ({
//   title,
//   children,
// }: {
//   title: string;
//   children: React.ReactNode;
// }) => (
//   <table className="w-full text-sm text-left mb-8 border border-gray-300">
//     <thead>
//       <tr className="bg-gray-300 text-gray-700">
//         <th colSpan={2} className="py-2 px-4 text-center text-lg font-semibold">
//           {title}
//         </th>
//       </tr>
//     </thead>
//     <tbody>{children}</tbody>
//   </table>
// );

// const TableRow = ({ label, value }: { label: string; value: React.ReactNode }) => (
//   <tr className="border-b border-gray-200 align-top">
//     <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/4">
//       {label}
//     </td>
//     <td className="py-2 px-4 text-left">{value || "-"}</td>
//   </tr>
// );

// const ImageTable = ({
//   title,
//   images,
//   openPreview,
// }: {
//   title: string;
//   images: any[];
//   openPreview: (images: string[], index: number) => void;
// }) => (
//   <table className="w-full text-sm text-left mb-8 border border-gray-300">
//     <thead>
//       <tr className="bg-gray-300 text-gray-700 font-medium">
//         <th className="py-2 px-4">{title}</th>
//       </tr>
//     </thead>
//     <tbody>
//       <tr>
//         <td className="py-2 px-4">
//           <div className="flex gap-2 flex-wrap items-center justify-start">
//             {images.length > 0 ? (
//               images.map((img: any, index: number) => (
//                 <img
//                   key={index}
//                   src={img.image}
//                   alt={title}
//                   className="w-24 h-20 object-cover rounded border cursor-pointer"
//                   onClick={() => openPreview(images.map((i: any) => i.image), index)}
//                 />
//               ))
//             ) : (
//               <span>No {title.toLowerCase()}</span>
//             )}
//           </div>
//         </td>
//       </tr>
//     </tbody>
//   </table>
// );

// const ImagePreviewModal = ({
//   images,
//   currentIndex,
//   closeModal,
//   prevImage,
//   nextImage,
// }: {
//   images: string[];
//   currentIndex: number;
//   closeModal: () => void;
//   prevImage: () => void;
//   nextImage: () => void;
// }) => (
//   <div
//     className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
//     onClick={closeModal}
//     tabIndex={0}
//   >
//     <div
//       className="relative flex items-center gap-4 px-6"
//       onClick={(e) => e.stopPropagation()}
//     >
//       <button
//         onClick={prevImage}
//         className="text-4xl text-white font-bold fa fa-chevron-left p-2"
//       />
//       <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
//         <img
//           src={images[currentIndex]}
//           alt="Preview"
//           className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl rounded"
//         />
//       </div>
//       <button
//         onClick={nextImage}
//         className="text-4xl text-white font-bold fa fa-chevron-right p-2"
//       />
//       <button
//         onClick={closeModal}
//         className="absolute -top-10 right-8 z-50 w-7 h-7 fa fa-xmark bg-red-500 bg-opacity-50 text-white text-xl font-bold rounded-full"
//       ></button>
//     </div>
//   </div>
// );

// export default DeliverySenderByAirDetail;


// src/pages/deliverySendersByAir/view/[id].tsx
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no?: string;
  profileimage?: string;
  status?: string;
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
  departure_from_latitude: string;
  departure_from_longitude: string;
  arrival_at_latitude: string;
  arrival_at_longitude: string;
  created_at: string;
  updated_at: string;
}

interface FlightTicket {
  id: number;
  delivery_agent_by_air_id: number;
  image: string;
  public_id: string;
  status: string;
  created_at: string;
  updated_at: string;
}

interface AssignedAgentFlight {
  id: number;
  user_id: number;
  departure_from: string;
  departure_date: string;
  departure_time: string;
  arrival_at: string;
  arrival_date: string;
  arrival_time: string;
  passport_number: string;
  passport_image_front: string;
  passport_image_back: string;
  status: string;
  departure_from_latitude: string;
  departure_from_longitude: string;
  arrival_at_latitude: string;
  arrival_at_longitude: string;
  created_at: string;
  updated_at: string;
  user: User;
  multipleFlights: MultipleFlight[];
  flightTickets: FlightTicket[];
}

interface DeliveryByAir {
  id: number;
  user_id: number;
  assigned_agent_flight_id: number;
  sender_name: string;
  sender_phone_no: string;
  sender_email_id: string;
  receiver_name: string;
  receiver_phone_no: string;
  receiver_email_id: string;
  package_weight: string;
  package_instructions: string;
  offer_fare_amount: string;
  otp?: string;
  setup_intent_created: boolean;
  setup_intent_status?: string;
  status: string;
  booking_status: string;
  delivery_start_image?: string;
  delivery_complete_image?: string;
  created_at: string;
  updated_at: string;
  user: User;
  assignedAgentFlight: AssignedAgentFlight;
}

const DeliverySenderByAirDetail: React.FC = () => {
  const router = useRouter();
  const { id } = router.query;
  const senderId = Array.isArray(id) ? id[0] : id ?? null;

  const [delivery, setDelivery] = useState<DeliveryByAir | null>(null);
  const [loading, setLoading] = useState(true);

  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    if (!senderId) return;
    axiosInstance
      .get(`/admin/delivery-sender-by-air/details/${senderId}`)
      .then((res) => {
        if (res.data?.data?.data) setDelivery(res.data.data.data);
        else setDelivery(null);
        setLoading(false);
      })
      .catch(() => {
        toast.error("Failed to load delivery details");
        setDelivery(null);
        setLoading(false);
      });
  }, [senderId]);

  const statusMap: Record<string, { label: string; color: string }> = {
    pending: { label: "Pending", color: "text-yellow-700 bg-yellow-100 border-yellow-200" },
    accepted: { label: "Accepted", color: "text-blue-700 bg-blue-100 border-blue-200" },
    rejected: { label: "Rejected", color: "text-red-700 bg-red-100 border-red-200" },
    in_progress: { label: "In Progress", color: "text-purple-700 bg-purple-100 border-purple-200" },
    completed: { label: "Completed", color: "text-green-700 bg-green-100 border-green-200" },
    cancelled: { label: "Cancelled", color: "text-gray-700 bg-gray-100 border-gray-200" },
  };

  const openImagePreview = (images: string[], index: number) => {
    setPreviewImages(images);
    setCurrentIndex(index);
    setShowModal(true);
  };
  const closeModal = () => setShowModal(false);
  const nextImage = () =>
    setCurrentIndex((prev) => (prev + 1) % previewImages.length);
  const prevImage = () =>
    setCurrentIndex(
      (prev) => (prev - 1 + previewImages.length) % previewImages.length
    );

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-gray-600">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading delivery by air details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!delivery) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No delivery found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const currentStatus = delivery.status && statusMap[delivery.status]
    ? statusMap[delivery.status]
    : { label: "Unknown", color: "text-gray-700 bg-gray-100 border-gray-200" };

  const flightInfo = delivery.assignedAgentFlight?.multipleFlights?.[0];

  return (
    <ProtectedRoute>
      <Layout>
        <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] w-full overflow-y-auto scrollbar-hide relative mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <button
              className="flex items-center text-gray-600 hover:text-gray-800 transition-colors"
              onClick={() => router.back()}
            >
              <i className="fa fa-chevron-left mr-2 text-lg"></i>
              <span className="text-lg font-medium">Delivery By Air Details</span>
            </button>
            {/* <div className="text-sm text-gray-500">
              ID: #{delivery.id}
            </div> */}
          </div>

          <div className="max-w-[900px] mx-auto space-y-6">
            {/* Delivery Summary Card */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-package mr-2 text-blue-600"></i>
                Delivery Summary
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${currentStatus.color} w-fit mt-1`}>
                    {currentStatus.label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Package Weight</span>
                  <span className="text-lg font-semibold text-gray-800">{delivery.package_weight} </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Fare Amount</span>
                  <span className="text-lg font-semibold text-green-600">${delivery.offer_fare_amount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Booking Status</span>
                  <span className="text-sm font-medium text-gray-800 capitalize">{delivery.booking_status}</span>
                </div>
              </div>
              {delivery.package_instructions && (
                <div className="mt-4 p-3 bg-white rounded-lg border">
                  <span className="text-sm font-medium text-gray-600">Special Instructions:</span>
                  <p className="text-sm text-gray-800 mt-1">{delivery.package_instructions}</p>
                </div>
              )}
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <i className="fa fa-clock mr-1"></i>
                Created {formatDistanceStrict(new Date(delivery.created_at), new Date(), { addSuffix: true })} 
                <span className="mx-2">•</span>
                {format(new Date(delivery.created_at), "MMM dd, yyyy 'at' hh:mm a")}
              </div>
            </div>

            {/* Sender & Receiver Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sender Details */}
              <InfoCard title="Sender Information" icon="fa-user">
                <InfoRow label="Name" value={delivery.sender_name} />
                <InfoRow label="Phone" value={delivery.sender_phone_no} />
                <InfoRow label="Email" value={delivery.sender_email_id} />
              </InfoCard>

              {/* Receiver Details */}
              <InfoCard title="Receiver Information" icon="fa-user-check">
                <InfoRow label="Name" value={delivery.receiver_name} />
                <InfoRow label="Phone" value={delivery.receiver_phone_no} />
                <InfoRow label="Email" value={delivery.receiver_email_id} />
              </InfoCard>
            </div>

            {/* Assigned Agent Information */}
            {delivery.assignedAgentFlight && (
              <InfoCard title="Assigned Flight Agent" icon="fa-user-tie">
                <InfoRow label="Agent Name" value={delivery.assignedAgentFlight.user?.name} />
                <InfoRow label="Agent Email" value={delivery.assignedAgentFlight.user?.email} />
                <InfoRow label="Passport Number" value={delivery.assignedAgentFlight.passport_number} />
                <InfoRow 
                  label="Agent Status" 
                  value={
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      delivery.assignedAgentFlight.status === 'active' ? 'bg-green-100 text-green-700' :
                      delivery.assignedAgentFlight.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {delivery.assignedAgentFlight.status?.toUpperCase()}
                    </span>
                  }
                />
              </InfoCard>
            )}

            {/* Flight Information */}
            {flightInfo && (
              <InfoCard title="Flight Details" icon="fa-plane">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <InfoRow label="Airline" value={flightInfo.airline_name} />
                    <InfoRow label="Flight Number" value={flightInfo.flight_number} />
                    <InfoRow label="Booking Reference" value={flightInfo.booking_reference} />
                    <InfoRow 
                      label="Flight Status" 
                      value={
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          flightInfo.status === 'ticket_uploaded' ? 'bg-green-100 text-green-700' :
                          flightInfo.status === 'active' ? 'bg-blue-100 text-blue-700' :
                          'bg-gray-100 text-gray-700'
                        }`}>
                          {flightInfo.status?.replace('_', ' ').toUpperCase()}
                        </span>
                      }
                    />
                  </div>
                  <div className="space-y-3">
                    <InfoRow 
                      label="Departure" 
                      value={
                        <div className="flex flex-col">
                          <span className="font-medium">{flightInfo.departure_from}</span>
                          <span className="text-xs text-gray-500">
                            {flightInfo.departure_date} at {flightInfo.departure_time}
                          </span>
                        </div>
                      }
                    />
                    <InfoRow 
                      label="Arrival" 
                      value={
                        <div className="flex flex-col">
                          <span className="font-medium">{flightInfo.arrival_at}</span>
                          <span className="text-xs text-gray-500">
                            {flightInfo.arrival_date} at {flightInfo.arrival_time}
                          </span>
                        </div>
                      }
                    />
                  </div>
                </div>
              </InfoCard>
            )}

            {/* Images Section */}
            <div className="space-y-6">
              {/* Delivery Images */}
              <ImageSection 
                title="Delivery Images" 
                icon="fa-camera"
                images={[
                  { 
                    src: delivery.delivery_start_image, 
                    label: "Delivery Start", 
                    bgColor: "bg-blue-50 border-blue-200" 
                  },
                  { 
                    src: delivery.delivery_complete_image, 
                    label: "Delivery Complete", 
                    bgColor: "bg-green-50 border-green-200" 
                  }
                ]}
                openImagePreview={openImagePreview}
              />

              {/* Passport Images */}
              {delivery.assignedAgentFlight && (
                <ImageSection 
                  title="Agent Passport Images" 
                  icon="fa-id-card"
                  images={[
                    { 
                      src: delivery.assignedAgentFlight.passport_image_front, 
                      label: "Passport Front", 
                      bgColor: "bg-purple-50 border-purple-200" 
                    },
                    { 
                      src: delivery.assignedAgentFlight.passport_image_back, 
                      label: "Passport Back", 
                      bgColor: "bg-purple-50 border-purple-200" 
                    }
                  ]}
                  openImagePreview={openImagePreview}
                />
              )}

              {/* Flight Tickets */}
              {delivery.assignedAgentFlight?.flightTickets?.length > 0 && (
                <ImageSection 
                  title="Flight Tickets" 
                  icon="fa-ticket-alt"
                  images={delivery.assignedAgentFlight.flightTickets.map((ticket, index) => ({
                    src: ticket.image,
                    label: `Flight Ticket ${index + 1}`,
                    bgColor: "bg-indigo-50 border-indigo-200"
                  }))}
                  openImagePreview={openImagePreview}
                />
              )}
            </div>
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

const ImageSection = ({ 
  title, 
  icon, 
  images, 
  openImagePreview 
}: {
  title: string;
  icon: string;
  images: Array<{ src?: string; label: string; bgColor: string }>;
  openImagePreview: (images: string[], index: number) => void;
}) => {
  const validImages = images.filter(img => img.src);
  
  if (validImages.length === 0) return null;

  return (
    <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
        <i className={`fa ${icon} mr-2 text-gray-600`}></i>
        {title}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {validImages.map((image, index) => (
          <div key={index} className={`relative rounded-lg border-2 ${image.bgColor} p-2`}>
            <img
              src={image.src}
              alt={image.label}
              className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
              onClick={() => openImagePreview(validImages.map(img => img.src!), index)}
            />
            <div className="text-xs font-medium text-gray-700 mt-2 text-center">
              {image.label}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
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


export default DeliverySenderByAirDetail;
