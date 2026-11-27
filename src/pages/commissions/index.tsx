"use client";

import React, { useEffect, useState } from "react";
import Layout from "@/components/layouts/Layout";
import ProtectedRoute from "@/utils/protectedRoute";
import ConfirmationModal from "@/components/ui/Modals/ConfirmationModal";
import axiosInstance from "@/utils/axiosInstance";
import { Percent } from "lucide-react";
import { toast } from "react-toastify";

const CommissionSettings: React.FC = () => {
  const [rentedCarCommission, setRentedCarCommission] = useState<number>(0);
  const [packageDeliveryCommission, setPackageDeliveryCommission] =
    useState<number>(0);
  const [packageDeliveryByAirCommission, setPackageDeliveryByAirCommission] =
    useState<number>(0);

  // 🔹 New fields
  const [basePrice, setBasePrice] = useState<number>(0);
  const [milesRate, setMilesRate] = useState<number>(0);
  const [lbsRate, setLbsRate] = useState<number>(0);
  const [basePriceAir, setBasePriceAir] = useState<number>(0);
  const [milesRateAir, setMilesRateAir] = useState<number>(0);
  const [lbsRateAir, setLbsRateAir] = useState<number>(0);

  const [modalOpen, setModalOpen] = useState(false);
  const [deliveryPriceModalOpen, setDeliveryPriceModalOpen] = useState(false);

  const [loading, setLoading] = useState(false);
  const [deliveryPriceLoading, setDeliveryPriceLoading] = useState(false);

  // 🔹 Fetch commission details
  const fetchCommissionDetails = async () => {
    try {
      const res = await axiosInstance.get(
        "/admin/commission-percentage/details"
      );
      if (res.data?.status && res.data?.data) {
        const { car_rental, package_delivery, package_delivery_by_air } =
          res.data.data;
        setRentedCarCommission(Number(car_rental) || 0);
        setPackageDeliveryCommission(Number(package_delivery) || 0);
        setPackageDeliveryByAirCommission(Number(package_delivery_by_air) || 0);
      }
    } catch (error) {
      console.error("Failed to fetch commission details:", error);
      toast.error("Failed to load commission details");
    }
  };

  // 🔹 Fetch base price & rates
  const fetchDeliveryPrice = async () => {
    try {
      const res = await axiosInstance.get(
        "/admin/delivery-package-base-price/details"
      );
      if (res.data?.status && res.data?.data) {
        const {
          base_price,
          per_mile,
          per_pound,
          base_price_by_air,
          per_mile_by_air,
          per_pound_by_air,
        } = res.data.data;
        setBasePrice(Number(base_price) || 0);
        setMilesRate(Number(per_mile) || 0);
        setLbsRate(Number(per_pound) || 0);
        setBasePriceAir(Number(base_price_by_air) || 0);
        setMilesRateAir(Number(per_mile_by_air) || 0);
        setLbsRateAir(Number(per_pound_by_air) || 0);
      }
    } catch (error) {
      console.error("Failed to fetch base price details:", error);
      toast.error("Failed to load delivery price setting");
    }
  };

  useEffect(() => {
    fetchCommissionDetails();
    fetchDeliveryPrice();
  }, []);

  // 🔹 Auto-calc miles/lbs when base price changes
  useEffect(() => {
    if (basePrice > 0) {
      setMilesRate((basePrice * 0.8).toFixed(2) as unknown as number);
      setLbsRate((basePrice * 0.2).toFixed(2) as unknown as number);
    } else {
      setMilesRate(0);
      setLbsRate(0);
    }
  }, [basePrice]);

  // 🔹 Auto-calc miles/lbs when base price changes base Price Air
  useEffect(() => {
    if (basePriceAir > 0) {
      setMilesRateAir((basePriceAir * 0.8).toFixed(2) as unknown as number);
      setLbsRateAir((basePriceAir * 0.2).toFixed(2) as unknown as number);
    } else {
      setMilesRateAir(0);
      setLbsRateAir(0);
    }
  }, [basePriceAir]);

  // 🔹 Commission save
  const handleSaveClick = (e: React.FormEvent) => {
    e.preventDefault();
    setModalOpen(true);
  };

  const handleConfirmSave = async () => {
    if (rentedCarCommission <= 0 || packageDeliveryCommission <= 0) {
      toast.error("Commission values must be greater than 0");
      return;
    }

    setModalOpen(false);
    setLoading(true);
    try {
      const res = await axiosInstance.post(
        "/admin/commission-percentage/update",
        {
          car_rental: String(rentedCarCommission),
          package_delivery: String(packageDeliveryCommission),
          package_delivery_by_air: String(packageDeliveryByAirCommission),
        }
      );

      if (res.data?.status) {
        toast.success("Commission rates updated successfully");
        await fetchCommissionDetails();
      } else {
        toast.error("Failed to update commission rates");
      }
    } catch (error) {
      console.error("Failed to update commission rates:", error);
      toast.error("Error updating commission rates");
    } finally {
      setLoading(false);
    }
  };

  // 🔹 Delivery price save
  const handleSaveDeliveryPriceClick = (e: React.FormEvent) => {
    e.preventDefault();
    setDeliveryPriceModalOpen(true);
  };

  const handleConfirmDeliveryPriceSave = async () => {
    if (basePrice <= 0 || milesRate <= 0 || lbsRate <= 0) {
      toast.error(
        "Base price, miles rate, and lbs rate must all be greater than 0"
      );
      return;
    }

    setDeliveryPriceModalOpen(false);
    setDeliveryPriceLoading(true);
    try {
      const res = await axiosInstance.post(
        "/admin/delivery-package-base-price/update",
        {
          base_price: String(basePrice),
          base_price_by_air: String(basePriceAir),
          per_mile: String(milesRate),
          per_mile_by_air: String(milesRateAir),
          per_pound: String(lbsRate),
          per_pound_by_air: String(lbsRateAir),
        }
      );

      if (res.data?.status) {
        toast.success("Rates updated successfully");
        await fetchDeliveryPrice();
      } else {
        toast.error("Failed to update rates");
      }
    } catch (error) {
      console.error("Failed to update rates:", error);
      toast.error("Error updating rates");
    } finally {
      setDeliveryPriceLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="rounded-xl border bg-white shadow-sm max-w-[1200px] h-[80vh] flex flex-col">
          <div className="rounded-xl  bg-white shadow-sm  flex flex-col">
            {/* Header */}
            <div className="flex items-center gap-3 border-b px-6 py-4 bg-gray-50 rounded-t-2xl">
              <div className="p-3 bg-blue-100 rounded-xl">
                <Percent className="text-blue-600 w-6 h-6" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-800">
                  Commission & Rates Settings
                </h1>
                <p className="text-gray-500 text-sm">
                  Manage commission percentages and delivery rate settings.
                </p>
              </div>
            </div>

            {/* Form Section */}
            <section className="flex-1 p-4">
              <div className="space-y-8 max-w-6xl">
                {/* Left Column - Commission */}
                <div className="space-y-4">
                  <div className="bg-gray-50 rounded-xl p-6 border hover:shadow-md transition">
                    <label className="block mb-2 font-semibold text-gray-700">
                      Rented Car Commission (%)
                    </label>
                    <input
                      type="number"
                      step={0.01}
                      value={rentedCarCommission || ""}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setRentedCarCommission(val > 0 ? val : 0);
                      }}
                      placeholder="Enter commission %"
                      required
                      className="w-[900px]  border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <p className="text-sm text-gray-400 mt-2">
                      This commission applies to all rented car bookings.
                    </p>

                    <label className="block mt-2 mb-2 font-semibold text-gray-700">
                      Package Delivery Commission (%)
                    </label>
                    <input
                      type="number"
                      step={0.01}
                      value={packageDeliveryCommission || ""}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPackageDeliveryCommission(val > 0 ? val : 0);
                      }}
                      placeholder="Enter commission %"
                      required
                      className="w-[900px] border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <p className="text-sm text-gray-400 mt-2">
                      This commission applies to all package deliveries.
                    </p>

                    <label className="block mt-2 mb-2 font-semibold text-gray-700">
                      Package Delivery Commission by air(%)
                    </label>
                    <input
                      type="number"
                      step={0.01}
                      value={packageDeliveryByAirCommission || ""}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setPackageDeliveryByAirCommission(val > 0 ? val : 0);
                      }}
                      placeholder="Enter commission %"
                      required
                      className="w-[900px] border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                    />
                    <p className="text-sm text-gray-400 mt-2">
                      This commission applies to all package deliveries.
                    </p>

                    <button
                      onClick={handleSaveClick}
                      disabled={loading}
                      className={`mt-6 w-[400px] block px-8 py-3 rounded-lg font-medium transition-all duration-200 text-lg border ${
                        loading
                          ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                          : "bg-white text-blue-700 border-blue-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:bg-blue-100"
                      }`}
                    >
                      {loading ? "Updating..." : "Update Commission Rates"}
                    </button>
                  </div>
                </div>

                {/* Right Column - Base Price Split */}
                {/* Right Column - Base Price Split */}
                <div className="bg-gray-50 rounded-xl p-6 border hover:shadow-md transition h-fit">
                  <h2 className="text-lg font-bold text-gray-800 mb-4 border-b pb-2">
                    Base Delivery Prices
                  </h2>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {/* By Road */}
                    <div className="space-y-4">
                      <h3 className="text-md font-semibold text-gray-700 border-b pb-1">
                        By Road
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block mb-1 font-medium text-gray-600">
                            Base Price ($)
                          </label>
                          <input
                            type="number"
                            step={0.01}
                            value={basePrice || ""}
                            onChange={(e) =>
                              setBasePrice(Number(e.target.value) || 0)
                            }
                            placeholder="Enter base price"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          />
                          <p className="text-sm text-gray-400 mt-1">
                            Enter base price, system auto-calculates Miles &
                            Weight.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block mb-1 font-medium text-gray-600">
                              Per Miles Rate ($)
                            </label>
                            <input
                              type="number"
                              value={milesRate}
                              readOnly
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg bg-gray-100 cursor-not-allowed"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 font-medium text-gray-600">
                              Per Pounds Rate ($)
                            </label>
                            <input
                              type="number"
                              value={lbsRate}
                              readOnly
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg bg-gray-100 cursor-not-allowed"
                            />
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* By Air */}
                    <div className="space-y-4">
                      <h3 className="text-md font-semibold text-gray-700 border-b pb-1">
                        By Air
                      </h3>
                      <div className="space-y-3">
                        <div>
                          <label className="block mb-1 font-medium text-gray-600">
                            Base Price ($)
                          </label>
                          <input
                            type="number"
                            step={0.01}
                            value={basePriceAir || ""}
                            onChange={(e) =>
                              setBasePriceAir(Number(e.target.value) || 0)
                            }
                            placeholder="Enter base price"
                            className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                          />
                          <p className="text-sm text-gray-400 mt-1">
                            Enter base price, system auto-calculates Miles &
                            Weight.
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block mb-1 font-medium text-gray-600">
                              Per Miles Rate ($)
                            </label>
                            <input
                              type="number"
                              value={milesRateAir}
                              readOnly
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg bg-gray-100 cursor-not-allowed"
                            />
                          </div>
                          <div>
                            <label className="block mb-1 font-medium text-gray-600">
                              Per Pounds Rate ($)
                            </label>
                            <input
                              type="number"
                              value={lbsRateAir}
                              readOnly
                              className="w-full border border-gray-300 rounded-lg px-4 py-2 text-lg bg-gray-100 cursor-not-allowed"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Update Button */}
                  <button
                    onClick={handleSaveDeliveryPriceClick}
                    disabled={deliveryPriceLoading}
                    className={`mt-6 w-[400px] block px-8 py-3 rounded-lg font-medium transition-all duration-200 text-lg border ${
                      deliveryPriceLoading
                        ? "bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed"
                        : "bg-white text-blue-700 border-blue-200 hover:bg-blue-50 hover:border-blue-300 hover:text-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 active:bg-blue-100"
                    }`}
                  >
                    {deliveryPriceLoading ? "Updating..." : "Update Rates"}
                  </button>
                </div>
              </div>
            </section>

            {/* Confirmation Modals */}
            <ConfirmationModal
              open={modalOpen}
              onClose={() => setModalOpen(false)}
              onConfirm={handleConfirmSave}
              title="Save Commission Rates"
              description="Are you sure you want to save these commission rates?"
              confirmText="Save"
              cancelText="Cancel"
            />

            <ConfirmationModal
              open={deliveryPriceModalOpen}
              onClose={() => setDeliveryPriceModalOpen(false)}
              onConfirm={handleConfirmDeliveryPriceSave}
              title="Save Delivery Rates"
              description="Are you sure you want to save this base price with miles and lbs split?"
              confirmText="Save"
              cancelText="Cancel"
            />
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default CommissionSettings;
