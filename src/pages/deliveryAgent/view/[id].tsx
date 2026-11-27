// // src/pages/deliveryAgent/view/[id].tsx

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";
// import DeliveryHistoryAgent from "@/components/tables/deliveryHistoryAgentTable";

// const DeliveryAgentDetail = () => {
//   const router = useRouter();
//   const { id } = router.query;

//   const [agent, setAgent] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [statusUI, setStatusUI] = useState<React.ReactNode>(null);

//   // Image preview state
//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   // Pagination state
//   const [page, setPage] = useState(1);
//   const [perPage, setPerPage] = useState(10);

//   // Status map for display label and color styling
//   const statusMap: Record<string, { label: string; color: string }> = {
//     active: { label: "Approved", color: "text-green-600 bg-green-100" },
//     inactive: { label: "Rejected", color: "text-red-600 bg-red-100" },
//     pending: { label: "Pending", color: "text-yellow-600 bg-yellow-100" },
//     waiting: { label: "Waiting", color: "text-blue-600 bg-blue-100" },
//     document_uploaded: {
//       label: "Documents Uploaded",
//       color: "text-purple-600 bg-purple-100",
//     },
//   };

//   // Effect to fetch agent detail by ID
//   useEffect(() => {
//     if (id) {
//       setLoading(true);
//       axiosInstance
//         .get(`/admin/delivery-agent/view/${id}`)
//         .then((res) => {
//           if (res.data?.data) {
//             setAgent(res.data.data);

//             // Derive and set styled status UI on fetch
//             const rawStatus = res.data.data.status?.toLowerCase();
//             const current = rawStatus ? statusMap[rawStatus] : undefined;
//             const displayStatus = current ? current.label : "Unknown";
//             const statusColor = current
//               ? current.color
//               : "text-gray-600 bg-gray-200";

//             setStatusUI(
//               <span
//                 className={`px-2 py-1 rounded text-sm font-semibold ${statusColor}`}
//                 style={{ width: "150px", lineHeight: "16px", display: "inline-block" }}
//               >
//                 {displayStatus}
//               </span>
//             );
//           } else {
//             setAgent(null);
//             setStatusUI(null);
//           }
//           setLoading(false);
//         })
//         .catch((error) => {
//           console.error("API error:", error);
//           setAgent(null);
//           setStatusUI(null);
//           setLoading(false);
//         });
//     }
//   }, [id]);

//   // Handle status change action
//   const handleStatusChange = async (newStatus: string) => {
//     if (!agent) return;
//     try {
//       await axiosInstance.post(`/admin/delivery-agent/change-status`, {
//         id: agent.id,
//         status: newStatus,
//       });
//       toast.success(`Status changed to ${newStatus}`);

//       // Update local agent status and statusUI
//       setAgent((prev: any) => ({
//         ...prev,
//         status: newStatus,
//       }));

//       const current = statusMap[newStatus.toLowerCase()] || undefined;
//       const displayStatus = current ? current.label : "Unknown";
//       const statusColor = current
//         ? current.color
//         : "text-gray-600 bg-gray-200";

//       setStatusUI(
//         <span
//           className={`px-2 py-1 rounded text-sm font-semibold ${statusColor}`}
//           style={{ width: "150px", lineHeight: "16px", display: "inline-block" }}
//         >
//           {displayStatus}
//         </span>
//       );
//     } catch (error: any) {
//       console.error("Failed to update status:", error?.response?.data || error.message);
//       toast.error("Failed to update status");
//     }
//   };

//   // Image preview control functions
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

//   // Loading UI
//   if (loading) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-gray-600">
//             Loading delivery agent details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   // No agent found UI
//   if (!agent) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">
//             No delivery agent found.
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   const { user } = agent;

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
//               <span>Delivery Agent Details</span>
//             </button>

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
//             {/* Personal Info (from user) */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Personal Info
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Name" value={user?.name} />
//                 <TableRow label="Email" value={user?.email} />
//                 <TableRow label="Address" value={user?.address} />
//                 <TableRow label="Status" value={statusUI} />
//               </tbody>
//             </table>

//             {/* Agent Vehicle/ID Details */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Delivery Agent Vehicle & ID Info
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Vehicle Name" value={agent.vehicle_name} />
//                 <TableRow label="Vehicle Number" value={agent.vehicle_number} />
//                 <TableRow label="Model Year" value={agent.model_year} />
//                 <TableRow label="Package Weight" value={`${agent.package_weight} lb`} />
//                 <TableRow label="Car Type" value={agent.carType?.type} />
//                 <TableRow label="Govt ID Type" value={agent.govt_id_type} />
//                 <TableRow label="Govt ID Number" value={agent.govt_id_number} />
//                 <TableRow
//                   label="Is Govt ID Same"
//                   value={agent.is_govt_id_same === "1" ? "Yes" : "No"}
//                 />
//                 <TableRow label="Status" value={statusUI} />
//               </tbody>
//             </table>

