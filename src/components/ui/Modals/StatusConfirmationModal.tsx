"use client";

import React from "react";

interface ConfirmationModalProps {
  isOpen: boolean;
  title?: string;
  message: string | React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  confirmColor?: "green" | "red" | "blue" | "yellow";
  onConfirm: () => Promise<void> | void;
  onCancel: () => void;
}

const colorClasses: Record<string, string> = {
  green: "bg-green-100 text-green-700 hover:bg-green-200",
  red: "bg-red-100 text-red-700 hover:bg-red-200",
  blue: "bg-blue-100 text-blue-700 hover:bg-blue-200",
  yellow: "bg-yellow-100 text-yellow-700 hover:bg-yellow-200",
};

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  isOpen,
  title = "Confirm Action",
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  confirmColor = "blue",
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-2xl shadow-xl w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
          {title}
        </h2>

        <div className="mb-6 text-gray-600">{message}</div>

        <div className="flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-700 hover:bg-gray-200 transition"
          >
            {cancelText}
          </button>
          <button
            onClick={async () => {
              await onConfirm();
            }}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${colorClasses[confirmColor]}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
