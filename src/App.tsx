import { useState } from 'react';
import {
  Plane,
  TrendingUp,
  ShieldAlert,
  CheckCircle,
  Home,
  Users,
  Settings,
  RefreshCw,
  ChevronRight,
  PieChart,
  AlertTriangle,
  ArrowRight
} from 'lucide-react';

import type { UserProfile } from './types';
import { DEFAULT_PROFILE, TAX_RATES } from './constants';
import { Card } from './components/ui/Card';
import { SectionHeader } from './components/ui/SectionHeader';
import { InputGroup } from './components/ui/InputGroup';
import { CurrencyInput } from './components/ui/CurrencyInput';
import { FileUploadArea } from './components/FileUploadArea';

export default function H1BWealthNavigator() {
  const [activeTab, setActiveTab] = useState('input');
  const [profile, setProfile] = useState<UserProfile>(DEFAULT_PROFILE);

  // --- Logic Engine ---
  const test1_LongTermResident = profile.visaStatus === 'Green Card' && profile.yearsOnGreenCard >= 8;
  const test2_NetWorth = profile.netWorth >= TAX_RATES.coveredExpat.netWorthThreshold;
  const test3_TaxLiability = (profile.annualIncome * 0.25) > TAX_RATES.coveredExpat.taxLiabilityThreshold;
  const isCoveredExpat = test1_LongTermResident && (test2_NetWorth || test3_TaxLiability);

  const exitTaxExemption = 866000;
  const taxableGain = Math.max(0, profile.unrealizedGains - exitTaxExemption);
  const estimatedExitTax = isCoveredExpat ? taxableGain * 0.238 : 0;

  const stateRate = TAX_RATES.states[profile.state] || 0.05;
  const totalUSRate = TAX_RATES.fedCapGains + TAX_RATES.niit + stateRate;
  const costToSellInUS = profile.unrealizedGains * totalUSRate;
  const arbitrageSavings = costToSellInUS;

  const estateTaxExposure = Math.max(0, profile.usSitusAssets - TAX_RATES.estateExemption.nra);
  const potentialEstateTax = estateTaxExposure * 0.40;

  const concentrationPct = profile.netWorth > 0 ? (profile.concentratedStockValue / profile.netWorth) * 100 : 0;

  // --- Handlers ---
  const updateProfile = (field: keyof UserProfile, value: any) => {
    setProfile(prev => ({ ...prev, [field]: value }));
  };

  const handleFileUpload = (parsedData: Partial<UserProfile>) => {
    setProfile(prev => ({
      ...prev,
      ...parsedData
    }));
  };

  interface SidebarItemProps {
    id: string;
    icon: any;
    label: string;
    alert?: boolean;
  }

  const SidebarItem = ({ id, icon: Icon, label, alert = false }: SidebarItemProps) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-4 py-3 text-sm font-medium transition-all ${activeTab === id
        ? 'bg-blue-600 text-white shadow-md'
        : 'text-slate-600 hover:bg-slate-100'
        }`}
    >
      <Icon className={`w-5 h-5 ${activeTab === id ? 'text-white' : alert ? 'text-rose-500' : 'text-slate-500'}`} />
      <span className="flex-1 text-left">{label}</span>
      {alert && <div className="w-2 h-2 rounded-full bg-rose-500" />}
    </button>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 flex flex-col md:flex-row">

      {/* Mobile Header */}
      <div className="md:hidden bg-blue-900 text-white p-4 flex justify-between items-center">
        <div className="font-bold text-lg flex items-center gap-2">
          <Plane className="w-5 h-5" /> ExpatWealth
        </div>
        <button className="text-xs bg-blue-800 px-2 py-1 rounded">Menu</button>
      </div>

      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-slate-200 flex-shrink-0 hidden md:flex md:flex-col h-screen sticky top-0">
        <div className="p-6 border-b border-slate-100 bg-blue-950 text-white">
          <div className="flex items-center gap-2 font-bold text-xl mb-1">
            <Plane className="w-6 h-6" />
            <span>ExpatWealth</span>
          </div>
          <p className="text-xs text-blue-200">Global Citizen Planner</p>
        </div>

        <nav className="flex-1 py-4 space-y-1">
          <SidebarItem id="input" icon={Settings} label="1. Profile Setup" />
          <SidebarItem id="dashboard" icon={Home} label="2. Dashboard Analysis" />
          <div className="px-4 py-2 text-xs font-bold text-slate-400 uppercase tracking-wider mt-4">Deep Dives</div>
          <SidebarItem id="exittax" icon={ShieldAlert} label="Exit Tax Analyzer" alert={isCoveredExpat} />
          <SidebarItem id="arbitrage" icon={TrendingUp} label="Tax Arbitrage" />
          <SidebarItem id="estatetax" icon={Users} label="Estate Tax Risk" />
          <SidebarItem id="roadmap" icon={CheckCircle} label="Action Plan" />
        </nav>

        <div className="p-4 border-t border-slate-100 bg-slate-50">
          <div className="text-xs text-slate-500 mb-2">Current Scenario:</div>
          <div className="font-medium text-sm flex justify-between">
            <span>Net Worth:</span>
            <span className="font-mono">${(profile.netWorth / 1000000).toFixed(2)}M</span>
          </div>
          <div className="font-medium text-sm flex justify-between mt-1">
            <span>Visa:</span>
            <span className="font-mono">{profile.visaStatus}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 overflow-y-auto">

        {/* --- VIEW 1: PROFILE INPUT --- */}
        {activeTab === 'input' && (
          <div className="max-w-3xl mx-auto space-y-6">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-slate-900 mb-2">Let's Build Your Strategy</h1>
              <p className="text-slate-600">Enter your financial details below. Your data never leaves this browser session.</p>
            </div>

            <Card>
              <h3 className="text-lg font-bold mb-4 text-blue-900 border-b border-slate-100 pb-2">1. Immigration Status</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Current Visa Status" helpText="Your current legal status in the US.">
                  <select
                    value={profile.visaStatus}
                    onChange={(e) => updateProfile('visaStatus', e.target.value)}
                    className="block w-full rounded-md border-slate-300 py-2 px-3 border focus:border-blue-500"
                  >
                    <option value="H1B">H1B (Specialty Occupation)</option>
                    <option value="L1">L1 (Intracompany Transferee)</option>
                    <option value="Green Card">Green Card Holder</option>
                    <option value="Citizen">US Citizen</option>
                  </select>
                </InputGroup>

                {profile.visaStatus === 'Green Card' && (
                  <InputGroup label="Years holding Green Card" helpText="Number of tax years you have held the Green Card. 8 years is the critical threshold.">
                    <input
                      type="number"
                      min="0"
                      max="50"
                      value={profile.yearsOnGreenCard}
                      onChange={(e) => updateProfile('yearsOnGreenCard', Number(e.target.value))}
                      className="block w-full rounded-md border-slate-300 py-2 px-3 border"
                    />
                  </InputGroup>
                )}

                <InputGroup label="State of Domicile" helpText="Where you currently live and pay state taxes.">
                  <select
                    value={profile.state}
                    onChange={(e) => updateProfile('state', e.target.value)}
                    className="block w-full rounded-md border-slate-300 py-2 px-3 border"
                  >
                    <option value="NJ">New Jersey</option>
                    <option value="NY">New York</option>
                    <option value="CA">California</option>
                    <option value="TX">Texas</option>
                    <option value="WA">Washington</option>
                    <option value="Other">Other</option>
                  </select>
                </InputGroup>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-bold mb-4 text-blue-900 border-b border-slate-100 pb-2">2. Financial Data Import</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-start">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Smart Import (Recommended)</label>
                  <FileUploadArea onDataParsed={handleFileUpload} />
                </div>
                <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-600 h-full">
                  <p className="font-bold mb-2">Why upload?</p>
                  <p className="mb-2">We automatically detect & consolidate:</p>
                  <ul className="list-disc pl-4 space-y-1 mb-2">
                    <li>Unrealized Gains (for Tax Arbitrage)</li>
                    <li>Concentrated Positions</li>
                    <li>Total Net Worth (for Exit Tax)</li>
                    <li><strong>Active DRIP Settings</strong></li>
                  </ul>
                  <p className="text-xs italic text-slate-400">Supports: Fidelity, Morgan Stanley, Schwab, E*Trade CSV exports.</p>
                </div>
              </div>
            </Card>

            <Card>
              <h3 className="text-lg font-bold mb-4 text-blue-900 border-b border-slate-100 pb-2">3. Manual Adjustments</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputGroup label="Total Global Net Worth" helpText="Total assets minus liabilities. Includes 401k, Brokerage, Home Equity, etc. Used for the $2M Exit Tax test.">
                  <CurrencyInput value={profile.netWorth} onChange={(val) => updateProfile('netWorth', val)} />
                </InputGroup>

                <InputGroup label="Annual Household Income" helpText="Adjusted Gross Income. Used for the Tax Liability test.">
                  <CurrencyInput value={profile.annualIncome} onChange={(val) => updateProfile('annualIncome', val)} />
                </InputGroup>

                <InputGroup label="Unrealized Capital Gains" helpText="Total profit across all stock/crypto accounts if you sold today. Critical for tax planning.">
                  <CurrencyInput value={profile.unrealizedGains} onChange={(val) => updateProfile('unrealizedGains', val)} />
                </InputGroup>

                <InputGroup label="US-Situs Assets" helpText="Assets legally located in the US (US Stocks, US Real Estate). 401ks/Bank deposits are usually exempt from Estate Tax.">
                  <CurrencyInput value={profile.usSitusAssets} onChange={(val) => updateProfile('usSitusAssets', val)} />
                </InputGroup>
                <InputGroup label="Largest Single Stock Position" helpText="Ticker Symbol (e.g. AAPL, NVDA)">
                  <input
                    type="text"
                    value={profile.concentratedStockTicker}
                    onChange={(e) => updateProfile('concentratedStockTicker', e.target.value)}
                    className="block w-full rounded-md border-slate-300 py-2 px-3 border uppercase"
                    placeholder="TICKER"
                  />
                </InputGroup>
                <InputGroup label="Value of Position" helpText="Total USD value of this specific stock holding.">
                  <CurrencyInput value={profile.concentratedStockValue} onChange={(val) => updateProfile('concentratedStockValue', val)} />
                </InputGroup>
              </div>
            </Card>

            <button
              onClick={() => setActiveTab('dashboard')}
              className="w-full py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              Analyze My Profile <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}

        {/* --- VIEW 2: EXECUTIVE DASHBOARD --- */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex justify-between items-end">
              <div>
                <h1 className="text-2xl font-bold text-slate-900">Executive Analysis</h1>
                <p className="text-slate-500">Overview based on your provided inputs.</p>
              </div>
              <button onClick={() => setActiveTab('input')} className="text-sm text-blue-600 font-medium hover:underline flex items-center gap-1">
                <RefreshCw className="w-4 h-4" /> Edit Inputs
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Arbitrage Card */}
              <Card className="border-l-4 border-l-emerald-500" onClick={() => setActiveTab('arbitrage')}>
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 bg-emerald-100 rounded text-emerald-600"><TrendingUp className="w-6 h-6" /></div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </div>
                <div className="text-sm text-slate-500 font-medium uppercase tracking-wide">Potential Tax Savings</div>
                <div className="text-2xl font-bold text-slate-900 my-1">
                  ${arbitrageSavings.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-slate-500">
                  By selling in India (RNOR) vs {profile.state}
                </div>
              </Card>

              {/* Exit Tax Card */}
              <Card className={`border-l-4 ${isCoveredExpat ? 'border-l-rose-500' : 'border-l-blue-500'}`} onClick={() => setActiveTab('exittax')}>
                <div className="flex justify-between items-start mb-2">
                  <div className={`p-2 rounded ${isCoveredExpat ? 'bg-rose-100 text-rose-600' : 'bg-blue-100 text-blue-600'}`}>
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </div>
                <div className="text-sm text-slate-500 font-medium uppercase tracking-wide">Exit Tax Status</div>
                <div className={`text-2xl font-bold my-1 ${isCoveredExpat ? 'text-rose-600' : 'text-slate-900'}`}>
                  {isCoveredExpat ? "AT RISK" : "SAFE"}
                </div>
                <div className="text-xs text-slate-500">
                  {profile.visaStatus === 'H1B' ? 'H1B Exempt from 8-yr Rule' : isCoveredExpat ? 'Triggers Covered Expat' : 'Below Thresholds'}
                </div>
              </Card>

              {/* Estate Tax Card */}
              <Card className={`border-l-4 ${potentialEstateTax > 0 ? 'border-l-amber-500' : 'border-l-slate-300'}`} onClick={() => setActiveTab('estatetax')}>
                <div className="flex justify-between items-start mb-2">
                  <div className="p-2 bg-amber-100 rounded text-amber-600"><Users className="w-6 h-6" /></div>
                  <ChevronRight className="w-5 h-5 text-slate-300" />
                </div>
                <div className="text-sm text-slate-500 font-medium uppercase tracking-wide">Estate Tax Exposure</div>
                <div className="text-2xl font-bold text-slate-900 my-1">
                  ${potentialEstateTax.toLocaleString('en-US', { maximumFractionDigits: 2 })}
                </div>
                <div className="text-xs text-slate-500">
                  Potential tax if passing away as non-resident
                </div>
              </Card>
            </div>

            <Card className="bg-slate-800 text-white border-none">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/10 rounded-lg">
                  <PieChart className="w-8 h-8 text-blue-300" />
                </div>
                <div>
                  <h3 className="font-bold text-lg">Portfolio Concentration Alert</h3>
                  <p className="text-blue-200 text-sm mb-4 max-w-2xl">
                    You have <strong>{concentrationPct.toFixed(1)}%</strong> of your Net Worth in {profile.concentratedStockTicker || "a single stock"}.
                    {concentrationPct > 20
                      ? " This is dangerously high. A 20% drop in this stock impacts your total wealth significantly."
                      : " This is within reasonable limits, but monitor closely."}
                  </p>
                  {concentrationPct > 20 && (
                    <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden max-w-sm">
                      <div className="bg-rose-500 h-full" style={{ width: `${Math.min(concentrationPct, 100)}%` }}></div>
                    </div>
                  )}
                </div>
              </div>
            </Card>

            {/* DRIP ALERT - Dashboard Visibility */}
            {profile.hasDRIP && (
              <Card className="bg-amber-50 border-amber-200">
                <div className="flex gap-4 items-start">
                  <AlertTriangle className="w-6 h-6 text-amber-600 mt-1" />
                  <div>
                    <h3 className="font-bold text-amber-900">DRIP Detected</h3>
                    <p className="text-sm text-amber-800">
                      We found dividend reinvestment activity in your portfolio file.
                      You should disable this to prevent "tax drag" and maintain liquidity.
                    </p>
                  </div>
                </div>
              </Card>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <h3 className="font-bold text-slate-900 mb-4">Your Data Profile</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Visa Status</span>
                    <span className="font-medium">{profile.visaStatus} {profile.visaStatus === 'Green Card' && `(${profile.yearsOnGreenCard} yrs)`}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Net Worth</span>
                    <span className="font-medium">${profile.netWorth.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Domicile</span>
                    <span className="font-medium">{profile.state}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-slate-100">
                    <span className="text-slate-500">Unrealized Gains</span>
                    <span className="font-medium text-emerald-600">${profile.unrealizedGains.toLocaleString()}</span>
                  </div>
                </div>
              </Card>
              <Card className="bg-blue-50 border-blue-100">
                <h3 className="font-bold text-blue-900 mb-2">Recommendation</h3>
                <p className="text-sm text-blue-800 leading-relaxed">
                  Based on your inputs, your primary focus should be
                  {isCoveredExpat
                    ? " mitigating the Exit Tax. You are currently flagged as a Covered Expatriate risk. You must lower your Net Worth or relinquish your Green Card before Year 8."
                    : arbitrageSavings > 50000
                      ? " the 'Golden Window' strategy. You stand to save significantly by deferring sales until you establish RNOR status in India."
                      : " portfolio diversification. Your tax risks are manageable, but your concentration risk is the main threat to wealth preservation."
                  }
                </p>
              </Card>
            </div>
          </div>
        )}

        {/* --- VIEW 3: EXIT TAX DEEP DIVE --- */}
        {activeTab === 'exittax' && (
          <div className="space-y-6">
            <SectionHeader icon={ShieldAlert} title="Covered Expatriate Analysis" subtitle="IRC § 877A Determination" />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Test 1 */}
              <Card className={`${test1_LongTermResident ? 'border-rose-500 border-2' : 'border-emerald-500 border-2'}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Test 1: Immigration</div>
                <h3 className="font-bold text-lg mb-2">Long-Term Resident</h3>
                <p className="text-sm text-slate-600 mb-4">Have you held a Green Card for 8 of the last 15 years?</p>
                <div className={`p-2 rounded text-center font-bold ${test1_LongTermResident ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {test1_LongTermResident ? "FAILED (YES)" : "PASSED (NO)"}
                </div>
                <div className="mt-2 text-xs text-center text-slate-400">Your Status: {profile.yearsOnGreenCard} Years</div>
              </Card>

              {/* Test 2 */}
              <Card className={`${test2_NetWorth ? 'border-amber-500 border-2' : 'border-emerald-500 border-2'} ${!test1_LongTermResident ? 'opacity-50' : ''}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Test 2: Net Worth</div>
                <h3 className="font-bold text-lg mb-2">Net Worth {'>'} $2M</h3>
                <p className="text-sm text-slate-600 mb-4">Is your global net worth above $2,000,000?</p>
                <div className={`p-2 rounded text-center font-bold ${test2_NetWorth ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {test2_NetWorth ? "FAILED (YES)" : "PASSED (NO)"}
                </div>
                <div className="mt-2 text-xs text-center text-slate-400">Yours: ${(profile.netWorth / 1000000).toFixed(2)}M</div>
              </Card>

              {/* Test 3 */}
              <Card className={`${test3_TaxLiability ? 'border-amber-500 border-2' : 'border-emerald-500 border-2'} ${!test1_LongTermResident ? 'opacity-50' : ''}`}>
                <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">Test 3: Tax Liability</div>
                <h3 className="font-bold text-lg mb-2">Avg Tax {'>'} $201k</h3>
                <p className="text-sm text-slate-600 mb-4">Is your 5-yr avg income tax bill {'>'} $201k?</p>
                <div className={`p-2 rounded text-center font-bold ${test3_TaxLiability ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                  {test3_TaxLiability ? "FAILED (Likely)" : "PASSED (Likely)"}
                </div>
                <div className="mt-2 text-xs text-center text-slate-400">Est. Tax: ${(profile.annualIncome * 0.25).toFixed(0)}</div>
              </Card>
            </div>

            <Card className="bg-slate-50 border-slate-200">
              <h3 className="font-bold text-slate-900 mb-2">Calculation Logic</h3>
              <p className="text-sm text-slate-600 mb-4">
                You are a "Covered Expatriate" ONLY IF you fail Test 1 <strong>AND</strong> (Test 2 OR Test 3).
              </p>
              <div className="bg-white p-4 rounded border border-slate-200">
                <div className="flex justify-between items-center">
                  <span className="font-medium text-slate-700">Estimated Exit Tax Bill:</span>
                  <span className={`text-xl font-bold ${estimatedExitTax > 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                    ${estimatedExitTax.toLocaleString()}
                  </span>
                </div>
                {estimatedExitTax > 0 && <p className="text-xs text-rose-500 mt-1">Calculated as (Unrealized Gains - $866k Exemption) * 23.8%</p>}
              </div>
            </Card>
          </div>
        )}

        {/* --- VIEW 4: ARBITRAGE --- */}
        {activeTab === 'arbitrage' && (
          <div className="space-y-6">
            <SectionHeader icon={TrendingUp} title="RNOR Tax Arbitrage" subtitle="The cost of selling now vs. later." />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* US Side */}
              <div className="space-y-4">
                <h3 className="font-bold text-center text-slate-700">Option A: Sell in {profile.state} (Now)</h3>
                <Card className="border-t-4 border-t-rose-500">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>Federal (20%)</span>
                      <span className="text-rose-600 font-mono">${(profile.unrealizedGains * 0.20).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>NIIT (3.8%)</span>
                      <span className="text-rose-600 font-mono">${(profile.unrealizedGains * 0.038).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>State ({profile.state})</span>
                      <span className="text-rose-600 font-mono">${(profile.unrealizedGains * stateRate).toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </div>
                    <div className="h-px bg-slate-200 my-2"></div>
                    <div className="flex justify-between font-bold">
                      <span>Total Tax Cost</span>
                      <span className="text-rose-700 font-mono text-lg">${costToSellInUS.toLocaleString(undefined, { maximumFractionDigits: 2 })}</span>
                    </div>
                  </div>
                </Card>
              </div>

              {/* India Side */}
              <div className="space-y-4">
                <h3 className="font-bold text-center text-slate-700">Option B: Sell in India (RNOR Status)</h3>
                <Card className="border-t-4 border-t-emerald-500">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span>US Tax (Non-Resident)</span>
                      <span className="text-emerald-600 font-mono">$0.00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>India Tax (RNOR)</span>
                      <span className="text-emerald-600 font-mono">$0.00</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Penalty/Fees</span>
                      <span className="text-emerald-600 font-mono">$0.00</span>
                    </div>
                    <div className="h-px bg-slate-200 my-2"></div>
                    <div className="flex justify-between font-bold">
                      <span>Total Tax Cost</span>
                      <span className="text-emerald-600 font-mono text-lg">$0.00</span>
                    </div>
                  </div>
                </Card>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 p-6 rounded-xl flex items-center justify-between">
              <div>
                <h3 className="font-bold text-blue-900 text-lg">Your "Golden Window" Savings</h3>
                <p className="text-blue-700 text-sm">By waiting to sell until you break US residency and establish RNOR.</p>
              </div>
              <div className="text-3xl font-bold text-blue-800">
                ${arbitrageSavings.toLocaleString(undefined, { maximumFractionDigits: 2 })}
              </div>
            </div>
          </div>
        )}

        {/* --- VIEW 5: ESTATE TAX --- */}
        {activeTab === 'estatetax' && (
          <div className="space-y-6">
            <SectionHeader icon={Users} title="The Estate Tax Trap" subtitle="Assets in US vs. Non-US Domicile" />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <div className="text-sm font-bold text-slate-500 uppercase mb-2">Current Status (US Domicile)</div>
                <div className="text-4xl font-bold text-emerald-600 mb-1">$13.61M</div>
                <div className="text-sm text-slate-600">Exemption Limit</div>
                <div className="mt-4 text-sm bg-emerald-50 p-3 rounded text-emerald-800 border border-emerald-100">
                  As a US domiciliary, you are protected up to $13M+. Your ${profile.usSitusAssets.toLocaleString()} in US assets are fully safe.
                </div>
              </Card>

              <Card>
                <div className="text-sm font-bold text-slate-500 uppercase mb-2">Future Status (Non-Resident)</div>
                <div className="text-4xl font-bold text-rose-600 mb-1">$60,000</div>
                <div className="text-sm text-slate-600">Exemption Limit</div>
                <div className="mt-4 text-sm bg-rose-50 p-3 rounded text-rose-800 border border-rose-100">
                  If you move back to India, your exemption drops to $60k.
                  <br /><br />
                  <strong>Risk:</strong> ${estateTaxExposure.toLocaleString()} of your assets are exposed.
                  <br />
                  <strong>Potential Tax:</strong> 40% of exposed amount = <strong>${potentialEstateTax.toLocaleString(undefined, { maximumFractionDigits: 2 })}</strong>.
                </div>
              </Card>
            </div>

            <Card>
              <h3 className="font-bold text-slate-900 mb-2">Strategy to Fix This</h3>
              <ul className="list-disc pl-5 space-y-2 text-sm text-slate-700">
                <li><strong>Before leaving:</strong> Do nothing, you are protected by US domicile.</li>
                <li><strong>Immediately after leaving (RNOR Window):</strong> Sell US-situs assets (US Stocks/ETFs) tax-free.</li>
                <li><strong>Reinvestment:</strong> Buy "Offshore" ETFs (e.g., Ireland Domiciled) or Indian assets. These are NOT "US-situs" and thus exempt from US Estate Tax.</li>
              </ul>
            </Card>
          </div>
        )}

        {/* --- VIEW 6: ACTION PLAN --- */}
        {activeTab === 'roadmap' && (
          <div className="space-y-6">
            <SectionHeader icon={CheckCircle} title="Strategic Action Plan" subtitle="Based on your profile" />

            <div className="space-y-4">

              {/* DRIP ACTION - CONDITIONAL */}
              {profile.hasDRIP && (
                <div className="bg-white border border-slate-200 rounded-lg p-4 flex gap-4">
                  <div className="bg-amber-100 text-amber-600 font-bold rounded-lg w-12 h-12 flex items-center justify-center text-xl shrink-0">1</div>
                  <div>
                    <h3 className="font-bold text-slate-900">Stop Dividend Reinvestment (DRIP)</h3>
                    <p className="text-sm text-slate-600">
                      We detected dividend reinvestment (DRIP) in your profile.
                      Turn this off for {profile.concentratedStockTicker || "your US ETFs"} to prevent "tax drag" (paying tax on dividends you didn't receive as cash).
                    </p>
                  </div>
                </div>
              )}

              {/* COVERED EXPAT ACTION - CONDITIONAL */}
              {isCoveredExpat && (
                <div className="bg-white border-l-4 border-l-rose-500 shadow-sm rounded-r-lg p-4 flex gap-4">
                  <div className="bg-rose-100 text-rose-600 font-bold rounded-lg w-12 h-12 flex items-center justify-center text-xl shrink-0">!</div>
                  <div>
                    <h3 className="font-bold text-rose-700">CRITICAL: Manage Covered Expatriate Risk</h3>
                    <p className="text-sm text-slate-600">You are currently flagged. Before Year 8 of your Green Card, you must either surrender the card or reduce your Net Worth below $2M (via gifting or spending).</p>
                  </div>
                </div>
              )}

              <div className="bg-white border border-slate-200 rounded-lg p-4 flex gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold rounded-lg w-12 h-12 flex items-center justify-center text-xl shrink-0">2</div>
                <div>
                  <h3 className="font-bold text-slate-900">Execute the "Golden Window" Sale</h3>
                  <p className="text-sm text-slate-600">Plan to sell your ${profile.unrealizedGains.toLocaleString(undefined, { maximumFractionDigits: 2 })} of gains <i>after</i> you move to India but <i>before</i> 2-3 years pass (RNOR window).</p>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-lg p-4 flex gap-4">
                <div className="bg-blue-100 text-blue-600 font-bold rounded-lg w-12 h-12 flex items-center justify-center text-xl shrink-0">3</div>
                <div>
                  <h3 className="font-bold text-slate-900">Estate Tax Immunization</h3>
                  <p className="text-sm text-slate-600">Once non-resident, do not hold more than $60k in US stocks. Move funds to Ireland-domiciled ETFs (VWRA/CSPX) or Indian Mutual Funds.</p>
                </div>
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
