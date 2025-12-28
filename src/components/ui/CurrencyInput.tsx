

interface CurrencyInputProps {
    value: number;
    onChange: (val: number) => void;
}

export const CurrencyInput = ({ value, onChange }: CurrencyInputProps) => (
    <div className="relative rounded-md shadow-sm">
        <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
            <span className="text-slate-500 sm:text-sm">$</span>
        </div>
        <input
            type="number"
            value={value === 0 ? '' : value}
            onChange={(e) => onChange(Number(e.target.value))}
            className="block w-full rounded-md border-slate-300 pl-7 py-2 text-sm focus:border-blue-500 focus:ring-blue-500 border outline-none"
            placeholder="0.00"
        />
    </div>
);
