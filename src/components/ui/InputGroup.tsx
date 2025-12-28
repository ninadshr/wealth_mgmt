import React from 'react';
import { Info } from 'lucide-react';

interface InputGroupProps {
    label: string;
    children: React.ReactNode;
    helpText?: string;
}

export const InputGroup = ({ label, children, helpText = "" }: InputGroupProps) => (
    <div className="mb-4">
        <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-slate-700">{label}</label>
            {helpText && (
                <div className="group relative">
                    <Info className="w-4 h-4 text-slate-400 cursor-help" />
                    <div className="invisible group-hover:visible absolute right-0 z-20 w-64 p-2 mt-1 text-xs text-white bg-slate-800 rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-lg">
                        {helpText}
                    </div>
                </div>
            )}
        </div>
        {children}
    </div>
);
