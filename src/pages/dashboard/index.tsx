// import React, { useState, useEffect } from 'react';
// import ProtectedRoute from '@/utils/protectedRoute';
// import axiosInstance from '@/utils/axiosInstance';
// import Layout from '@/components/layouts/Layout';
// import Spinner from '@/components/ui/Spinner';
// import { useDispatch } from 'react-redux';
// import { setAuthToken, setUser } from '../../store/auth/authSlice';
// import { useRouter } from 'next/router';
// import { Car, DollarSign, Users } from 'lucide-react';
// import StatCard from '@/components/ui/StatCards';
// import Chart from '@/components/ui/BarChart';
// import PieChart from '@/components/ui/PieCharts';

// type DataPoint = {
//   month: string;
//   count: number;
// };
// const DashboardPage: React.FC = () => {
//   const [loading, setLoading] = useState(false);
//   const [dashboardSummaryCount, setDashboardSummaryCount] = useState<any>('');
//   const [dashboardSummaryPercentage, setDashboardSummaryPercentage] = useState<any>('');
//   const [dashboardTotal, setDashboardTotal] = useState<any>(null);
//   const [statCardData, setStatCardData] = useState<any>(null);
//     const [data, setData] = useState<DataPoint[]>([]);

//   const [year, setYear] = React.useState<number>(new Date().getFullYear());
//   const yearOptions = Array.from({ length: 50 }, (_, i) => new Date().getFullYear() - i);

//   const dispatch = useDispatch();
//   const router = useRouter();

//   //  Fetch Bar Chart Data
//   const fetchDashboardTotal = async (selectedYear: number) => {
//     try {
//       const res = await axiosInstance.get(`admin/dashboard/user-count-for-bar?year=${selectedYear}`);
//       setDashboardTotal(res.data?.data);
//     } catch (err) {
//       console.error('Error fetching bar chart data:', err);
//     }
//   };

//   //  Fetch Pie Chart Data
//   const fetchDashboardSummary = async () => {
//     try {
//       const res = await axiosInstance.get('admin/dashboard/details');
//       setStatCardData(res.data?.data?.totals);
//       setDashboardSummaryCount(res.data?.data?.account_summary.count);
//       setDashboardSummaryPercentage(res.data?.data?.account_summary.percentage);
//     } catch (err) {
//       console.error('Error fetching summary data:', err);
//     }
//   };

//   //  Initial auth handling from query params
//   useEffect(() => {
//     const params = new URLSearchParams(window.location.search);
//     const token = params.get('token');
//     const userEmail = params.get
//     if (token) {
//       localStorage.setItem('token', token);
//       dispatch(setAuthToken(token));
//       if (userEmail) {
//         const userObject = { email_address: userEmail };
//         localStorage.setItem('user', JSON.stringify(userObject));
//         dispatch(setUser(userObject));
//       }
//       router.replace('/dashboard');
//     } else {
//       const storedToken = localStorage.getItem('token');
//       if (!storedToken) {
//         router.push('/login');
//       }
//     }
//   }, []);

//   //  Fetch dashboard data
//   useEffect(() => {
//     const fetchData = async () => {
//       setLoading(true);
//       await Promise.all([fetchDashboardTotal(year), fetchDashboardSummary()]);
//       setLoading(false);
//     };

//     fetchData();
//   }, [year]);

//   return (
//     <ProtectedRoute>
//       <Layout>

//           <div className="flex flex-1 flex-col gap-4 p-2 w-full max-w-[1200px] max-h-[73vh]  ">
//             {/* Top 3 Cards */}
//             <div className="grid auto-rows-min gap-10 md:grid-cols-3 ">
//               <StatCard
//                 title="Total Users"
//                 value={statCardData?.users ?? 0}
//                 onClick={() => router.push('/user/list')}
//                 className="cursor-pointer bg-gray-400 hover:bg-gray-100 transition duration-200"/>
//               <StatCard
//                 title="Total Cars"
//                 value={statCardData?.cars ?? 0}
//                 onClick={() => router.push('/carList/car-list')}//need to get data
//                 className="cursor-pointer bg-gray-400 hover:bg-gray-100 transition duration-200" />
//               <StatCard
//                 title="Total Earnings"
//                 value={`$${statCardData?.earnings ?? 0}`}
//                 onClick={()=> router.push('/commissions')}
//                 className="cursor-pointer bg-gray-400 hover:bg-gray-100 transition duration-200"/>
//             </div>

//             {/* Bottom Section with Bar & Pie Chart */}
//             <div className="flex flex-col sm:flex-row gap-4">
//               {/* Bar Chart with Year Filter */}
//               <div className="flex-1 bg-white p-4 rounded-xl flex flex-col">
//                 <div className="flex justify-between items-center mb-4">
//                   <h3 className="text-xl font-semibold">Statistics</h3>
//                   <select
//                     id="year-select"
//                     value={year}
//                     onChange={(e) => setYear(parseInt(e.target.value, 10))}
//                     className="border border-gray-400 rounded px-2 py-1">
//                     {yearOptions.map((y) => (
//                       <option key={y} value={y}>{y}</option>
//                     ))}
//                   </select>
//                 </div>
//                 <Chart data={dashboardTotal} />
//               </div>
//               {/* Pie Chart */}
//               <div className="flex-1  bg-white p-2 rounded-xl">
//                 <h3 className="text-xl font-semibold mb-4">Overview</h3>
//                 <PieChart
//                   count={dashboardSummaryCount}
//                   percentage={dashboardSummaryPercentage}
//                 />
//               </div>
//             </div>
//           </div>

