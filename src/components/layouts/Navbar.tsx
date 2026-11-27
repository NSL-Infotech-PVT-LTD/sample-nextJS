'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAppDispatch } from '@/store/store';
import { logout } from '@/store/auth/authSlice';
import { logoutThunk } from '@/store/auth/logoutThunk';

const Navbar: React.FC = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Logout handler
  const handleLogout = async () => {
    await dispatch(logoutThunk());
    dispatch(logout());
    router.push('/');
  };

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="flex justify-end items-center">
      <div className="relative" ref={dropdownRef}>
        <button
          onClick={() => setDropdownOpen((open) => !open)}
          className="flex items-center gap-2 px-3 py-2 rounded-md bg-white hover:bg-gray-100 text-gray-800 font-medium border border-gray-300 shadow-sm transition"
        >
          <span>Admin</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
          </svg>
        </button>

        {dropdownOpen && (
          <div className="absolute right-0 mt-2 w-full bg-white rounded-md shadow-lg z-10 border  border-gray-200">
            <button
              onClick={handleLogout}
              className="block w-full text-center px-2 py-2 text-sm text-gray-700 hover:bg-gray-100"
            >
              Logout <i className="fa-solid fa-right-from-bracket ml-1"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Navbar;
