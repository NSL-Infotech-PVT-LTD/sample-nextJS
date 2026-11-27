"use client";

import Layout from "@/components/layouts/Layout";
import ProtectedRoute from "@/utils/protectedRoute";
import React, { useEffect, useState } from "react";
import "react-quill/dist/quill.snow.css";
import axiosInstance from "@/utils/axiosInstance";
import { toast } from "react-toastify";
import dynamic from "next/dynamic";
import ConfirmationModal from "@/components/ui/Modals/ConfirmationModal";
import { FileText, Lock, HelpCircle, Loader2 } from "lucide-react";

const ReactQuill = dynamic(() => import("react-quill"), { ssr: false });

const SettingsPage = () => {
  const [terms, setTerms] = useState("");
  const [privacy, setPrivacy] = useState("");
  const [aboutUs, setAboutUs] = useState("");

  const [loading, setLoading] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  // Fetch settings from backend
  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const { data } = await axiosInstance.get("/admin/configuration/details");
        if (data?.data) {
          setTerms(data.data.terms_conditions || "");
          setPrivacy(data.data.privacy_policies || "");
          setAboutUs(data.data.about_us || "");
        }
      } catch (error) {
        toast.error("Failed to load settings");
      }
    };
    fetchSettings();
  }, []);

  // Save settings to backend
  const handleSave = async () => {
    setLoading(true);
    try {
      await axiosInstance.post("/admin/configuration/update", {
        terms_conditions: terms,
        privacy_policies: privacy,
        about_us: aboutUs,
      });
      toast.success("Settings updated successfully!");
    } catch (error) {
      toast.error("Failed to update settings");
    } finally {
      setLoading(false);
      setConfirmOpen(false);
    }
  };
const sections = [
  {
    title: "Terms & Conditions",
    value: terms,
    setter: setTerms,
    icon: <FileText className="text-blue-500 w-5 h-5" />,
  },
  {
    title: "Privacy Policy",
    value: privacy,
    setter: setPrivacy,
    icon: <Lock className="text-blue-500 w-5 h-5" />,
  },
  {
    title: "About Us",
    value: aboutUs,
    setter: setAboutUs,
    icon: <HelpCircle className="text-blue-500 w-5 h-5" />,
  },
];


  return (
    <ProtectedRoute>
      <Layout>
        <div className="max-w-6xl mx-auto p-6 space-y-6">
          {sections.map((section, idx) => (
            <div
              key={idx}
              className="bg-gray-50 border border-gray-200 rounded-xl p-5 shadow-sm hover:shadow-md transition duration-200"
            >
              <h3 className="text-xl font-bold text-blue-700 mb-3 flex items-center gap-2">
                {section.icon} {section.title}
              </h3>
              <ReactQuill
                theme="snow"
                value={section.value}
                onChange={section.setter}
                style={{ minHeight: "250px" }}
              />
            </div>
          ))}

          {/* Save Button - Sticky at bottom on large screens */}
          <div className="flex justify-end mt-4">
            <button
              onClick={() => setConfirmOpen(true)}
              disabled={loading}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg shadow hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading && <Loader2 className="animate-spin w-4 h-4" />}
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>

        {/* Confirmation Modal */}
        <ConfirmationModal
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          onConfirm={handleSave}
          title="Confirm Changes"
          description="Are you sure you want to save these configuration updates?"
          confirmText="Save"
          cancelText="Cancel"
        />
      </Layout>
    </ProtectedRoute>
  );
};

export default SettingsPage;
