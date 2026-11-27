'use client';

const Footer: React.FC = () => {
  return (
    <footer className="text-black py-3">
      <div className="container mx-auto text-center">
        &copy; {new Date().getFullYear()} RentNDeliver. All rights reserved.
      </div>
    </footer>
  );
};

export default Footer;
