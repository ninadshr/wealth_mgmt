import type { UserProfile } from './types';

export const DEFAULT_PROFILE: UserProfile = {
    name: "Guest User",
    visaStatus: 'H1B',
    yearsOnGreenCard: 0,
    filingStatus: 'married',
    state: 'NJ',
    annualIncome: 0,
    netWorth: 0,
    unrealizedGains: 0,
    usSitusAssets: 0,
    concentratedStockValue: 0,
    concentratedStockTicker: "",
    hasDRIP: false
};

export const TAX_RATES = {
    fedCapGains: 0.20,
    niit: 0.038,
    states: {
        NJ: 0.1075,
        NY: 0.0965,
        CA: 0.133,
        TX: 0.0,
        WA: 0.07,
        Other: 0.05
    },
    estateExemption: {
        citizen: 13610000,
        nra: 60000
    },
    coveredExpat: {
        netWorthThreshold: 2000000,
        taxLiabilityThreshold: 201000
    }
};
