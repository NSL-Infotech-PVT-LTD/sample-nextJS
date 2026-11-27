// import React, { useEffect, useState } from "react";
// import { useRouter } from "next/router";
// import ProtectedRoute from "@/utils/protectedRoute";
// import Layout from "@/components/layouts/Layout";
// import axiosInstance from "@/utils/axiosInstance";
// import { CheckCircle2 } from "lucide-react";
// import DataTable from "react-data-table-component";
// import { useDebounce } from "@/hooks/useDebounce";
// import UserBookedCarsTable from "@/components/tables/userBookingsTable";

// // 🔹 Custom Pagination (reused everywhere)
// const CustomPagination = ({
//   rowsPerPage,
//   rowCount,
//   onChangePage,
//   currentPage,
// }: {
//   rowsPerPage: number;
//   rowCount: number;
//   onChangePage: (page: number) => void;
//   currentPage: number;
// }) => {
//   const totalPages = Math.ceil(rowCount / rowsPerPage);

//   const getVisiblePages = () => {
//     const pages: number[] = [];
//     if (totalPages <= 5) {
//       for (let i = 1; i <= totalPages; i++) pages.push(i);
//     } else {
//       const start = Math.max(1, currentPage - 2);
//       const end = Math.min(totalPages, currentPage + 2);
//       for (let i = start; i <= end; i++) pages.push(i);
//     }
//     return pages;
//   };

//   const visiblePages = getVisiblePages();

//   return (
//     <div className="flex justify-center items-center gap-2 mt-4">
//       <button
//         onClick={() => onChangePage(currentPage - 1)}
//         disabled={currentPage === 1}
//         className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 fa fa-chevron-left"
//       ></button>
//       {visiblePages.map((page) => (
//         <button
//           key={page}
//           onClick={() => onChangePage(page)}
//           className={`px-3 py-1 rounded ${
//             page === currentPage
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           {page}
//         </button>
//       ))}
//       {totalPages > 5 && currentPage + 2 < totalPages && <span>...</span>}
//       {totalPages > 5 && (
//         <button
//           onClick={() => onChangePage(totalPages)}
//           className={`px-3 py-1 rounded ${
//             currentPage === totalPages
//               ? "bg-blue-500 text-white"
//               : "bg-gray-200 hover:bg-gray-300"
//           }`}
//         >
//           {totalPages}
//         </button>
//       )}
//       <button
//         onClick={() => onChangePage(currentPage + 1)}
//         disabled={currentPage === totalPages}
//         className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300 disabled:opacity-50 fa fa-chevron-right"
//       ></button>
//     </div>
//   );
// };

// const UserDetail = () => {
//   const router = useRouter();
//   const { id } = router.query;

//   const handleViewClick = (car: any) => {
//     router.push(`/carList/view/${car.id}`);
//   };

//   const [user, setUser] = useState<any>(null);
//   const [loading, setLoading] = useState(true);

//   const [cars, setCars] = useState<any[]>([]);
//   const [carLoading, setCarLoading] = useState(false);
//   const [carTotal, setCarTotal] = useState(0);
//   const [carPage, setCarPage] = useState(1);
//   const [carPerPage, setCarPerPage] = useState(5);
//   const [carSearch, setCarSearch] = useState("");
//   const debouncedSearch = useDebounce(carSearch, 400);

//   // Fetch user
//   useEffect(() => {
//     if (id) {
//       setLoading(true);
//       axiosInstance
//         .get(`/admin/user/${id}`)
//         .then((res) => setUser(res.data?.data || null))
//         .catch(() => setUser(null))
//         .finally(() => setLoading(false));
//     }
//   }, [id]);

//   // Fetch user cars (with pagination + search)
//   useEffect(() => {
//     if (id) {
//       setCarLoading(true);
//       const start = (carPage - 1) * carPerPage;
//       axiosInstance
//         .get(`/admin/cars/list-by-user/${id}`, {
//           params: { search: debouncedSearch, start, limit: carPerPage },
//         })
//         .then((res) => {
//           setCars(res.data?.data?.cars || res.data?.data || []);
//           setCarTotal(
//             res.data?.data?.totalCount || res.data?.data?.length || 0
//           );
//         })
//         .catch(() => {
//           setCars([]);
//           setCarTotal(0);
//         })
//         .finally(() => setCarLoading(false));
//     }
//   }, [id, carPage, carPerPage, debouncedSearch]);

