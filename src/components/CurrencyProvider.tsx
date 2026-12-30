'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

type Currency = 'EUR' | 'USD';

interface CurrencyContextType {
  currency: Currency;
  setCurrency: (c: Currency) => void;
  formatAmount: (amount: number | string | null | undefined, sourceCurrency?: string) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="flex shrink-0 items-center rounded-full border border-white/20 bg-white/10 p-0.5 text-[11px] font-bold sm:text-xs">
      <button
        type="button"
        onClick={() => setCurrency('EUR')}
        className={`whitespace-nowrap rounded-full px-2 py-1 transition sm:px-2.5 ${
          currency === 'EUR'
            ? 'bg-[#C5A059] text-[#0A192F]'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        € EUR
      </button>
      <button
        type="button"
        onClick={() => setCurrency('USD')}
        className={`whitespace-nowrap rounded-full px-2 py-1 transition sm:px-2.5 ${
          currency === 'USD'
            ? 'bg-[#C5A059] text-[#0A192F]'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        $ USD
      </button>
    </div>
  );
}

    // Ücretsiz güncel EUR -> USD kurunu çek
    fetch('https://frankfurter.app')
      .then((res) => res.json())
      .then((data) => {
        if (data?.rates?.USD) {
          setEurToUsdRate(data.rates.USD);
        }
      })
      .catch(() => {
        // Ağ hatası olursa yedek kuru kullan
      });
  }, []);

  const setCurrency = (c: Currency) => {
    setCurrencyState(c);
    localStorage.setItem('yachtoza_currency', c);
  };

  const formatAmount = (
    amount: number | string | null | undefined,
    sourceCurrency: string = 'EUR'
  ) => {
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      return 'Price on Request';
    }

    let numericValue = Number(amount);
    const src = (sourceCurrency || 'EUR').toUpperCase();

    // Kur dönüşümü
    if (src === 'EUR' && currency === 'USD') {
      numericValue = numericValue * eurToUsdRate;
    } else if (src === 'USD' && currency === 'EUR') {
      numericValue = numericValue / eurToUsdRate;
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      maximumFractionDigits: 0,
    }).format(numericValue);
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  const context = useContext(CurrencyContext);
  if (!context) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
}
export function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <div className="flex items-center rounded-full border border-white/20 bg-white/10 p-0.5 text-xs font-bold">
      <button
        type="button"
        onClick={() => setCurrency('EUR')}
        className={`rounded-full px-2.5 py-1 transition ${
          currency === 'EUR'
            ? 'bg-[#C5A059] text-[#0A192F]'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        € EUR
      </button>
      <button
        type="button"
        onClick={() => setCurrency('USD')}
        className={`rounded-full px-2.5 py-1 transition ${
          currency === 'USD'
            ? 'bg-[#C5A059] text-[#0A192F]'
            : 'text-slate-300 hover:text-white'
        }`}
      >
        $ USD
      </button>
    </div>
  );
}

export function PriceDisplay({
  amount,
  sourceCurrency = 'EUR',
  suffix = '',
}: {
  amount: number | string | null | undefined;
  sourceCurrency?: string;
  suffix?: string;
}) {
  const { formatAmount } = useCurrency();
  const formatted = formatAmount(amount, sourceCurrency);

  if (formatted === 'Price on Request') {
    return <span>{formatted}</span>;
  }

  return (
    <span>
      {formatted}
      {suffix}
    </span>
  );
}
export function MaxBudgetLabel({ isCharter }: { isCharter: boolean }) {
  const { currency } = useCurrency();
  const symbol = currency === 'USD' ? '$' : '€';

  return (
    <label className="mb-1 block text-xs font-semibold uppercase text-slate-500">
      {isCharter ? `Max Weekly (${symbol})` : `Max Price (${symbol})`}
    </label>
  );
}
