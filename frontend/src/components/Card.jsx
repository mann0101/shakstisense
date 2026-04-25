import React from 'react';

const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`rounded-2xl border border-white/15 bg-white/10 text-slate-100 shadow-[0_20px_45px_rgba(2,6,23,0.55)] p-6 backdrop-blur-xl hover-lift ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;

