// // src/pages/car/view/[id].tsx

// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";
// import BookingsTable from "@/components/tables/bookingDetailsTable";

// const CarDetail = () => {
//   const router = useRouter();
//   const { id } = router.query;

//   // Normalize id → string | null
//   const carId = Array.isArray(id) ? id[0] : id ?? null;

//   const [car, setCar] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [statusUI, setStatusUI] = useState<React.ReactNode>(null);
//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   // Status map: label and colors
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

//   useEffect(() => {
//     if (carId) {
//       setLoading(true);
//       axiosInstance
//         .get(`/admin/cars/view/${carId}`)
//         .then((res) => {
//           if (res.data && res.data.data) {
//             setCar(res.data.data);

//             // Set styled statusUI from fetched status
//             const rawStatus = res.data.data.status?.toLowerCase() || "";
//             const current = statusMap[rawStatus];
//             const displayStatus = current ? current.label : "Unknown";
//             const statusColor = current
//               ? current.color
//               : "text-gray-600 bg-gray-200";

//             setStatusUI(
//               <button
//                 onClick={() => handleStatusClick(res.data.data)}
//                 className={`px-2 py-1 rounded text-sm font-semibold cursor-pointer ${statusColor}`}
//                 style={{ minWidth: "100px", lineHeight: "16px" }}
//               >
//                 {displayStatus}
//               </button>
//             );
//           } else {
//             setCar(null);
//             setStatusUI(null);
//           }
//           setLoading(false);
//         })
//         .catch((error) => {
//           console.error("API error:", error);
//           setCar(null);
//           setStatusUI(null);
//           setLoading(false);
//         });
//     }
//   }, [carId]);

//   // Handle status button click - toggle or custom action
//   const handleStatusClick = (carParam: any) => {
//     if (!carParam) return;
//     const currentStatus = carParam.status?.toLowerCase() || "";
//     if (currentStatus === "pending") {
//       handleStatusChange("active");
//     } else {
//       toast.info("Status change not allowed from current state.");
//     }
//   };

//   const handleStatusChange = async (newStatus: string) => {
//     if (!car) return;
//     try {
//       await axiosInstance.post(`/admin/cars/change-status`, {
//         id: car.id,
//         status: newStatus,
//       });
//       toast.success(`Status changed to ${newStatus}`);

//       // Update local car and statusUI to reflect new status
//       setCar((prev: any) => ({ ...prev, status: newStatus }));

//       const current = statusMap[newStatus.toLowerCase()];
//       const displayStatus = current ? current.label : "Unknown";
//       const statusColor = current ? current.color : "text-gray-600 bg-gray-200";

//       setStatusUI(
//         <button
//           onClick={() => handleStatusClick({ ...car, status: newStatus })}
//           className={`px-2 py-1 rounded text-sm font-semibold cursor-pointer ${statusColor}`}
//           style={{ minWidth: "100px", lineHeight: "16px" }}
//         >
//           {displayStatus}
//         </button>
//       );
//     } catch (error: any) {
//       console.error(
//         "Failed to update status:",
//         error?.response?.data || error.message
//       );
//       toast.error("Failed to update status");
//     }
//   };

//   // Image preview handlers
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
//             Loading car details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   if (!car) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">No car found.</div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   return (
//     <ProtectedRoute>
//       <Layout>
//         <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] w-full overflow-y-auto scrollbar-hide relative mx-auto">
//           <div className="flex gap-2 grid-cols-2">
//             {/* Back button */}
//             <button
//               className="mb-4 text-lg flex items-center"
//               onClick={() => router.back()}
//             >
//               <i className="fa fa-chevron-left mr-2"></i>
//               <span>Car Details</span>
//             </button>

