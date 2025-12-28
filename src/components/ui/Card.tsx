import React from 'react';

interface CardProps {
    children: React.ReactNode;
    className?: string;
    noPadding?: boolean;
    onClick?: () => void;
}

export const Card = ({ children, className = "", noPadding = false, onClick = undefined }: CardProps) => (
    <div
        onClick={onClick}
        className={`bg-white rounded-xl shadow-sm border border-slate-200 ${noPadding ? '' : 'p-6'} ${className} ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''}`}
    >
        {children}
    </div>
);
