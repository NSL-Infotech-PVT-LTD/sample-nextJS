'use client';

import React, { useState, useTransition } from 'react';
import { useAppDispatch, useAppSelector } from '@/store/store';
import { login } from '@/store/auth/authActions';
import Input from '../ui/Input';
import Button from '../ui/Button';
import { toast } from 'react-toastify';
import { useRouter } from 'next/router';
import { Eye, EyeOff, Loader } from 'lucide-react';
import { requestNotificationPermission } from '@/firebase/notification';

const LoginForm: React.FC = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const authLoading = useAppSelector((state) => state.auth.loading);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      try {
        await dispatch(login({ email, password })).unwrap();
        await requestNotificationPermission();
        router.push('/dashboard');
      } catch (error: any) {
        toast.error(error.message || 'Login failed');
      }
    });
  };
  

  const handlePasswordContainerClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('.toggle-visibility')) {
      setShowPassword((prev) => !prev);
    }
  };

  return (
    <div className=" border border-white/20 shadow-xl rounded-2xl p-8 w-full max-w-md text-white bg-white/10">
    {/* //  style={{ background: 'linear-gradient(90deg, #EF581F 0%, #FF936B 100%)' }} */}
      <h2 className="text-2xl font-bold text-center mb-6">Admin Login</h2>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          className="placeholder-white font-semibold"
          labelClassName="text-white"
        />

        <div className="relative" onClick={handlePasswordContainerClick}>
          <Input
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="placeholder-white font-semibold"
            labelClassName="text-white"
            required
          />
          <div className="absolute right-3 top-8 cursor-pointer toggle-visibility text-gray-800 font-semibold">
            {showPassword ? <Eye size={20} /> : <EyeOff size={20} />}
          </div>
        </div>

        <Button type="submit" className="w-full mt-10" disabled={authLoading || isPending}>
          {authLoading ? (
            <div className="flex items-center justify-center space-x-2 ">
              <Loader className="animate-spin text-white h-5 w-5" />
            </div>
          ) : (
            'Login'
          )}
        </Button>
      </form>
    </div>
  );
};

export default LoginForm;