//             {/* Approve / Reject buttons shown only if status is pending */}
//             {car.status?.toLowerCase() === "pending" && (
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
//             {/* Car Details Table */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th colSpan={2} className="py-2 px-4">
//                     <div className="flex justify-center items-center px-4">
//                       <div className="text-lg font-semibold">Car Details</div>
//                     </div>
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Vehicle Name" value={car.vehicle_name} />
//                 <TableRow label="Description" value={car.description} />
//                 <TableRow label="Vehicle Number" value={car.vehicle_number} />
//                 <TableRow label="Pickup Address" value={car.pickup_address} />
//                 <TableRow
//                   label="License Plate No."
//                   value={car.license_plate_no}
//                 />
//                 <TableRow label="Car Type" value={car.CarType?.type || "-"} />
//                 <TableRow label="Status" value={statusUI} />
//                 <TableRow label="Pricing (per day)" value={`$${car.pricing}`} />
//                 <TableRow label="Model Year" value={car.model_year} />
//                 <TableRow
//                   label="Transmission Type"
//                   value={car.transmission_type}
//                 />
//                 <TableRow label="Fuel Type" value={car.fuel_type} />
//                 <TableRow
//                   label="Seating Capacity"
//                   value={car.seating_capacity}
//                 />
//                 <TableRow label="Trunk Space" value={`${car.trunk_space} lb`} />
//                 <TableRow label="Mileage" value={`${car.mileage} miles`} />
//               </tbody>
//             </table>

//             {/* Owner Details Table */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th
//                     colSpan={2}
//                     className="py-2 px-4 text-center text-lg font-semibold"
//                   >
//                     Owner Details
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Name" value={car.User?.name} />
//                 <TableRow label="Email" value={car.User?.email} />
//                 <TableRow label="Phone" value={car.User?.phone_no || "-"} />
//                 <TableRow label="Address" value={car.User?.address || "-"} />
//               </tbody>
//             </table>

//             {/* Bookings Table */}
//             {carId && <BookingsTable carId={carId} />}

//             {/* Car Images */}
//             <ImageTable
//               title="Car Images"
//               images={car.CarImages || []}
//               openPreview={openImagePreview}
//             />

//             {/* Document Images */}
//             <ImageTable
//               title="Document Images"
//               images={car.CarDocumentImages || []}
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
//                   key={img.id || index}
//                   src={img.image || img}
//                   alt={title}
//                   className="w-24 h-20 object-cover rounded border cursor-pointer transition-transform duration-300 hover:scale-105"
//                   onClick={() =>
//                     openPreview(
//                       images.map((i: any) => (i.image ? i.image : i)),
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

// export default CarDetail;



// src/pages/car/view/[id].tsx

import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";
import BookingsTable from "@/components/tables/bookingDetailsTable";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no?: string;
  address?: string;
}

interface CarType {
  type: string;
}

interface CarImage {
  id: number;
  image: string;
}

interface CarDocumentImage {
  id: number;
  image: string;
}

interface Car {
  id: number;
  vehicle_name: string;
  description: string;
  vehicle_number: string;
  pickup_address: string;
  license_plate_no: string;
  status: string;
  pricing: string;
  model_year: string;
  transmission_type: string;
  fuel_type: string;
  seating_capacity: string;
  trunk_space: string;
  mileage: string;
  createdAt: string;
  updatedAt: string;
  User: User;
  CarType: CarType;
  CarImages: CarImage[];
  CarDocumentImages: CarDocumentImage[];
}

