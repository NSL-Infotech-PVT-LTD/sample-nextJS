// import React, { useEffect, useRef, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { toast } from "react-toastify";
// import { io, Socket } from "socket.io-client";

// const SOCKET_SERVER_URL =
//   process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "http://localhost:3001";
// const GOOGLE_MAPS_API_KEY =
//   process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
//   "AIzaSyCXMuFC8Hu6WSEHN-HO94D3CXLkaJbuqqs";
// const ADMIN_JWT_TOKEN =
//   typeof window !== "undefined" ? localStorage.getItem("token") : null;

// const CarBookingDetail = () => {
//   const router = useRouter();
//   const { id } = router.query;
//   const bookingId = Array.isArray(id) ? id[0] : id ?? null;

//   const [booking, setBooking] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [previewImages, setPreviewImages] = useState<string[]>([]);
//   const [currentIndex, setCurrentIndex] = useState<number>(0);
//   const [showModal, setShowModal] = useState<boolean>(false);

//   useEffect(() => {
//     if (bookingId) {
//       axiosInstance
//         .get(`/admin/car-booking/details/${bookingId}`)
//         .then((res) => {
//           if (res.data?.data) setBooking(res.data.data);
//           else setBooking(null);
//           setLoading(false);
//         })
//         .catch((err) => {
//           console.error("API error:", err);
//           toast.error("Failed to load booking details");
//           setLoading(false);
//         });
//     }
//   }, [bookingId]);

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

//   // --- New: Live Map Section ---

//   const AdminLiveMap: React.FC = () => {
//     const mapRef = useRef<google.maps.Map | null>(null);
//     const markersRef = useRef<Map<number, google.maps.Marker>>(new Map());
//     const mapContainerRef = useRef<HTMLDivElement>(null);
//     const [mapLoaded, setMapLoaded] = useState(false);

//     // Load Google Maps JS API
//     useEffect(() => {
//       if (!window.google) {
//         if (!GOOGLE_MAPS_API_KEY) {
//           console.error(
//             "Google Maps API key is missing. Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your environment variables."
//           );
//           return;
//         }
//         const script = document.createElement("script");
//         script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
//         script.async = true;
//         script.onload = () => setMapLoaded(true);
//         document.head.appendChild(script);
//       } else {
//         setMapLoaded(true);
//       }
//     }, []);

//     // Initialize map after script load
//     useEffect(() => {
//       if (mapLoaded && mapContainerRef.current && !mapRef.current) {
//         mapRef.current = new window.google.maps.Map(mapContainerRef.current, {
//           center: { lat: 20, lng: 77 },
//           zoom: 5,
//         });
//       }
//     }, [mapLoaded]);

//     // Setup socket connection and listener
//     useEffect(() => {
//       if (!mapLoaded) return;

//       if (!ADMIN_JWT_TOKEN) {
//         console.error(
//           "Admin JWT token is missing. Please ensure you are logged in."
//         );
//         return;
//       }

//       const socketClient = io(SOCKET_SERVER_URL + "/admin", {
//         auth: { token: ADMIN_JWT_TOKEN },
//         transports: ["websocket"],
//         reconnection: true,
//       });

//       socketClient.on("connect", () => {
//         console.log("Admin socket connected");
//         if (bookingId) {
//           socketClient.emit("trackEntity", String(bookingId));
//         }
//       });

//       socketClient.on("connect_error", (error) => {
//         console.error("Socket connection error:", error);
//       });

//       socketClient.on("locationUpdate", (payload) => {
//         if (!mapRef.current) return;
//         if (!payload?.lat || !payload?.lng) return;
//         const position = new window.google.maps.LatLng(
//           payload.lat,
//           payload.lng
//         );
//         const key = Number(payload.agentId || payload.entityId || 0);
//         let marker = markersRef.current.get(key);

//         if (marker) {
//           marker.setPosition(position);
//         } else {
//           marker = new window.google.maps.Marker({
//             position,
//             map: mapRef.current,
//             title: `Agent ${key}`,
//             icon: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
//           });
//           markersRef.current.set(key, marker);
//         }

//         // Optional: center/zoom the map on first update
//         const currZoom = mapRef.current.getZoom() || 5;
//         if (currZoom < 12) {
//           mapRef.current.setZoom(12);
//         }
//         mapRef.current.panTo(position);
//       });

