'use client';

import React from 'react';
import Navbar from './Navbar';

const Header: React.FC = () => {
  return (
    <header className="bg-tertiary  py-3 mr-2"
              //  style={{ backgroundImage: "url('/images/Background.png')"}}
>
      <div className="container  px-4">
        <Navbar />
      </div>
    </header>
  );
};

export default Header;
