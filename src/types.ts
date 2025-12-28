export interface UserProfile {
    name: string;
    visaStatus: 'H1B' | 'L1' | 'Green Card' | 'Citizen';
    yearsOnGreenCard: number;
    filingStatus: 'single' | 'married';
    state: 'NJ' | 'NY' | 'CA' | 'TX' | 'WA' | 'Other';

    annualIncome: number;
    netWorth: number;
    unrealizedGains: number;
    usSitusAssets: number;

    concentratedStockValue: number;
    concentratedStockTicker: string;
    hasDRIP: boolean;
}