//             {/* Delivery Requests History */}
//             <DeliveryHistoryAgent
//               deliveryRequests={agent.deliveryRequests || []}
//               page={page}
//               perPage={perPage}
//               setPage={setPage}
//               setPerPage={setPerPage}
//             />

//             {/* Govt ID Images */}
//             <ImageTable
//               title="Government ID Images"
//               images={[
//                 agent.govt_id_front_image,
//                 agent.govt_id_back_image,
//               ].filter(Boolean)}
//               openImagePreview={openImagePreview}
//             />

//             {/* Vehicle Images */}
//             <ImageTable
//               title="Vehicle Images"
//               images={agent.vehicleImages?.map((img: any) => img.image) || []}
//               openImagePreview={openImagePreview}
//             />

//             {/* Vehicle Document Images */}
//             <ImageTable
//               title="Vehicle Document Images"
//               images={agent.vehicleDocumentImages?.map((img: any) => img.image) || []}
//               openImagePreview={openImagePreview}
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
// }: {
//   title: string;
//   images: string[];
//   openImagePreview: (images: string[], index: number) => void;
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
//           {images.length > 0 ? (
//             <div className="flex gap-2 flex-wrap items-center justify-start">
//               {images.map((img, idx) => (
//                 <img
//                   key={idx}
//                   src={img}
//                   alt={`${title} ${idx + 1}`}
//                   className="w-32 h-24 object-cover rounded border cursor-pointer hover:scale-105 transition-transform"
//                   onClick={() => openImagePreview(images, idx)}
//                 />
//               ))}
//             </div>
//           ) : (
//             <span className="text-gray-500">No images available</span>
//           )}
//         </td>
//       </tr>
//     </tbody>
//   </table>
// );

// export default DeliveryAgentDetail;


// src/pages/deliveryAgent/view/[id].tsx

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";
import DeliveryHistoryAgent from "@/components/tables/deliveryHistoryAgentTable";

interface User {
  id: number;
  name: string;
  email: string;
  address?: string;
  status?: string;
}

interface CarType {
  type: string;
}

interface VehicleImage {
  id: number;
  image: string;
}

interface VehicleDocumentImage {
  id: number;
  image: string;
}

interface DeliveryAgent {
  id: number;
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
  createdAt: string;
  updatedAt: string;
  user: User;
  carType: CarType;
  vehicleImages: VehicleImage[];
  vehicleDocumentImages: VehicleDocumentImage[];
  deliveryRequests: any[];
}

