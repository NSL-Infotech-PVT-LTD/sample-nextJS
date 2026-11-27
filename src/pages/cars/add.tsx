import React, { useState } from "react";
import { useRouter } from "next/router";
import { toast } from "react-toastify";
import axios from "@/utils/axiosInstance";
import ProtectedRoute from "@/utils/protectedRoute";
import Layout from "@/components/layouts/Layout";
import Switcher9 from "@/components/ui/switch";
import { Upload } from "lucide-react";

const AddCarPage: React.FC = () => {
  const router = useRouter();

  const [carType, setCarType] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const [isForDelivery, setIsForDelivery] = useState(false);
  const [isForRental, setIsForRental] = useState(false);
  const [packageWeight, setPackageWeight] = useState("");

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "image/png") {
        toast.warning("Only PNG images are allowed");
        return;
      }
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!carType || !imageFile) {
      toast.warning("Car type and image are required");
      return;
    }

    if (isForDelivery) {
      if (!packageWeight || parseFloat(packageWeight) <= 0) {
        toast.warning("Package weight must be greater than 0");
        return;
      }
    }

    try {
      setLoading(true);
      const formData = new FormData();
      formData.append("type", carType);
      formData.append("image", imageFile);
      formData.append("is_for_delivery", isForDelivery ? "1" : "0");
      if (isForDelivery) {
        formData.append("package_weight", packageWeight);
      }

      // Step 1: Create Car Type
      const response = await axios.post("/admin/car-type/create", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      const resData = response.data;

      if (resData.status && (resData.code === 201 || resData.code === 200)) {
        const createdCarType = resData.data;

        // Step 2: Call rental-status endpoint
        try {
          await axios.post("/admin/car-type/rental-status", {
            car_type_id: createdCarType.id,
            is_for_rental: isForRental ? "1" : "0",
          });
        } catch (rentalErr) {
          console.error("Rental status update failed", rentalErr);
          toast.error("Car type created but rental status update failed");
        }

        toast.success(`Car-type ${createdCarType.type} added successfully`);
        router.push("/cars/car-types?refresh=true");
      } else {
        toast.error("Something went wrong while adding the car-type");
      }
    } catch (err) {
      console.error(err);
      toast.error("Failed to add car-type");
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <div className="relative rounded-xl border bg-white shadow-sm max-w-[1200px] h-[80vh] flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b flex justify-between items-center">
            <button
              className="mb-4 text-lg flex items-center"
              onClick={() => router.back()}
            >
              <i className="fa fa-chevron-left mr-2"></i>
              <span>Add Vehicle Type</span>
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 p-6">
            <form
              onSubmit={handleSubmit}
              className="grid grid-cols-1 md:grid-cols-2 gap-6"
            >
              {/* Left column */}
              <div className="space-y-6">
                {/* Car Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Vehicle Type
                  </label>
                  <input
                    type="text"
                    value={carType}
                    onChange={(e) => setCarType(e.target.value)}
                    className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none"
                    required
                  />
                </div>

                {/* For Delivery Toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    For Delivery
                  </label>
                  <Switcher9
                    checked={isForDelivery}
                    onChange={(checked) => setIsForDelivery(checked)}
                  />
                </div>

                {/* Package Weight (if toggle on) */}
                {isForDelivery && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700">
                      Package Weight (lb)
                    </label>
                    <input
                      type="text"
                      value={packageWeight}
                      onChange={(e) => {
                        const value = e.target.value;
                        if (/^\d*$/.test(value)) {
                          if (value === "" || Number(value) >= 1) {
                            setPackageWeight(value);
                          }
                        }
                      }}
                      className="mt-1 w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-primary focus:outline-none"
                      placeholder="Enter weight in lb"
                    />
                  </div>
                )}

                {/* For Rental Toggle */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    For Rental
                  </label>
                  <Switcher9
                    checked={isForRental}
                    onChange={(checked) => setIsForRental(checked)}
                  />
                </div>
              </div>

              {/* Right column */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Image
                </label>
                <label className="flex items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition">
                  <input
                    type="file"
                    accept="image/png" // 👈 restrict to PNG
                    onChange={handleImageChange}
                    className="hidden"
                    required
                  />
                  <div className="flex flex-col items-center">
                    <Upload className="h-6 w-6 text-gray-500 mb-2" />
                    <span className="text-sm text-gray-600">
                      Click to upload image (only PNG)
                    </span>
                  </div>
                </label>
                {imagePreview && (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="mt-3 w-40 h-28 object-cover rounded border"
                  />
                )}
              </div>

              {/* Full width row (Actions) */}
              <div className="absolute bottom-0 right-0 w-full border-t bg-white px-6 py-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => router.push("/cars/car-types")}
                  className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className={`bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition ${
                    loading ? "opacity-50 cursor-not-allowed" : ""
                  }`}
                >
                  {loading ? "Adding..." : "Add Vehicle-Type"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </Layout>
    </ProtectedRoute>
  );
};

export default AddCarPage;
