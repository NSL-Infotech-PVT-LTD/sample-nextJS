// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";
// import AdminLiveMap from "@/components/map/AdminLiveMap";

// const DeliverySenderDetail = () => {
//   const router = useRouter();
//   const { id } = router.query;
//   const senderId = Array.isArray(id) ? id[0] : id ?? null;

//   const [delivery, setDelivery] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);
//   const [agentId, setAgentId] = useState<string | null>(null);

//   useEffect(() => {
//     if (senderId) {
//       axiosInstance
//         .get(`/admin/delivery-sender/details/${senderId}`)
//         .then((res) => {
//           if (res.data?.data) {
//             setDelivery(res.data.data);
//             setAgentId(res.data.data.deliveryAgent?.id || null); // ✅ extract real agentId
//           } else {
//             setDelivery(null);
//           }
//           setLoading(false);
//         })
//         .catch((err) => {
//           console.error("Failed to fetch delivery:", err);
//           toast.error("Failed to load delivery details");
//           setDelivery(null);
//           setLoading(false);
//         });
//     }
//   }, [senderId]);

//   const statusMap: Record<string, { label: string; color: string }> = {
//     pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
//     accepted: { label: "Accepted", color: "text-blue-600 bg-blue-100" },
//     rejected: { label: "Rejected", color: "text-red-600 bg-red-100" },
//     in_progress: {
//       label: "In Progress",
//       color: "text-purple-600 bg-purple-100",
//     },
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
//             Loading delivery details...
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
//           <div className="flex gap-2 grid-cols-2">
//             <button
//               className="mb-4 text-lg flex items-center"
//               onClick={() => router.back()}
//             >
//               <i className="fa fa-chevron-left mr-2"></i>
//               <span>Delivery Details</span>
//             </button>
//           </div>

//           <div className="mx-auto max-w-[800px] space-y-8">
//             {/* Delivery Details */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th
//                     colSpan={2}
//                     className="py-2 px-4 text-center text-lg font-semibold"
//                   >
//                     Delivery Details
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Pickup From"
//                   value={delivery.pickup_from_address}
//                 />
//                 <TableRow
//                   label="Deliver To"
//                   value={delivery.deliver_to_address}
//                 />
//                 <TableRow
//                   label="Package Weight"
//                   value={`${delivery.package_weight} lb`}
//                 />
//                 <TableRow
//                   label="Instructions"
//                   value={delivery.package_instructions}
//                 />
//                 <TableRow
//                   label="Fare Amount"
//                   value={`$${delivery.offer_fare_amount}`}
//                 />
//                 <TableRow
//                   label="Status"
//                   value={
//                     <span
//                       className={`px-2 py-1 rounded text-sm font-semibold ${current.color}`}
//                       style={{
//                         width: "100px",
//                         lineHeight: "16px",
//                         display: "inline-block",
//                       }}
//                     >
//                       {current.label}
//                     </span>
//                   }
//                 />
//                 <TableRow
//                   label="Created At"
//                   value={new Date(delivery.createdAt).toLocaleString()}
//                 />
//               </tbody>
//             </table>

//             {/* Live Map */}
//             {agentId ? (
//               <AdminLiveMap agentId={agentId} />
//             ) : (
//               <p className="text-gray-500 italic">No agent assigned yet.</p>
//             )}

//             {/* Sender Details */}
//             {delivery.sender && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th
//                       colSpan={2}
//                       className="py-2 px-4 text-center text-lg font-semibold"
//                     >
//                       Sender Details
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow label="Name" value={delivery.sender.name} />
//                   <TableRow label="Address" value={delivery.sender.address} />
//                   <TableRow label="Email" value={delivery.sender.email} />
//                 </tbody>
//               </table>
//             )}

//             {/* Receiver Details */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th
//                     colSpan={2}
//                     className="py-2 px-4 text-center text-lg font-semibold"
//                   >
//                     Receiver Details
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Name" value={delivery.deliver_enter_name} />
//                 <TableRow label="Phone" value={delivery.deliver_phone_no} />
//                 <TableRow label="Email" value={delivery.deliver_email_id} />
//                 <TableRow label="Address" value={delivery.deliver_to_address} />
//               </tbody>
//             </table>

