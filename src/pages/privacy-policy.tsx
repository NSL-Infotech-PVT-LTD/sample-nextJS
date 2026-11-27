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

const PrivacyPoliicyPage: React.FC = () => {
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(false);

  // Load existing privacy policy
  useEffect(() => {
    const fetchPrivacyPolicy = async () => {
      try {
        const response = await axiosInstance.get('/privacyPolicy');
        if (response.data?.data?.privacyPolicy) {
          setContent(response.data.data.privacyPolicy);
        }
      } catch (error) {
        console.error('Error fetching privacy policy:', error);
        toast.error('Failed to load privacy policy.');
      }
    };

    fetchPrivacyPolicy();
  }, []);

  const handleContentChange = (value: string) => {
    setContent(value);
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await axiosInstance.post('/privacyPolicy', {
        privacyPolicy: content,
      });

      if (response.status === 200) {
        toast.success('Privacy Policy saved successfully.');
      } else {
        toast.success('Failed to save Privacy Policy.');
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
            <h1 className="text-2xl font-bold mb-4">Privacy Policy</h1>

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

export default PrivacyPoliicyPage;
