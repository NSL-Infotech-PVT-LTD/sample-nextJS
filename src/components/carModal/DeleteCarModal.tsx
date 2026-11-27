import React from 'react';
import { toast } from 'react-toastify';
import axiosInstance from '@/utils/axiosInstance';

interface DeleteCarTypeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  id: string;
}

const DeleteCarTypeModal: React.FC<DeleteCarTypeModalProps> = ({ isOpen, onClose, onSuccess, id }) => {
  if (!isOpen) return null;

  const handleDelete = async () => {
    try {
      await axiosInstance.delete(`/admin/car-type/delete/${id}`) ||await axiosInstance.delete(`/admin/cars/delete/${id}`);
      toast.success('Vehicle type deleted successfully');
      onClose();
      onSuccess?.();
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete Vehicle type');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-lg w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Confirm Deletion</h2>
        <p className="mb-4 text-lg text-gray-700">Are you sure you want to delete this Vehicle type?</p>
        <div className="flex justify-end gap-4">
          <button onClick={onClose} className="px-4 py-2 bg-gray-300 rounded font-semibold">
            Cancel
          </button>
          <button onClick={handleDelete} className="px-4 py-2 bg-red-600 text-white rounded font-semibold">
            Delete
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteCarTypeModal;