//   const formatValue = (value: any, isBoolean?: boolean) => {
//     if (isBoolean)
//       return value === "1" || value === 1 || value === true ? "Yes" : "No";
//     return value ?? "N/A";
//   };

//   const hasGovtID =
//     user?.govt_id_type ||
//     user?.govt_id_number ||
//     user?.govt_id_front_image ||
//     user?.govt_id_back_image;

  

//   if (loading) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-gray-600">
//             Loading user details...
//           </div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   if (!user) {
//     return (
//       <ProtectedRoute>
//         <Layout>
//           <div className="p-8 text-center text-red-600">No user found.</div>
//         </Layout>
//       </ProtectedRoute>
//     );
//   }

//   const from = (carPage - 1) * carPerPage + 1;
//   const to = Math.min(carPage * carPerPage, carTotal);

//   return (
//     <ProtectedRoute>
//       <Layout>
//         <div className="rounded-xl border bg-white shadow-lg p-6 min-h-[80vh] max-w-[1200px] w-full overflow-y-auto scrollbar-hide relative mx-auto">
//           <button
//             className="mb-4 text-lg flex items-center"
//             onClick={() => router.back()}
//           >
//             <i className="fa fa-chevron-left mr-2"></i>
//             <span>User Details</span>
//           </button>

//           <div className="mx-auto max-w-[800px] space-y-8">
//             {/* Profile Section */}
//             <table className="w-full text-sm text-left border border-gray-300">
//               <tbody>
//                 <tr className="border-b border-gray-300">
//                   <td className="py-3 px-4 flex items-center justify-between gap-4 w-full">
//                     <div className="flex items-center gap-4">
//                       <img
//                         src={user.profileimage || "/images/placeholder.png"}
//                         alt="Profile"
//                         className="w-20 h-20 object-cover rounded border"
//                       />
//                       <div className="flex flex-col text-left">
//                         <span className="text-base font-semibold text-gray-800">
//                           Name: {formatValue(user.name)}
//                         </span>
//                         <span className="text-sm text-gray-600">
//                           Email: {formatValue(user.email)}
//                         </span>
//                       </div>
//                     </div>
//                     {formatValue(user.is_verified, true) === "Yes" && (
//                       <div className="text-green-600 flex items-center gap-1 font-medium text-sm">
//                         <CheckCircle2 size={18} />
//                         Verified
//                       </div>
//                     )}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>

//             {/* Address Section */}
//             <table className="w-full text-sm text-left border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Address Information
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow label="Address" value={formatValue(user.address)} />
//               </tbody>
//             </table>