//       return () => {
//         socketClient.disconnect();
//       };
//     }, [mapLoaded, bookingId]);

//     return (
//       <div>
//         <h3 className="text-lg font-semibold mb-4">Live Agent Locations</h3>
//         <div
//           ref={mapContainerRef}
//           style={{ height: "400px", width: "100%", borderRadius: 8 }}
//           className="mb-8"
//         />
//       </div>
//     );
//   };

//   if (loading) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-gray-600">
//             Loading booking details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   if (!booking) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">No booking found.</div>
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
//             <span>Booking Details</span>
//           </button>

//           <div className="mx-auto max-w-[900px] space-y-8">
//             {/* Booking User Details (the renter) */}
//             {booking.User && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th
//                       colSpan={2}
//                       className="py-2 px-4 text-center text-lg font-semibold"
//                     >
//                       Booking User Information
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow label="Name" value={booking.User.name} />
//                   <TableRow label="Email" value={booking.User.email} />
//                   <TableRow
//                     label="Phone"
//                     value={booking.User.phone_no || "-"}
//                   />
//                 </tbody>
//               </table>
//             )}

//             {/* Booking Details Table */}
//             <table className="w-full text-sm text-left mb-8 border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th
//                     colSpan={2}
//                     className="py-2 px-4 text-center text-lg font-semibold"
//                   >
//                     Booking Information
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Pickup Date/Time"
//                   value={booking.pickup_datetime}
//                 />
//                 <TableRow
//                   label="Drop Date/Time"
//                   value={booking.drop_datetime}
//                 />
//                 <TableRow
//                   label="Extension Drop Date"
//                   value={booking.extension_drop_datetime}
//                 />
//                 <TableRow label="Pickup Address" value={booking.address_name} />
//                 <TableRow
//                   label="Driving License No."
//                   value={booking.driving_license_no}
//                 />
//                 <TableRow
//                   label="Rental Price"
//                   value={`$${booking.rental_price}`}
//                 />
//                 <TableRow
//                   label="Security Deposit"
//                   value={`$${booking.security_deposit}`}
//                 />
//                 <TableRow
//                   label="Total Payment"
//                   value={`$${booking.payment_price}`}
//                 />
//                 <TableRow
//                   label="Payment Status (Rental)"
//                   value={booking.rental_payment_status}
//                 />
//                 <TableRow
//                   label="Payment Status (Security)"
//                   value={booking.security_payment_status}
//                 />
//                 <TableRow
//                   label="Payment Status (Advance)"
//                   value={booking.advance_rental_payment_status}
//                 />
//               </tbody>
//             </table>

//             {/* ----- LIVE MAP SECTION (New) ----- */}
//             <AdminLiveMap />

//             {/* Remaining booking details as before */}

//             {/* Car Owner Details (comes from booking.Car.User) */}
//             {booking.Car?.User && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th
//                       colSpan={2}
//                       className="py-2 px-4 text-center text-lg font-semibold"
//                     >
//                       Car Owner Information
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow label="Name" value={booking.Car.User.name} />
//                   <TableRow label="Email" value={booking.Car.User.email} />
//                   <TableRow
//                     label="Phone"
//                     value={booking.Car.User.phone_no || "-"}
//                   />
//                 </tbody>
//               </table>
//             )}
//             {/* Car Details */}
//             {booking.Car && (
//               <table className="w-full text-sm text-left mb-8 border border-gray-300">
//                 <thead>
//                   <tr className="bg-gray-300 text-gray-700">
//                     <th
//                       colSpan={2}
//                       className="py-2 px-4 text-center text-lg font-semibold"
//                     >
//                       Car Information
//                     </th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   <TableRow
//                     label="Vehicle Name"
//                     value={booking.Car.vehicle_name}
//                   />
//                   <TableRow
//                     label="Vehicle Number"
//                     value={booking.Car.vehicle_number}
//                   />
//                   <TableRow
//                     label="License Plate No."
//                     value={booking.Car.license_plate_no}
//                   />
//                   <TableRow
//                     label="Car Type"
//                     value={booking.Car.CarType?.type}
//                   />
//                   <TableRow label="Pricing" value={`$${booking.Car.pricing}`} />
//                   <TableRow
//                     label="Transmission"
//                     value={booking.Car.transmission_type}
//                   />
//                   <TableRow label="Fuel Type" value={booking.Car.fuel_type} />
//                   <TableRow
//                     label="Seating Capacity"
//                     value={booking.Car.seating_capacity}
//                   />
//                   <TableRow
//                     label="Mileage"
//                     value={`${booking.Car.mileage} miles`}
//                   />
//                 </tbody>
//               </table>
//             )}