const DeliveryAgentDetail = () => {
  const router = useRouter();
  const { id } = router.query;

  const [agent, setAgent] = useState<DeliveryAgent | null>(null);
  const [loading, setLoading] = useState(true);

  // Image preview state
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  // Pagination state
  const [page, setPage] = useState(1);
  const [perPage, setPerPage] = useState(10);

  // Status map for display label and color styling
  const statusMap: Record<string, { label: string; color: string }> = {
    active: { label: "Approved", color: "text-green-700 bg-green-100 border-green-200" },
    inactive: { label: "Rejected", color: "text-red-700 bg-red-100 border-red-200" },
    pending: { label: "Pending", color: "text-yellow-700 bg-yellow-100 border-yellow-200" },
    waiting: { label: "Waiting", color: "text-blue-700 bg-blue-100 border-blue-200" },
    document_uploaded: {
      label: "Documents Uploaded",
      color: "text-purple-700 bg-purple-100 border-purple-200",
    },
  };

  // Effect to fetch agent detail by ID
  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosInstance
        .get(`/admin/delivery-agent/view/${id}`)
        .then((res) => {
          if (res.data?.data) {
            setAgent(res.data.data);
          } else {
            setAgent(null);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error("API error:", error);
          setAgent(null);
          setLoading(false);
        });
    }
  }, [id]);

  // Handle status change action
  const handleStatusChange = async (newStatus: string) => {
    if (!agent) return;
    try {
      await axiosInstance.post(`/admin/delivery-agent/change-status`, {
        id: agent.id,
        status: newStatus,
      });
      toast.success(`Status changed to ${newStatus}`);

      // Update local agent status
      setAgent((prev) => ({
        ...prev!,
        status: newStatus,
      }));
    } catch (error: any) {
      console.error("Failed to update status:", error?.response?.data || error.message);
      toast.error("Failed to update status");
    }
  };

  // Image preview control functions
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

  // Loading UI
  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-gray-600">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading delivery agent details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  // No agent found UI
  if (!agent) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No delivery agent found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const { user } = agent;
  const currentStatus = agent.status && statusMap[agent.status.toLowerCase()]
    ? statusMap[agent.status.toLowerCase()]
    : { label: "Unknown", color: "text-gray-700 bg-gray-100 border-gray-200" };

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
              <span className="text-lg font-medium">Delivery Agent Details</span>
            </button>
            
          </div>

          {/* Action Buttons for Pending Status */}
          {agent.status?.toLowerCase() === "pending" && (
            <div className="mb-6 flex justify-center gap-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-4">
                <span className="text-yellow-700 font-medium">
                  <i className="fa fa-clock mr-2"></i>
                  This agent is pending approval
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
            <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-lg border border-indigo-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-user-tie mr-2 text-indigo-600"></i>
                Agent Summary
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Status</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${currentStatus.color} w-fit mt-1`}>
                    {currentStatus.label}
                  </span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Vehicle</span>
                  <span className="text-lg font-semibold text-gray-800">{agent.vehicle_name}</span>
                  <span className="text-xs text-gray-500">{agent.vehicle_number}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Capacity</span>
                  <span className="text-lg font-semibold text-indigo-600">{agent.package_weight} lbs</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Registered</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDistanceStrict(new Date(agent.createdAt || Date.now()), new Date(), { addSuffix: true })}
                  </span>
                </div>
              </div>
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <i className="fa fa-clock mr-1"></i>
                {format(new Date(agent.createdAt || Date.now()), "MMM dd, yyyy 'at' hh:mm a")}
              </div>
            </div>

            {/* Personal Information */}
            <InfoCard title="Personal Information" icon="fa-user">
              <InfoRow label="Name" value={user?.name} />
              <InfoRow label="Email" value={user?.email} />
              <InfoRow label="Address" value={user?.address} />
              <InfoRow 
                label="Account Status" 
                value={
                  user?.status && (
                    <span className={`px-2 py-1 rounded text-xs font-medium ${
                      user.status === 'active' ? 'bg-green-100 text-green-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {user.status?.toUpperCase()}
                    </span>
                  )
                }
              />
            </InfoCard>

            {/* Vehicle & Documentation Info */}
            <InfoCard title="Vehicle & Documentation Information" icon="fa-car">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Vehicle Details</h4>
                  <InfoRow label="Vehicle Name" value={agent.vehicle_name} />
                  <InfoRow label="Vehicle Number" value={agent.vehicle_number} />
                  <InfoRow label="Model Year" value={agent.model_year} />
                  <InfoRow label="Package Weight Capacity" value={`${agent.package_weight} lbs`} />
                  <InfoRow label="Car Type" value={agent.carType?.type} />
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">ID Information</h4>
                  <InfoRow label="Government ID Type" value={agent.govt_id_type} />
                  <InfoRow label="Government ID Number" value={agent.govt_id_number} />
                  <InfoRow
                    label="Is Government ID Same"
                    value={
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        agent.is_govt_id_same === "1" ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
                      }`}>
                        {agent.is_govt_id_same === "1" ? "Yes" : "No"}
                      </span>
                    }
                  />
                  <InfoRow 
                    label="Agent Status" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${currentStatus.color}`}>
                        {currentStatus.label}
                      </span>
                    }
                  />
                </div>
              </div>
            </InfoCard>

            {/* Delivery History */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-history mr-2 text-gray-600"></i>
                Delivery History
              </h3>
              <DeliveryHistoryAgent
                deliveryRequests={agent.deliveryRequests || []}
                page={page}
                perPage={perPage}
                setPage={setPage}
                setPerPage={setPerPage}
              />
            </div>

            {/* Images Section */}
            <div className="space-y-6">
              {/* Government ID Images */}
              <ImageSection 
                title="Government ID Images" 
                icon="fa-id-card"
                images={[
                  { 
                    src: agent.govt_id_front_image, 
                    label: "ID Front", 
                    bgColor: "bg-blue-50 border-blue-200" 
                  },
                  { 
                    src: agent.govt_id_back_image, 
                    label: "ID Back", 
                    bgColor: "bg-blue-50 border-blue-200" 
                  }
                ]}
                openImagePreview={openImagePreview}
              />

              {/* Vehicle Images */}
              {agent.vehicleImages?.length > 0 && (
                <ImageSection 
                  title="Vehicle Images" 
                  icon="fa-car"
                  images={agent.vehicleImages.map((img, index) => ({
                    src: img.image,
                    label: `Vehicle Image ${index + 1}`,
                    bgColor: "bg-green-50 border-green-200"
                  }))}
                  openImagePreview={openImagePreview}
                />
              )}

              {/* Vehicle Document Images */}
              {agent.vehicleDocumentImages?.length > 0 && (
                <ImageSection 
                  title="Vehicle Document Images" 
                  icon="fa-file-alt"
                  images={agent.vehicleDocumentImages.map((img, index) => ({
                    src: img.image,
                    label: `Document ${index + 1}`,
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


export default DeliveryAgentDetail;