//       </Layout>
//     </ProtectedRoute>
//   );
// };

// export default DashboardPage;
import React, { useState, useEffect } from "react";
import ProtectedRoute from "@/utils/protectedRoute";
import axiosInstance from "@/utils/axiosInstance";
import Layout from "@/components/layouts/Layout";
import { useDispatch } from "react-redux";
import { setAuthToken, setUser } from "../../store/auth/authSlice";
import { useRouter } from "next/router";
import { Car, DollarSign, Users, Boxes, Plane, Truck } from "lucide-react";
import StatCard from "@/components/ui/StatCards";
import Chart from "@/components/ui/BarChart";
import PieChart from "@/components/ui/PieCharts";

type DataPoint = {
  month: string;
  count: number;
};

const DashboardPage: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [dashboardSummaryCount, setDashboardSummaryCount] = useState<any>("");
  const [dashboardSummaryPercentage, setDashboardSummaryPercentage] =
    useState<any>("");
  const [dashboardTotal, setDashboardTotal] = useState<any>(null);
  const [statCardData, setStatCardData] = useState<any>(null);

  const [year, setYear] = React.useState<number>(new Date().getFullYear());
  const yearOptions = Array.from(
    { length: 50 },
    (_, i) => new Date().getFullYear() - i
  );

  const dispatch = useDispatch();
  const router = useRouter();

  // Fetch Bar Chart Data
  const fetchDashboardTotal = async (selectedYear: number) => {
    try {
      const res = await axiosInstance.get(
        `admin/dashboard/user-count-for-bar?year=${selectedYear}`
      );
      setDashboardTotal(res.data?.data);
    } catch (err) {
      console.error("Error fetching bar chart data:", err);
    }
  };

  // Fetch Pie Chart Data + StatCards
  const fetchDashboardSummary = async () => {
    try {
      const res = await axiosInstance.get("admin/dashboard/details");
      setStatCardData(res.data?.data?.totals);
      setDashboardSummaryCount(res.data?.data?.account_summary.count);
      setDashboardSummaryPercentage(res.data?.data?.account_summary.percentage);
    } catch (err) {
      console.error("Error fetching summary data:", err);
    }
  };

  // Handle auth from query params
  // Removed redundant token check and redirect logic. ProtectedRoute handles authentication and redirect.

  // Fetch dashboard data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      await Promise.all([fetchDashboardTotal(year), fetchDashboardSummary()]);
      setLoading(false);
    };

    fetchData();
  }, [year]);

  return (
    <ProtectedRoute>
      <Layout>
        <div className="flex flex-1 flex-col gap-6 p-4 w-full max-w-[1400px]">
          {/* Top Stat Cards */}
          <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-3">
            <StatCard
              title="Total Users"
              value={statCardData?.users ?? 0}
              icon={<Users className="w-6 h-6 text-blue-600" />}
              onClick={() => router.push("/user/list")}
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
            <StatCard
              title="Total Cars"
              value={statCardData?.cars ?? 0}
              icon={<Car className="w-6 h-6 text-green-600" />}
              onClick={() => router.push("/carList/car-list")}
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
            <StatCard
              title="Total Vehicle Types"
              value={statCardData?.car_types ?? 0}
              icon={<Boxes className="w-6 h-6 text-purple-600" />}
              onClick={() => router.push("/cars/car-types")}
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
            <StatCard
              title="Total Air Carriers"
              value={statCardData?.delivery_agents_by_air ?? 0}
              icon={<Plane className="w-6 h-6 text-red-600" />}
              onClick={() =>
                router.push("/DeliveryAgentByAir/delivery-agents-by-air")
              }
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
            <StatCard
              title="Total Road Carriers"
              value={statCardData?.delivery_agents_by_road ?? 0}
              icon={<Truck className="w-6 h-6 text-yellow-600" />}
              onClick={() => router.push("/deliveryAgent/delivery-agents")}
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
            <StatCard
              title="Total Earnings"
              value={`$${statCardData?.earnings ?? 0}`}
              icon={<DollarSign className="w-6 h-6 text-teal-600" />}
              onClick={() => router.push("/commissions")}
              className="cursor-pointer hover:bg-gray-100 transition duration-200"
            />
          </div>

          {/* Bottom Section with Bar & Pie Chart */}
          <div className="flex flex-col lg:flex-row gap-6">
            {/* Bar Chart with Year Filter */}
            <div className="flex-1 bg-white shadow rounded-xl p-4 flex flex-col">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-gray-500 ">Users</h3>
                <select
                  id="year-select"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value, 10))}
                  className="border border-gray-300 rounded px-2 py-1"
                >
                  {yearOptions.map((y) => (  
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>
              <Chart data={dashboardTotal} />
            </div>

            {/* Pie Chart */}
            <div className="flex-1 bg-white shadow rounded-xl p-4">
              <h3 className="text-xl font-semibold mb-4 text-gray-500">User Interests</h3>
              <PieChart
                count={dashboardSummaryCount}
                percentage={dashboardSummaryPercentage}
              />
            </div>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default DashboardPage;