//             {/* Delivery Agent Details */}
//             {delivery.deliveryAgent && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th
//                       colSpan={2}
//                       className="py-2 px-4 text-center text-lg font-semibold"
//                     >
//                       Delivery Agent Details
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow
//                     label="Agent Name"
//                     value={delivery.deliveryAgent.user?.name}
//                   />
//                   <TableRow
//                     label="Phone"
//                     value={delivery.deliveryAgent.user?.phone}
//                   />
//                   <TableRow
//                     label="Vehicle"
//                     value={delivery.deliveryAgent.vehicle_name}
//                   />
//                   <TableRow
//                     label="Vehicle No"
//                     value={delivery.deliveryAgent.vehicle_number}
//                   />
//                 </tbody>
//               </table>
//             )}

//             {/* Delivery Images */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th
//                     colSpan={2}
//                     className="py-2 px-4 text-center text-lg font-semibold"
//                   >
//                     Delivery Images
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Delivery Start Image"
//                   value={
//                     delivery.delivery_start_image ? (
//                       <img
//                         src={delivery.delivery_start_image}
//                         alt="Delivery Start"
//                         className="w-24 h-20 object-cover rounded border cursor-pointer transition-transform duration-300 hover:scale-105"
//                         onClick={() =>
//                           openImagePreview([delivery.delivery_start_image], 0)
//                         }
//                       />
//                     ) : (
//                       "-"
//                     )
//                   }
//                 />
//                 <TableRow
//                   label="Delivery Complete Image"
//                   value={
//                     delivery.delivery_complete_image ? (
//                       <img
//                         src={delivery.delivery_complete_image}
//                         alt="Delivery Complete"
//                         className="w-24 h-20 object-cover rounded border cursor-pointer transition-transform duration-300 hover:scale-105"
//                         onClick={() =>
//                           openImagePreview(
//                             [delivery.delivery_complete_image],
//                             0
//                           )
//                         }
//                       />
//                     ) : (
//                       "-"
//                     )
//                   }
//                 />
//               </tbody>
//             </table>

//             {/* Package Images */}
//             <ImageTable
//               title="Package Images"
//               images={delivery.packageImages || []}
//               openPreview={openImagePreview}
//             />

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
//                     className="text-4xl text-white font-bold fa fa-chevron-left p-2 z-50"
//                   />
//                   <div className="min-w-[40vw] min-h-[40vh] bg-white rounded shadow-lg p-4 flex items-center justify-center">
//                     <img
//                       src={previewImages[currentIndex]}
//                       alt="Preview"
//                       className="max-w-full max-h-[50vh] border border-gray-300 shadow-xl bg-white rounded"
//                     />
//                   </div>
//                   <button
//                     onClick={nextImage}
//                     className="text-4xl text-white font-bold fa fa-chevron-right p-2 z-50"
//                   />
//                   <button
//                     onClick={closeModal}
//                     className="absolute -top-10 right-8 z-50 flex items-center justify-center w-7 h-7 mb-1 fa fa-xmark bg-red-500 bg-opacity-50 shadow-md text-white text-xl font-bold rounded-full hover:bg-red-600 transition duration-200"
//                   ></button>
//                 </div>
//               </div>
//             )}
//           </div>
//         </div>
//       </Layout>
//     </ProtectedRoute>
//   );
// };

// const TableRow = ({
//   label,
//   value,
// }: {
//   label: string;
//   value: React.ReactNode;
// }) => (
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
//                   key={img.id}
//                   src={img.image}
//                   alt={title}
//                   className="w-24 h-20 object-cover rounded border cursor-pointer transition-transform duration-300 hover:scale-105"
//                   onClick={() =>
//                     openPreview(
//                       images.map((i: any) => i.image),
//                       index
//                     )
//                   }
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

// export default DeliverySenderDetail;


import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";
import AdminLiveMap from "@/components/map/AdminLiveMap";

interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  address?: string;
}

interface DeliveryAgent {
  id: number;
  vehicle_name: string;
  vehicle_number: string;
  user: User;
}

interface PackageImage {
  id: number;
  image: string;
}

interface Sender {
  id: number;
  name: string;
  email: string;
  address: string;
}

interface DeliveryByRoad {
  id: number;
  pickup_from_address: string;
  deliver_to_address: string;
  deliver_enter_name: string;
  deliver_phone_no: string;
  deliver_email_id: string;
  package_weight: string;
  package_instructions: string;
  offer_fare_amount: string;
  status: string;
  delivery_start_image?: string;
  delivery_complete_image?: string;
  createdAt: string;
  updatedAt: string;
  sender: Sender;
  deliveryAgent: DeliveryAgent;
  packageImages: PackageImage[];
}

const DeliverySenderDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const senderId = Array.isArray(id) ? id[0] : id ?? null;

  const [delivery, setDelivery] = useState<DeliveryByRoad | null>(null);
  const [loading, setLoading] = useState(true);

  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);
  const [agentId, setAgentId] = useState<string | null>(null);

  useEffect(() => {
    if (senderId) {
      axiosInstance
        .get(`/admin/delivery-sender/details/${senderId}`)
        .then((res) => {
          if (res.data?.data) {
            setDelivery(res.data.data);
            setAgentId(res.data.data.deliveryAgent?.id || null);
          } else {
            setDelivery(null);
          }
          setLoading(false);
        })
        .catch((err) => {
          console.error("Failed to fetch delivery:", err);
          toast.error("Failed to load delivery details");
          setDelivery(null);
          setLoading(false);
        });
    }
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
            Loading delivery details...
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
              <span className="text-lg font-medium">Delivery Details</span>
            </button>
           
          </div>

          <div className="max-w-[900px] mx-auto space-y-6">
            {/* Delivery Summary Card */}
            <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-truck mr-2 text-green-600"></i>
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
                  <span className="text-lg font-semibold text-gray-800">{delivery.package_weight} lbs</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Fare Amount</span>
                  <span className="text-lg font-semibold text-green-600">${delivery.offer_fare_amount}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Created</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDistanceStrict(new Date(delivery.createdAt), new Date(), { addSuffix: true })}
                  </span>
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
                {format(new Date(delivery.createdAt), "MMM dd, yyyy 'at' hh:mm a")}
              </div>
            </div>

            {/* Route Information */}
            <InfoCard title="Route Information" icon="fa-route">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-3 h-3 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-600">Pickup From:</div>
                      <div className="text-sm text-gray-800 mt-1">{delivery.pickup_from_address}</div>
                    </div>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-3 h-3 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-600">Deliver To:</div>
                      <div className="text-sm text-gray-800 mt-1">{delivery.deliver_to_address}</div>
                    </div>
                  </div>
                </div>
              </div>
            </InfoCard>

            {/* Sender & Receiver Info */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sender Details */}
              <InfoCard title="Sender Information" icon="fa-user">
                <InfoRow label="Name" value={delivery.sender?.name} />
                <InfoRow label="Email" value={delivery.sender?.email} />
                <InfoRow label="Address" value={delivery.sender?.address} />
              </InfoCard>

              {/* Receiver Details */}
              <InfoCard title="Receiver Information" icon="fa-user-check">
                <InfoRow label="Name" value={delivery.deliver_enter_name} />
                <InfoRow label="Phone" value={delivery.deliver_phone_no} />
                <InfoRow label="Email" value={delivery.deliver_email_id} />
              </InfoCard>
            </div>

            {/* Delivery Agent Information */}
            {delivery.deliveryAgent && (
              <InfoCard title="Assigned Delivery Agent" icon="fa-user-tie">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-3">
                    <InfoRow label="Agent Name" value={delivery.deliveryAgent.user?.name} />
                    <InfoRow label="Contact" value={delivery.deliveryAgent.user?.phone} />
                  </div>
                  <div className="space-y-3">
                    <InfoRow label="Vehicle" value={delivery.deliveryAgent.vehicle_name} />
                    <InfoRow label="Vehicle Number" value={delivery.deliveryAgent.vehicle_number} />
                  </div>
                </div>
              </InfoCard>
            )}

            {/* Live Map */}
            {agentId && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <i className="fa fa-map-marked-alt mr-2 text-gray-600"></i>
                  Live Tracking
                </h3>
                <div className="rounded-lg overflow-hidden border border-gray-200">
                  <AdminLiveMap agentId={agentId} />
                </div>
              </div>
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

              {/* Package Images */}
              {delivery.packageImages?.length > 0 && (
                <ImageSection 
                  title="Package Images" 
                  icon="fa-box"
                  images={delivery.packageImages.map((img, index) => ({
                    src: img.image,
                    label: `Package Image ${index + 1}`,
                    bgColor: "bg-purple-50 border-purple-200"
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

export default DeliverySenderDetail;
