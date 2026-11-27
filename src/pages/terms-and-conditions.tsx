import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import ProtectedRoute from '@/utils/protectedRoute';
import Layout from '@/components/layouts/Layout';
import Button from '@/components/ui/Button';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Dynamically import ReactQuill to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });
import 'react-quill/dist/quill.snow.css';
import axiosInstance from '@/utils/axiosInstance';

const TermsAndConditionsPage: React.FC = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  // Load existing terms and condition
  useEffect(() => {
    const fetchTermsCondition = async () => {
      try {
        const response = await axiosInstance.get('/termsCondition');
        if (response.data?.data?.termsAndCondition) {
          setContent(response.data.data.termsAndCondition);
        }
      } catch (error) {
        console.error('Error fetching terms and conditions:', error);
        toast.error('Failed to load terms and conditions.');
      }
    };

    fetchTermsCondition();
  }, []);

  const handleContentChange = (value: string) => {
    setContent(value);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/termsCondition', {
        termsAndCondition: content,
      });

      if (response.status === 200) {
        toast.success('Terms and condition saved successfully.');
      } else {
        toast.success('Failed to save Terms and condition.');
      }
    } catch (error) {
      console.error('Error saving privacy policy:', error);
      toast.error('An error occurred while saving.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute>
      <Layout>
        <main className="configuration flex-1 p-4">
          <div className="bg-white p-4 rounded shadow h-auto">
            <h1 className="text-2xl font-bold mb-4">Terms and condition</h1>

            <div className="quill-container mb-4">
              <ReactQuill
                theme="snow"
                value={content}
                onChange={handleContentChange}
                placeholder="Write your privacy policy here..."
              />
            </div>

            <div className="flex justify-center">
              <Button onClick={handleSave} disabled={loading}>
                {loading ? 'Saving...' : 'Save'}
              </Button>
            </div>
          </div>
        </main>
      </Layout>
    </ProtectedRoute>
  );
};

export default TermsAndConditionsPage;
