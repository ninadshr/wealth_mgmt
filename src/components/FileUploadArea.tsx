import React, { useState, useRef } from 'react';
import { UploadCloud, X, Download } from 'lucide-react';
import type { UserProfile } from '../types';

interface FileUploadAreaProps {
    onDataParsed: (data: Partial<UserProfile>) => void;
}

export const FileUploadArea = ({ onDataParsed }: FileUploadAreaProps) => {
    const [dragActive, setDragActive] = useState(false);
    const [fileList, setFileList] = useState<File[]>([]);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleDrag = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFiles(Array.from(e.dataTransfer.files));
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        e.preventDefault();
        if (e.target.files && e.target.files.length > 0) {
            processFiles(Array.from(e.target.files));
        }
    };

    const processFiles = (newFiles: File[]) => {
        // Limit to 5 total
        const combined = [...fileList, ...newFiles].slice(0, 5);
        setFileList(combined);
        parseAllFiles(combined);
    };

    const removeFile = (index: number) => {
        const updated = fileList.filter((_, i) => i !== index);
        setFileList(updated);
        parseAllFiles(updated);
    };

    const parseCurrency = (str: string) => {
        if (!str) return 0;
        let isNegative = str.includes('(') || str.includes('-');
        const cleanStr = str.replace(/[^0-9.]/g, '');
        const floatVal = parseFloat(cleanStr);
        if (isNaN(floatVal)) return 0;
        return isNegative && !str.includes('$-') ? -floatVal : floatVal;
    };

    // Main aggregator function
    const parseAllFiles = (files: File[]) => {
        let grandTotalNetWorth = 0;
        let grandTotalGains = 0;
        let globalHoldings: Record<string, number> = {}; // { TICKER: Value }
        let globalDRIP = false;

        if (files.length === 0) {
            // Reset if empty
            onDataParsed({
                netWorth: 0,
                unrealizedGains: 0,
                concentratedStockTicker: "",
                concentratedStockValue: 0,
                usSitusAssets: 0,
                hasDRIP: false
            });
            return;
        }

        let processedCount = 0;

        files.forEach(file => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const text = e.target?.result as string;

                // --- Single File Parsing Logic ---
                const rows = text.split('\n');
                let colMap = { symbol: -1, value: -1, gain: -1, gainTotal: -1, type: -1 };
                const resetMap = () => ({ symbol: -1, value: -1, gain: -1, gainTotal: -1, type: -1 });

                for (let i = 0; i < rows.length; i++) {
                    const row = rows[i];
                    if (!row.trim()) continue;

                    const cells = row.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(c => c.replace(/"/g, '').trim());
                    const upperCells = cells.map(c => c.toUpperCase());

                    // Header Detection
                    if (upperCells.some(c => c.includes('SYMBOL') || c.includes('CURRENT VALUE') || c.includes('GAIN'))) {
                        colMap = resetMap();
                        upperCells.forEach((header, idx) => {
                            if (header.includes('SYMBOL') || header === 'TICKER') colMap.symbol = idx;
                            if (header === 'CURRENT VALUE' || header === 'MARKET VALUE') colMap.value = idx;
                            if (header.includes('TOTAL GAIN/LOSS DOLLAR')) colMap.gainTotal = idx;
                            else if (header === 'GAIN/LOSS' || header === 'UNREALIZED GAIN/LOSS') colMap.gain = idx;
                            if (header.includes('TYPE') || header.includes('ACTIVITY')) colMap.type = idx;
                        });
                        continue;
                    }

                    let rowValue = 0;
                    let rowGain = 0;
                    let rowSymbol = "";

                    if (colMap.gainTotal !== -1 && cells[colMap.gainTotal]) {
                        rowValue = parseCurrency(cells[colMap.value]);
                        rowGain = parseCurrency(cells[colMap.gainTotal]);
                        rowSymbol = cells[colMap.symbol];
                    }
                    else if (colMap.gain !== -1 && cells[colMap.gain]) {
                        rowValue = parseCurrency(cells[colMap.value]);
                        rowGain = parseCurrency(cells[colMap.gain]);
                        if (colMap.symbol !== -1) rowSymbol = cells[colMap.symbol];
                    }

                    if (rowValue !== 0 || rowGain !== 0) {
                        if (rowSymbol !== 'Cash' && !rowSymbol.includes('Total')) {
                            grandTotalNetWorth += rowValue;
                            grandTotalGains += rowGain;
                            if (rowSymbol) {
                                if (globalHoldings[rowSymbol]) globalHoldings[rowSymbol] = (globalHoldings[rowSymbol] || 0) + rowValue;
                                else globalHoldings[rowSymbol] = rowValue;
                            }
                        }
                    }

                    if (row.toUpperCase().includes('REINVEST') || row.toUpperCase().includes('DIVIDEND')) {
                        globalDRIP = true;
                    }
                }
                // --- End Single File Logic ---

                processedCount++;
                // Only trigger update when all files are processed
                if (processedCount === files.length) {
                    finalizeAggregation(grandTotalNetWorth, grandTotalGains, globalHoldings, globalDRIP);
                }
            };
            reader.readAsText(file);
        });
    };

    const finalizeAggregation = (netWorth: number, gains: number, holdings: Record<string, number>, hasDRIP: boolean) => {
        let maxTicker = "";
        let maxVal = 0;
        Object.keys(holdings).forEach(ticker => {
            if (holdings[ticker] > maxVal) {
                maxVal = holdings[ticker];
                maxTicker = ticker;
            }
        });

        onDataParsed({
            netWorth: Math.round(netWorth * 100) / 100,
            unrealizedGains: Math.round(gains * 100) / 100,
            concentratedStockTicker: maxTicker,
            concentratedStockValue: Math.round(maxVal * 100) / 100,
            usSitusAssets: Math.round(netWorth * 100) / 100,
            hasDRIP: hasDRIP
        });
    };

    const downloadTemplate = () => {
        const csvContent = "data:text/csv;charset=utf-8,Account Name,Symbol,Description,Quantity,Last Price,Current Value,Cost Basis Total,Unrealized Gain/Loss,Total Gain/Loss Dollar,Type,Activity\nIndividual - Brokerage,AAPL,APPLE INC,100,185.00,18500.00,12000.00,6500.00,6500.00,Stock,Buy\nIndividual - Brokerage,MSFT,MICROSOFT CORP,50,300.00,15000.00,10000.00,5000.00,5000.00,Stock,Dividend Reinvestment";
        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        link.setAttribute("download", "Portfolio_Import_Template.csv");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    return (
        <div className="h-full flex flex-col">
            <div
                className={`flex-1 border-2 border-dashed rounded-xl p-6 text-center transition-colors flex flex-col items-center justify-center ${dragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50"}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
            >
                <input
                    ref={inputRef}
                    type="file"
                    multiple
                    className="hidden"
                    accept=".csv,.txt"
                    onChange={handleChange}
                />

                <UploadCloud className="w-10 h-10 text-slate-400 mb-2" />
                <p className="text-sm font-medium text-slate-700">Drag & drop CSV files</p>
                <p className="text-xs text-slate-500 mb-3">Up to 5 files (Fidelity, Morgan Stanley, etc.)</p>

                <button
                    onClick={() => inputRef.current?.click()}
                    className="text-xs bg-white border border-slate-300 px-3 py-1.5 rounded-md hover:bg-slate-50 shadow-sm transition-colors"
                >
                    Browse Files
                </button>
            </div>

            {fileList.length > 0 && (
                <div className="mt-4 space-y-2">
                    <p className="text-xs font-bold text-slate-500 uppercase">Uploaded Files ({fileList.length})</p>
                    {fileList.map((file, idx) => (
                        <div key={idx} className="flex justify-between items-center bg-slate-100 p-2 rounded text-xs">
                            <span className="truncate max-w-[150px] font-medium text-slate-700">{file.name}</span>
                            <button onClick={() => removeFile(idx)} className="text-rose-500 hover:text-rose-700">
                                <X className="w-3 h-3" />
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="mt-4 pt-4 border-t border-slate-100 flex justify-center">
                <button
                    onClick={downloadTemplate}
                    className="flex items-center gap-2 text-xs text-blue-600 hover:text-blue-800 font-medium transition-colors"
                >
                    <Download className="w-4 h-4" />
                    Download Template
                </button>
            </div>
        </div>
    );
};