//             {/* Images Tables (Car, Documents, Booking Docs) - unchanged */}
//             <ImageTable
//               title="Car Images"
//               images={booking.Car?.CarImages || []}
//               openPreview={openImagePreview}
//             />
//             <ImageTable
//               title="Document Images"
//               images={booking.Car?.CarDocumentImages || []}
//               openPreview={openImagePreview}
//             />
//             <ImageTable
//               title="Booking Document Images"
//               images={booking.CarBookingDocumentImages || []}
//               openPreview={openImagePreview}
//             />

//             {/* Image Modal code unchanged */}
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
//     <td className="py-2 px-4 font-medium text-left text-gray-600 bg-gray-50 w-1/3">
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

// export default CarBookingDetail;


import React, { useEffect, useRef, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import { format, formatDistanceStrict } from "date-fns";
import { io, Socket } from "socket.io-client";

const SOCKET_SERVER_URL =
  process.env.NEXT_PUBLIC_SOCKET_SERVER_URL || "http://localhost:3001";
const GOOGLE_MAPS_API_KEY =
  process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY ||
  "AIzaSyCXMuFC8Hu6WSEHN-HO94D3CXLkaJbuqqs";
const ADMIN_JWT_TOKEN =
  typeof window !== "undefined" ? localStorage.getItem("token") : null;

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

interface Car {
  id: number;
  vehicle_name: string;
  vehicle_number: string;
  license_plate_no: string;
  pricing: string;
  transmission_type: string;
  fuel_type: string;
  seating_capacity: string;
  mileage: string;
  User: User;
  CarType: CarType;
  CarImages: CarImage[];
  CarDocumentImages: CarImage[];
}

interface Booking {
  id: number;
  pickup_datetime: string;
  drop_datetime: string;
  extension_drop_datetime?: string;
  address_name: string;
  driving_license_no: string;
  rental_price: string;
  security_deposit: string;
  payment_price: string;
  rental_payment_status: string;
  security_payment_status: string;
  advance_rental_payment_status: string;
  createdAt: string;
  User: User;
  Car: Car;
  CarBookingDocumentImages: CarImage[];
}

const CarBookingDetail = () => {
  const router = useRouter();
  const { id } = router.query;
  const bookingId = Array.isArray(id) ? id[0] : id ?? null;

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  useEffect(() => {
    if (bookingId) {
      axiosInstance
        .get(`/admin/car-booking/details/${bookingId}`)
        .then((res) => {
          if (res.data?.data) setBooking(res.data.data);
          else setBooking(null);
          setLoading(false);
        })
        .catch((err) => {
          console.error("API error:", err);
          toast.error("Failed to load booking details");
          setLoading(false);
        });
    }
  }, [bookingId]);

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

  // Get payment status styling
  const getPaymentStatusStyle = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || "";
    switch (normalizedStatus) {
      case "paid":
      case "completed":
        return "text-green-700 bg-green-100 border-green-200";
      case "pending":
        return "text-yellow-700 bg-yellow-100 border-yellow-200";
      case "failed":
      case "cancelled":
        return "text-red-700 bg-red-100 border-red-200";
      default:
        return "text-gray-700 bg-gray-100 border-gray-200";
    }
  };

  // --- Live Map Component ---
  const AdminLiveMap: React.FC = () => {
    const mapRef = useRef<google.maps.Map | null>(null);
    const markersRef = useRef<Map<number, google.maps.Marker>>(new Map());
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const [mapLoaded, setMapLoaded] = useState(false);

    // Load Google Maps JS API
    useEffect(() => {
      if (!window.google) {
        if (!GOOGLE_MAPS_API_KEY) {
          console.error(
            "Google Maps API key is missing. Please set NEXT_PUBLIC_GOOGLE_MAPS_API_KEY in your environment variables."
          );
          return;
        }
        const script = document.createElement("script");
        script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}`;
        script.async = true;
        script.onload = () => setMapLoaded(true);
        document.head.appendChild(script);
      } else {
        setMapLoaded(true);
      }
    }, []);

    // Initialize map after script load
    useEffect(() => {
      if (mapLoaded && mapContainerRef.current && !mapRef.current) {
        mapRef.current = new window.google.maps.Map(mapContainerRef.current, {
          center: { lat: 20, lng: 77 },
          zoom: 5,
        });
      }
    }, [mapLoaded]);

    // Setup socket connection and listener
    useEffect(() => {
      if (!mapLoaded) return;

      if (!ADMIN_JWT_TOKEN) {
        console.error(
          "Admin JWT token is missing. Please ensure you are logged in."
        );
        return;
      }

      const socketClient = io(SOCKET_SERVER_URL + "/admin", {
        auth: { token: ADMIN_JWT_TOKEN },
        transports: ["websocket"],
        reconnection: true,
      });

      socketClient.on("connect", () => {
        console.log("Admin socket connected");
        if (bookingId) {
          socketClient.emit("trackEntity", String(bookingId));
        }
      });

      socketClient.on("connect_error", (error) => {
        console.error("Socket connection error:", error);
      });

      socketClient.on("locationUpdate", (payload) => {
        if (!mapRef.current) return;
        if (!payload?.lat || !payload?.lng) return;
        const position = new window.google.maps.LatLng(
          payload.lat,
          payload.lng
        );
        const key = Number(payload.agentId || payload.entityId || 0);
        let marker = markersRef.current.get(key);

        if (marker) {
          marker.setPosition(position);
        } else {
          marker = new window.google.maps.Marker({
            position,
            map: mapRef.current,
            title: `Agent ${key}`,
            icon: "https://maps.google.com/mapfiles/ms/icons/blue-dot.png",
          });
          markersRef.current.set(key, marker);
        }

        const currZoom = mapRef.current.getZoom() || 5;
        if (currZoom < 12) {
          mapRef.current.setZoom(12);
        }
        mapRef.current.panTo(position);
      });

      return () => {
        socketClient.disconnect();
      };
    }, [mapLoaded, bookingId]);

    return (
      <div
        ref={mapContainerRef}
        style={{ height: "400px", width: "100%" }}
        className="rounded-lg border border-gray-200 shadow-sm"
      />
    );
  };

  if (loading) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-gray-600">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            Loading booking details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!booking) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No booking found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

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
              <span className="text-lg font-medium">Car Booking Details</span>
            </button>
           
          </div>

          <div className="max-w-[900px] mx-auto space-y-6">
            {/* Booking Summary Card */}
            <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-lg border border-teal-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-calendar-check mr-2 text-teal-600"></i>
                Booking Summary
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Rental Price</span>
                  <span className="text-lg font-semibold text-teal-600">${booking.rental_price}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Security Deposit</span>
                  <span className="text-lg font-semibold text-gray-800">${booking.security_deposit}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Total Payment</span>
                  <span className="text-lg font-semibold text-teal-600">${booking.payment_price}</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-sm text-gray-600">Booked</span>
                  <span className="text-sm font-medium text-gray-800">
                    {formatDistanceStrict(new Date(booking.createdAt), new Date(), { addSuffix: true })}
                  </span>
                </div>
              </div>
              
              {/* Rental Period */}
              <div className="mt-4 p-4 bg-white rounded-lg border">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Rental Period</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center">
                    <i className="fa fa-play text-green-600 mr-2"></i>
                    <div>
                      <div className="text-sm font-medium">Pickup</div>
                      <div className="text-xs text-gray-600">{booking.pickup_datetime}</div>
                    </div>
                  </div>
                  <div className="flex items-center">
                    <i className="fa fa-stop text-red-600 mr-2"></i>
                    <div>
                      <div className="text-sm font-medium">Drop-off</div>
                      <div className="text-xs text-gray-600">{booking.drop_datetime}</div>
                    </div>
                  </div>
                </div>
                {booking.extension_drop_datetime && (
                  <div className="mt-2 flex items-center">
                    <i className="fa fa-clock text-orange-600 mr-2"></i>
                    <div>
                      <div className="text-sm font-medium">Extended Until</div>
                      <div className="text-xs text-gray-600">{booking.extension_drop_datetime}</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Payment Status */}
              <div className="mt-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-2">Payment Status</h4>
                <div className="flex flex-wrap gap-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPaymentStatusStyle(booking.rental_payment_status)}`}>
                    Rental: {booking.rental_payment_status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPaymentStatusStyle(booking.security_payment_status)}`}>
                    Security: {booking.security_payment_status}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getPaymentStatusStyle(booking.advance_rental_payment_status)}`}>
                    Advance: {booking.advance_rental_payment_status}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center text-sm text-gray-500">
                <i className="fa fa-map-marker-alt mr-1"></i>
                Pickup: {booking.address_name}
              </div>
            </div>

            {/* Participants Information */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Booking User */}
              {booking.User && (
                <InfoCard title="Booking User" icon="fa-user">
                  <InfoRow label="Name" value={booking.User.name} />
                  <InfoRow label="Email" value={booking.User.email} />
                  <InfoRow label="Phone" value={booking.User.phone_no} />
                  <InfoRow label="License No." value={booking.driving_license_no} />
                </InfoCard>
              )}

              {/* Car Owner */}
              {booking.Car?.User && (
                <InfoCard title="Car Owner" icon="fa-user-tie">
                  <InfoRow label="Name" value={booking.Car.User.name} />
                  <InfoRow label="Email" value={booking.Car.User.email} />
                  <InfoRow label="Phone" value={booking.Car.User.phone_no} />
                  <InfoRow label="Address" value={booking.Car.User.address} />
                </InfoCard>
              )}
            </div>

            {/* Car Information */}
            {booking.Car && (
              <InfoCard title="Vehicle Information" icon="fa-car">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Vehicle Details</h4>
                    <InfoRow label="Vehicle Name" value={booking.Car.vehicle_name} />
                    <InfoRow label="Vehicle Number" value={booking.Car.vehicle_number} />
                    <InfoRow label="License Plate" value={booking.Car.license_plate_no} />
                    <InfoRow label="Car Type" value={booking.Car.CarType?.type} />
                  </div>
                  <div className="space-y-3">
                    <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Specifications</h4>
                    <InfoRow label="Daily Rate" value={`$${booking.Car.pricing}`} />
                    <InfoRow label="Transmission" value={booking.Car.transmission_type} />
                    <InfoRow label="Fuel Type" value={booking.Car.fuel_type} />
                    <InfoRow label="Seating" value={`${booking.Car.seating_capacity} passengers`} />
                    <InfoRow label="Mileage" value={`${booking.Car.mileage} miles`} />
                  </div>
                </div>
              </InfoCard>
            )}

            {/* Live Map Tracking */}
            <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-6">
              <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-map-marked-alt mr-2 text-gray-600"></i>
                Live Agent Tracking
              </h3>
              <AdminLiveMap />
            </div>

            {/* Images Section */}
            <div className="space-y-6">
              {/* Car Images */}
              {booking.Car?.CarImages?.length > 0 && (
                <ImageSection 
                  title="Car Images" 
                  icon="fa-images"
                  images={booking.Car.CarImages.map((img, index) => ({
                    src: img.image,
                    label: `Car Image ${index + 1}`,
                    bgColor: "bg-teal-50 border-teal-200"
                  }))}
                  openImagePreview={openImagePreview}
                />
              )}

              {/* Car Document Images */}
              {booking.Car?.CarDocumentImages?.length > 0 && (
                <ImageSection 
                  title="Car Document Images" 
                  icon="fa-file-alt"
                  images={booking.Car.CarDocumentImages.map((img, index) => ({
                    src: img.image,
                    label: `Car Document ${index + 1}`,
                    bgColor: "bg-blue-50 border-blue-200"
                  }))}
                  openImagePreview={openImagePreview}
                />
              )}

              {/* Booking Document Images */}
              {booking.CarBookingDocumentImages?.length > 0 && (
                <ImageSection 
                  title="Booking Document Images" 
                  icon="fa-file-contract"
                  images={booking.CarBookingDocumentImages.map((img, index) => ({
                    src: img.image,
                    label: `Booking Document ${index + 1}`,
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

export default CarBookingDetail;
