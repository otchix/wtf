import React from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import MobileHeader from './MobileHeader';
import { useResponsive } from '../../hooks/useResponsive';
import { AnimatePresence, motion } from 'framer-motion';
import { useLocation } from 'react-router-dom';

interface MainLayoutProps {
  children: React.ReactNode;
}

const pageVariants = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -20 },
};

const typingPageVariants = {
    initial: { opacity: 0 },
    animate: { opacity: 1 },
    exit: { opacity: 0 },
};

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const { isMobile } = useResponsive();
  const location = useLocation();
  const isTypingPageOnMobile = isMobile && location.pathname === '/typing';
  const isNonScrollablePractice = isMobile && (
    location.pathname.startsWith('/practice/test-types/') || 
    (location.pathname.startsWith('/lessons/') && location.pathname.includes('/practice/')) ||
    location.pathname === '/typing'
  );

  if (isMobile) {
    return (
      <div className="flex flex-col h-screen bg-base-100 text-text-primary">
        <MobileHeader />
        <main className={`flex-1 ${isNonScrollablePractice ? 'overflow-hidden' : 'overflow-y-auto p-4'}`}>
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              variants={isTypingPageOnMobile ? typingPageVariants : pageVariants}
              initial="initial"
              animate="animate"
              exit="exit"
              transition={{ duration: 0.2 }}
              className="max-w-4xl mx-auto h-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
        <BottomNav />
      </div>
    );
  }

  // Desktop layout
  return (
    <div className="flex h-screen bg-base-100 text-text-primary">
      <Sidebar />
      <main className="flex-1 overflow-y-auto p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            variants={pageVariants}
            initial="initial"
            animate="animate"
            exit="exit"
            transition={{ duration: 0.2 }}
            className="max-w-4xl mx-auto"
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
};

export default MainLayout;