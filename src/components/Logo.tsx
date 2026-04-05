import React from 'react';

export const Logo = ({ className = "w-8 h-8" }: { className?: string }) => (
  <svg viewBox="0 0 40 40" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M8 8L20 32" stroke="#1e2a45" strokeWidth="6" strokeLinecap="round" />
    <path d="M20 32L32 8" stroke="#00b8d9" strokeWidth="6" strokeLinecap="round" />
    <path d="M28 16L32 8L36 16" stroke="#00b8d9" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
