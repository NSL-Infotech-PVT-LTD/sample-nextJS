import React from 'react';
import LoginForm from '@/components/auth/LoginForm';
import { useSelector } from 'react-redux';
import { useRouter } from 'next/router';
import { RootState } from '@/store/store';

const LoginPage: React.FC = () => {
  const isAuthenticated = useSelector((state: RootState) => state.auth.isAuthenticated);
  const router = useRouter();

  React.useEffect(() => {
    if (isAuthenticated) {
      router.push('/dashboard');
    }
  }, [isAuthenticated, router]);

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center flex"
        style={{ backgroundImage: "url('/images/Background.png')"}}
    >
      {/* <div className="w-1/3 hidden md:flex items-center justify-center p-8">
      </div> */}
       <div className="w-1/2 hidden md:flex items-center justify-center p-8 ">
        <img
          src="/images/RentNDeliverLogo.png" 
            alt="logo"
          className="ml-20 max-w-[45vw] h-[40vh] object-contain mb-80 "
        />
      </div>

      <div className="w-full md:w-2/3 flex items-center justify-left p-8 ml-80 ">
        <LoginForm />
      </div>
    </div>
  );
};

export default LoginPage;

