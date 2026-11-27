// ProtectedRoute.tsx
import { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useSelector } from 'react-redux';
import { RootState } from '@/store/store';

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { isAuthenticated, token } = useSelector((state: RootState) => state.auth);
  const [isMounted, setIsMounted] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsMounted(true);
    // Only redirect after mount to avoid flicker/loop
    if (isMounted && (!isAuthenticated || !token)) {
      router.replace('/');
    }
  }, [isAuthenticated, token, router, isMounted]);

  if (!isMounted) return null;
  if (!isAuthenticated || !token) return null;

  return <>{children}</>;
};

export default ProtectedRoute;
