import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}

const Card: React.FC<CardProps> = ({ children, className = '', onClick }) => {
  return (
    <div 
      className={`bg-base-200 rounded-xl shadow-lg transition-transform duration-300 ease-in-out hover:-translate-y-1 ${className}`} 
      onClick={onClick}
    >
      {children}
    </div>
  );
};

export default Card;