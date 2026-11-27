

import React from "react";
import Sidebar from "./Sidebar";
import Header from "./Header";
import Footer from "./Footer";
import { motion } from "framer-motion";

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside
        className="w-[230px] min-w-[230px] max-w-[230px] h-full fixed top-0 left-0 z-50 overflow-y-auto"
        style={{
          background: "linear-gradient(90deg, #004FFF 0%, #4881FF 100%)",
        }}
      >
        <Sidebar />
      </aside>

      {/* Main Area */}
      <div className="flex flex-col flex-1 ml-[230px] h-full">
        {/* Header */}
        <header className="h-16 bg-white shadow z-40 flex-shrink-0 position-relative">
          <Header />
        </header>

        {/* Content (only this animates) */}
        <main
          className="flex-1 overflow-y-auto p-4 scrollbar-hide shadow-lg"
          style={{
            background: "linear-gradient(135deg, #e2e8f0 0%, #e2e8f0 100%)",
          }}
        >
          <motion.div
            key={
              typeof window !== "undefined"
                ? window.location.pathname
                : "content"
            }
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.1,
              ease: "easeOut",
            }}
            className="h-full"
          >
            {children}
          </motion.div>
        </main>

        {/* Footer */}
        <footer className="h-12 bg-gray-200 shadow-inner flex-shrink-0">
          <Footer />
        </footer>
      </div>
    </div>
  );
};

export default Layout;