const CarDetail = () => {
  const router = useRouter();
  const { id } = router.query;

  const carId = Array.isArray(id) ? id[0] : id ?? null;

  const [car, setCar] = useState<Car | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  // Status map: label and colors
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

  useEffect(() => {
    if (carId) {
      setLoading(true);
      axiosInstance
        .get(`/admin/cars/view/${carId}`)
        .then((res) => {
          if (res.data && res.data.data) {
            setCar(res.data.data);
          } else {
            setCar(null);
          }
          setLoading(false);
        })
        .catch((error) => {
          console.error("API error:", error);
          setCar(null);
          setLoading(false);
        });
    }
  }, [carId]);

  const handleStatusChange = async (newStatus: string) => {
    if (!car) return;
    try {
      await axiosInstance.post(`/admin/cars/change-status`, {
        id: car.id,
        status: newStatus,
      });
      toast.success(`Status changed to ${newStatus}`);

      setCar((prev) => prev ? ({ ...prev, status: newStatus }) : prev);
    } catch (error: any) {
      console.error(
        "Failed to update status:",
        error?.response?.data || error.message
      );
      toast.error("Failed to update status");
    }
  };

  // Image preview handlers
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
            Loading car details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!car) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No car found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const currentStatus = car.status && statusMap[car.status.toLowerCase()]
    ? statusMap[car.status.toLowerCase()]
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
              <span className="text-lg font-medium">Car Details</span>
            </button>
           
          </div>

          {/* Action Buttons for Pending Status */}
          {car.status?.toLowerCase() === "pending" && (
            <div className="mb-6 flex justify-center gap-4 p-4 bg-yellow-50 rounded-lg border border-yellow-200">
              <div className="flex items-center gap-4">
                <span className="text-yellow-700 font-medium">
                  <i className="fa fa-clock mr-2"></i>
                  This car is pending approval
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
            {/* Car Summary Card */}
            <div className="bg-gradient-to-r from-orange-50 to-red-50 rounded-lg border border-orange-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-car mr-2 text-orange-600"></i>
                Vehicle Summary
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
                  <span className="text-lg font-semibold text-gray-800">{car.vehicle_name}</span>
                  <span className="text-xs text-gray-500">{car.vehicle_number}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Pricing</span>
                  <span className="text-lg font-semibold text-orange-600">${car.pricing}/hr</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Capacity</span>
                  <span className="text-sm font-medium text-gray-800">{car.seating_capacity} seats</span>
                  <span className="text-xs text-gray-500">{car.trunk_space} lb trunk</span>
                </div>
              </div>
              {car.description && (
                <div className="mt-4 p-3 bg-white rounded-lg border">
                  <span className="text-sm font-medium text-gray-600">Description:</span>
                  <p className="text-sm text-gray-800 mt-1">{car.description}</p>
                </div>
              )}
              <div className="mt-4 flex items-center text-sm text-gray-500">
                <i className="fa fa-map-marker-alt mr-1"></i>
                Pickup: {car.pickup_address}
              </div>
            </div>

            {/* Vehicle Specifications */}
            <InfoCard title="Vehicle Specifications" icon="fa-cogs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Basic Information</h4>
                  <InfoRow label="Vehicle Name" value={car.vehicle_name} />
                  <InfoRow label="Vehicle Number" value={car.vehicle_number} />
                  <InfoRow label="License Plate" value={car.license_plate_no} />
                  <InfoRow label="Car Type" value={car.CarType?.type} />
                  <InfoRow label="Model Year" value={car.model_year} />
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Technical Specifications</h4>
                  <InfoRow label="Transmission" value={car.transmission_type} />
                  <InfoRow label="Fuel Type" value={car.fuel_type} />
                  <InfoRow label="Seating Capacity" value={`${car.seating_capacity} passengers`} />
                  <InfoRow label="Trunk Space" value={`${car.trunk_space} lbs`} />
                  <InfoRow label="Mileage" value={`${car.mileage} miles`} />
                </div>
              </div>
            </InfoCard>

            {/* Owner Information */}
            <InfoCard title="Owner Information" icon="fa-user">
              <InfoRow label="Name" value={car.User?.name} />
              <InfoRow label="Email" value={car.User?.email} />
              <InfoRow label="Phone" value={car.User?.phone_no} />
              <InfoRow label="Address" value={car.User?.address} />
            </InfoCard>

            {/* Bookings History */}
            {carId && (
              <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <i className="fa fa-calendar-alt mr-2 text-gray-600"></i>
                  Booking History
                </h3>
                <BookingsTable carId={carId} />
              </div>
            )}

            {/* Images Section */}
            <div className="space-y-6">
              {/* Car Images */}
              {car.CarImages?.length > 0 && (
                <ImageSection 
                  title="Car Images" 
                  icon="fa-images"
                  images={car.CarImages.map((img, index) => ({
                    src: img.image,
                    label: `Car Image ${index + 1}`,
                    bgColor: "bg-orange-50 border-orange-200"
                  }))}
                  openImagePreview={openImagePreview}
                />
              )}

              {/* Document Images */}
              {car.CarDocumentImages?.length > 0 && (
                <ImageSection 
                  title="Document Images" 
                  icon="fa-file-alt"
                  images={car.CarDocumentImages.map((img, index) => ({
                    src: img.image,
                    label: `Document ${index + 1}`,
                    bgColor: "bg-blue-50 border-blue-200"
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

export default CarDetail;
