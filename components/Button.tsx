import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { COLORS } from '../constants';

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: 'primary' | 'secondary' | 'outline';
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  className = '',
  ...props 
}) => {
  const baseStyles = "relative overflow-hidden font-bold py-3 px-6 rounded-sm uppercase tracking-wider transition-all duration-200 clip-path-polygon shadow-md";
  
  // Updated to use Akij Blue (#203DA5) and Akij Red (#E31E24)
  const variants = {
    primary: "bg-[#203DA5] text-white hover:bg-[#1a328a] border-b-4 border-[#122260] active:border-b-0 active:translate-y-1",
    secondary: "bg-[#E31E24] text-white hover:bg-[#c9181f] border-b-4 border-[#941217] active:border-b-0 active:translate-y-1",
    outline: "bg-transparent border-2 border-[#203DA5] text-[#203DA5] hover:bg-[#203DA5] hover:text-white"
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      className={`${baseStyles} ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};