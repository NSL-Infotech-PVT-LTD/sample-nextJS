import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import axios from "@/utils/axiosInstance";

interface EditCarModalProps {
  car: {
    id: number | string;
    type: string;
    image: string;
    package_weight?: string | null;
  } | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: () => void;
}

const EditCarModal: React.FC<EditCarModalProps> = ({
  car,
  isOpen,
  onClose,
  onUpdate,
}) => {
  const [carType, setCarType] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // New: package weight field
  const [packageWeight, setPackageWeight] = useState("");

  useEffect(() => {
    if (car) {
      setCarType(car.type);
      setImagePreview(car.image);
      setImageFile(null);
      setPackageWeight(car.package_weight || "");
    }
  }, [car]);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!car) return;

    if (!packageWeight || parseFloat(packageWeight) <= 0) {
      toast.error("Package weight must be greater than 0");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("type", carType);
      if (imageFile) {
        formData.append("image", imageFile);
      }
      formData.append("package_weight", packageWeight);

      await axios.put(`/admin/car-type/edit/${car.id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      toast.success("Vehicle type updated successfully");
      onUpdate();
      onClose();
    } catch (err) {
      console.error(err);
      toast.error("Failed to update Vehicle");
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg shadow-lg p-6 max-w-xl w-full"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="text-xl font-bold mb-4">Edit Vehicle</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Car Type */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Vehicle Type
            </label>
            <input
              type="text"
              value={carType}
              onChange={(e) => setCarType(e.target.value)}
              className="mt-1 w-full border rounded px-3 py-2"
              required
            />
          </div>

          {/* Image */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Image
            </label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
            {imagePreview && (
              <img
                src={imagePreview}
                alt="Preview"
                className="mt-2 w-32 h-20 object-cover rounded border"
              />
            )}
          </div>

          {/* Direct Package Weight Input */}
          <div>
            <label className="block text-sm font-medium text-gray-700">
              Package Weight (lb)
            </label>
            <input
              type="text" // 👈 switch to text so regex works
              value={packageWeight}
              onChange={(e) => {
                const value = e.target.value;

                // ✅ Allow only empty OR digits
                if (/^\d*$/.test(value)) {
                  // Prevent leading zeros & enforce >= 1
                  if (value === "" || Number(value) >= 1) {
                    setPackageWeight(value);
                  }
                }
              }}
              className="mt-1 w-full border rounded px-3 py-2"
              placeholder="Enter weight in lb"
            />
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-gray-300 hover:bg-gray-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditCarModal;