//             {/* User Details Section */}
//             <table className="rounded-xl border w-full text-sm text-left border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     User Details
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Phone No."
//                   value={formatValue(user.phone_no)}
//                 />
//                 <TableRow label="Gender" value={formatValue(user.gender)} />
//                 <TableRow label="Apple ID" value={formatValue(user.apple_id)} />
//                 <TableRow
//                   label="Google ID"
//                   value={formatValue(user.google_id)}
//                 />
//                 {/* All boolean preferences */}
//                 <TableRow
//                   label="Wants to Rent Car"
//                   value={formatValue(user.wants_to_rent_car, true)}
//                 />
//                 <TableRow
//                   label="Wants to List Car"
//                   value={formatValue(user.wants_to_list_car, true)}
//                 />
//                 <TableRow
//                   label="Wants to Deliver Package"
//                   value={formatValue(user.wants_to_deliver_package, true)}
//                 />
//                 <TableRow
//                   label="Wants to Send Package"
//                   value={formatValue(user.wants_to_send_package, true)}
//                 />
//                 <TableRow
//                   label="Wants to Deliver Package by Air"
//                   value={formatValue(
//                     user.wants_to_deliver_package_by_air,
//                     true
//                   )}
//                 />
//                 <TableRow
//                   label="Wants to Send Package by Air"
//                   value={formatValue(user.wants_to_send_package_by_air, true)}
//                 />
//                 {/* Status */}
//                 <TableRow label="Status" value={formatValue(user.status)} />
//                 <TableRow
//                   label="Is Agent Online"
//                   value={formatValue(user.is_agent_online, true)}
//                 />
//                 <TableRow
//                   label="Is On Delivery"
//                   value={formatValue(user.is_on_delivery, true)}
//                 />
//               </tbody>
//             </table>
//             {/* Stripe Section */}
//             <table className="w-full text-sm text-left border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Stripe Information
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Stripe Account ID"
//                   value={formatValue(user.stripe_account_id)}
//                 />
//                 <TableRow
//                   label="Stripe Customer ID"
//                   value={formatValue(user.stripe_customer_id)}
//                 />
//                 <TableRow
//                   label="Stripe Account Status"
//                   value={formatValue(user.stripe_account_status)}
//                 />
//                 <TableRow
//                   label="Car Listing Stripe Account ID"
//                   value={formatValue(user.car_listing_stripe_account_id)}
//                 />
//                 <TableRow
//                   label="Car Listing Stripe Status"
//                   value={formatValue(user.car_listing_stripe_account_status)}
//                 />
//                 <TableRow
//                   label="Carrier Delivery Stripe Account ID"
//                   value={formatValue(user.carrier_delivery_stripe_account_id)}
//                 />
//                 <TableRow
//                   label="Carrier Delivery Stripe Status"
//                   value={formatValue(
//                     user.carrier_delivery_stripe_account_status
//                   )}
//                 />
//               </tbody>
//             </table>

//             {/* Govt ID Section */}
//             <table className="w-full text-sm text-left border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Government ID Information
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {!hasGovtID ? (
//                   <tr>
//                     <td className="py-3 px-4 text-gray-500" colSpan={2}>
//                       N/A
//                     </td>
//                   </tr>
//                 ) : (
//                   <>
//                     <TableRow
//                       label="Govt ID Type"
//                       value={formatValue(user.govt_id_type)}
//                     />
//                     <TableRow
//                       label="Govt ID Number"
//                       value={formatValue(user.govt_id_number)}
//                     />
//                     <tr className="border-b border-gray-200 align-top">
//                       <td className="py-2 px-4 font-medium text-gray-600 bg-gray-50 w-1/3">
//                         Govt ID Front Image
//                       </td>
//                       <td className="py-2 px-4">
//                         {user.govt_id_front_image ? (
//                           <img
//                             src={user.govt_id_front_image}
//                             alt="Front"
//                             className="w-32 h-24 object-cover rounded border"
//                           />
//                         ) : (
//                           "N/A"
//                         )}
//                       </td>
//                     </tr>
//                     <tr className="border-b border-gray-200 align-top">
//                       <td className="py-2 px-4 font-medium text-gray-600 bg-gray-50 w-1/3">
//                         Govt ID Back Image
//                       </td>
//                       <td className="py-2 px-4">
//                         {user.govt_id_back_image ? (
//                           <img
//                             src={user.govt_id_back_image}
//                             alt="Back"
//                             className="w-32 h-24 object-cover rounded border"
//                           />
//                         ) : (
//                           "N/A"
//                         )}
//                       </td>
//                     </tr>
//                   </>
//                 )}
//               </tbody>
//             </table>

//             {/* Passport Section */}
//             <table className="w-full text-sm text-left border border-gray-300">
//               <thead>
//                 <tr className="bg-gray-300 text-gray-700">
//                   <th className="py-2 px-4" colSpan={2}>
//                     Passport Information
//                   </th>
//                 </tr>
//               </thead>
//               <tbody>
//                 <TableRow
//                   label="Passport Number"
//                   value={formatValue(user.passport_number)}
//                 />
//                 <tr className="border-b border-gray-200 align-top">
//                   <td className="py-2 px-4 font-medium text-gray-600 bg-gray-50 w-1/3">
//                     Passport Front Image
//                   </td>
//                   <td className="py-2 px-4">
//                     {user.passport_front_image ? (
//                       <img
//                         src={user.passport_front_image}
//                         alt="Passport Front"
//                         className="w-32 h-24 object-cover rounded border"
//                       />
//                     ) : (
//                       "N/A"
//                     )}
//                   </td>
//                 </tr>
//                 <tr className="border-b border-gray-200 align-top">
//                   <td className="py-2 px-4 font-medium text-gray-600 bg-gray-50 w-1/3">
//                     Passport Back Image
//                   </td>
//                   <td className="py-2 px-4">
//                     {user.passport_back_image ? (
//                       <img
//                         src={user.passport_back_image}
//                         alt="Passport Back"
//                         className="w-32 h-24 object-cover rounded border"
//                       />
//                     ) : (
//                       "N/A"
//                     )}
//                   </td>
//                 </tr>
//               </tbody>
//             </table>

            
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
//     <td className="py-2 px-4 text-left">{value}</td>
//   </tr>
// );
// export default UserDetail;


import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import axiosInstance from "@/utils/axiosInstance";
import { CheckCircle2 } from "lucide-react";
import { format, formatDistanceStrict } from "date-fns";

interface User {
  id: number;
  name: string;
  email: string;
  phone_no?: string;
  address?: string;
  profileimage?: string;
  is_verified: boolean | string | number;
  gender?: string;
  apple_id?: string;
  google_id?: string;
  wants_to_rent_car: boolean | string | number;
  wants_to_list_car: boolean | string | number;
  wants_to_deliver_package: boolean | string | number;
  wants_to_send_package: boolean | string | number;
  wants_to_deliver_package_by_air: boolean | string | number;
  wants_to_send_package_by_air: boolean | string | number;
  status: string;
  is_agent_online: boolean | string | number;
  is_on_delivery: boolean | string | number;
  stripe_account_id?: string;
  stripe_customer_id?: string;
  stripe_account_status?: string;
  car_listing_stripe_account_id?: string;
  car_listing_stripe_account_status?: string;
  carrier_delivery_stripe_account_id?: string;
  carrier_delivery_stripe_account_status?: string;
  govt_id_type?: string;
  govt_id_number?: string;
  govt_id_front_image?: string;
  govt_id_back_image?: string;
  passport_number?: string;
  passport_front_image?: string;
  passport_back_image?: string;
  createdAt: string;
  updatedAt: string;
}

const UserDetail = () => {
  const router = useRouter();
  const { id } = router.query;

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [previewImages, setPreviewImages] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showModal, setShowModal] = useState<boolean>(false);

  // Fetch user
  useEffect(() => {
    if (id) {
      setLoading(true);
      axiosInstance
        .get(`/admin/user/${id}`)
        .then((res) => setUser(res.data?.data || null))
        .catch(() => setUser(null))
        .finally(() => setLoading(false));
    }
  }, [id]);

  const formatValue = (value: any, isBoolean?: boolean) => {
    if (isBoolean)
      return value === "1" || value === 1 || value === true ? "Yes" : "No";
    return value ?? "N/A";
  };

  const getBooleanStyle = (value: any) => {
    const isTrue = value === "1" || value === 1 || value === true;
    return isTrue 
      ? "text-green-700 bg-green-100 border-green-200" 
      : "text-red-700 bg-red-100 border-red-200";
  };

  const getStatusStyle = (status: string) => {
    const normalizedStatus = status?.toLowerCase() || "";
    switch (normalizedStatus) {
      case "active":
        return "text-green-700 bg-green-100 border-green-200";
      case "inactive":
        return "text-red-700 bg-red-100 border-red-200";
      case "pending":
        return "text-yellow-700 bg-yellow-100 border-yellow-200";
      default:
        return "text-gray-700 bg-gray-100 border-gray-200";
    }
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
            Loading user details...
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  if (!user) {
    return (
      <ProtectedRoute>
        <Layout>
          <div className="p-8 text-center text-red-600">
            <i className="fa fa-exclamation-circle text-4xl mb-4"></i>
            <div>No user found.</div>
          </div>
        </Layout>
      </ProtectedRoute>
    );
  }

  const hasGovtID = user.govt_id_type || user.govt_id_number || user.govt_id_front_image || user.govt_id_back_image;
  const hasPassport = user.passport_number || user.passport_front_image || user.passport_back_image;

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
              <span className="text-lg font-medium">User Details</span>
            </button>
           
          </div>

          <div className="max-w-[900px] mx-auto space-y-6">
            {/* User Profile Summary */}
            <div className="bg-gradient-to-r from-violet-50 to-purple-50 rounded-lg border border-violet-200 p-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4 flex items-center">
                <i className="fa fa-user mr-2 text-violet-600"></i>
                User Profile
              </h2>
              <div className="flex items-start gap-6">
                <div className="flex-shrink-0">
                  <img
                    src={user.profileimage || "/images/placeholder.png"}
                    alt="Profile"
                    className="w-24 h-24 object-cover rounded-full border-4 border-white shadow-lg"
                  />
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-semibold text-gray-800">{user.name}</span>
                      {formatValue(user.is_verified, true) === "Yes" && (
                        <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          <CheckCircle2 size={14} />
                          Verified
                        </div>
                      )}
                    </div>
                    <div className="text-sm text-gray-600">{user.email}</div>
                    <div className="text-sm text-gray-600">
                      <i className="fa fa-phone mr-1"></i>
                      {formatValue(user.phone_no)}
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-600">Status:</span>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusStyle(user.status)}`}>
                        {user.status?.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      <i className="fa fa-calendar mr-1"></i>
                      Joined {formatDistanceStrict(new Date(user.createdAt), new Date(), { addSuffix: true })}
                    </div>
                    <div className="text-sm text-gray-600">Gender: {formatValue(user.gender)}</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact & Address Information */}
            <InfoCard title="Contact & Address Information" icon="fa-address-card">
              <InfoRow label="Email Address" value={user.email} />
              <InfoRow label="Phone Number" value={formatValue(user.phone_no)} />
              <InfoRow label="Address" value={formatValue(user.address)} />
              <InfoRow label="Apple ID" value={formatValue(user.apple_id)} />
              <InfoRow label="Google ID" value={formatValue(user.google_id)} />
            </InfoCard>

            {/* User Activity Preferences */}
            <InfoCard title="Activity Preferences" icon="fa-cogs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Car Services</h4>
                  <InfoRow 
                    label="Wants to Rent Car" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_rent_car)}`}>
                        {formatValue(user.wants_to_rent_car, true)}
                      </span>
                    }
                  />
                  <InfoRow 
                    label="Wants to List Car" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_list_car)}`}>
                        {formatValue(user.wants_to_list_car, true)}
                      </span>
                    }
                  />
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Delivery Services</h4>
                  <InfoRow 
                    label="Package Delivery" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_deliver_package)}`}>
                        {formatValue(user.wants_to_deliver_package, true)}
                      </span>
                    }
                  />
                  <InfoRow 
                    label="Package Sending" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_send_package)}`}>
                        {formatValue(user.wants_to_send_package, true)}
                      </span>
                    }
                  />
                  <InfoRow 
                    label="Air Delivery" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_deliver_package_by_air)}`}>
                        {formatValue(user.wants_to_deliver_package_by_air, true)}
                      </span>
                    }
                  />
                  <InfoRow 
                    label="Air Sending" 
                    value={
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.wants_to_send_package_by_air)}`}>
                        {formatValue(user.wants_to_send_package_by_air, true)}
                      </span>
                    }
                  />
                </div>
              </div>
              
              {/* Agent Status */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <h4 className="text-sm font-semibold text-gray-700 mb-3">Agent Status</h4>
                <div className="flex flex-wrap gap-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.is_agent_online)}`}>
                    <i className="fa fa-circle mr-1"></i>
                    {formatValue(user.is_agent_online, true) === "Yes" ? "Online" : "Offline"}
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getBooleanStyle(user.is_on_delivery)}`}>
                    <i className="fa fa-truck mr-1"></i>
                    {formatValue(user.is_on_delivery, true) === "Yes" ? "On Delivery" : "Available"}
                  </span>
                </div>
              </div>
            </InfoCard>

            {/* Stripe Payment Information */}
            <InfoCard title="Payment & Stripe Information" icon="fa-credit-card">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">General Stripe</h4>
                  <InfoRow label="Account ID" value={formatValue(user.stripe_account_id)} />
                  <InfoRow label="Customer ID" value={formatValue(user.stripe_customer_id)} />
                  <InfoRow 
                    label="Status" 
                    value={
                      user.stripe_account_status && (
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusStyle(user.stripe_account_status)}`}>
                          {user.stripe_account_status}
                        </span>
                      )
                    }
                  />
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Car Listing</h4>
                  <InfoRow label="Account ID" value={formatValue(user.car_listing_stripe_account_id)} />
                  <InfoRow 
                    label="Status" 
                    value={
                      user.car_listing_stripe_account_status && (
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusStyle(user.car_listing_stripe_account_status)}`}>
                          {user.car_listing_stripe_account_status}
                        </span>
                      )
                    }
                  />
                </div>
                <div className="space-y-3">
                  <h4 className="text-sm font-semibold text-gray-700 border-b pb-2">Delivery Services</h4>
                  <InfoRow label="Account ID" value={formatValue(user.carrier_delivery_stripe_account_id)} />
                  <InfoRow 
                    label="Status" 
                    value={
                      user.carrier_delivery_stripe_account_status && (
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusStyle(user.carrier_delivery_stripe_account_status)}`}>
                          {user.carrier_delivery_stripe_account_status}
                        </span>
                      )
                    }
                  />
                </div>
              </div>
            </InfoCard>

            {/* Identity Documents */}
            <div className="space-y-6">
              {/* Government ID */}
              {hasGovtID ? (
                <InfoCard title="Government ID Information" icon="fa-id-card">
                  <InfoRow label="ID Type" value={formatValue(user.govt_id_type)} />
                  <InfoRow label="ID Number" value={formatValue(user.govt_id_number)} />
                  <div className="mt-4">
                    <span className="text-sm font-medium text-gray-600 block mb-2">ID Images:</span>
                    <div className="grid grid-cols-2 gap-4 max-w-md">
                      {user.govt_id_front_image && (
                        <div className="relative rounded-lg border-2 bg-blue-50 border-blue-200 p-2">
                          <img
                            src={user.govt_id_front_image}
                            alt="Government ID Front"
                            className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => openImagePreview([user.govt_id_front_image!], 0)}
                          />
                          <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                            Front
                          </div>
                        </div>
                      )}
                      {user.govt_id_back_image && (
                        <div className="relative rounded-lg border-2 bg-blue-50 border-blue-200 p-2">
                          <img
                            src={user.govt_id_back_image}
                            alt="Government ID Back"
                            className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => openImagePreview([user.govt_id_back_image!], 0)}
                          />
                          <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                            Back
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </InfoCard>
              ) : (
                <InfoCard title="Government ID Information" icon="fa-id-card">
                  <div className="text-gray-500 text-sm">No government ID information available</div>
                </InfoCard>
              )}

              {/* Passport */}
              {hasPassport ? (
                <InfoCard title="Passport Information" icon="fa-passport">
                  <InfoRow label="Passport Number" value={formatValue(user.passport_number)} />
                  <div className="mt-4">
                    <span className="text-sm font-medium text-gray-600 block mb-2">Passport Images:</span>
                    <div className="grid grid-cols-2 gap-4 max-w-md">
                      {user.passport_front_image && (
                        <div className="relative rounded-lg border-2 bg-green-50 border-green-200 p-2">
                          <img
                            src={user.passport_front_image}
                            alt="Passport Front"
                            className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => openImagePreview([user.passport_front_image!], 0)}
                          />
                          <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                            Front
                          </div>
                        </div>
                      )}
                      {user.passport_back_image && (
                        <div className="relative rounded-lg border-2 bg-green-50 border-green-200 p-2">
                          <img
                            src={user.passport_back_image}
                            alt="Passport Back"
                            className="w-full h-32 object-cover rounded cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => openImagePreview([user.passport_back_image!], 0)}
                          />
                          <div className="text-xs font-medium text-gray-700 mt-2 text-center">
                            Back
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </InfoCard>
              ) : (
                <InfoCard title="Passport Information" icon="fa-passport">
                  <div className="text-gray-500 text-sm">No passport information available</div>
                </InfoCard>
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
      {value || "N/A"}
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


export default UserDetail;
