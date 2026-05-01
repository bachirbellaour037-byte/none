import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useGetProfile } from "@workspace/api-client-react";
import { useUser } from "@clerk/react";
import { Language, Currency, translations, currencies, TranslationKey } from "@/lib/i18n";

interface PreferencesContextType {
  language: Language;
  currency: Currency;
  setLanguage: (lang: Language) => void;
  setCurrency: (curr: Currency) => void;
  t: (key: TranslationKey) => string;
  formatPrice: (priceInUsd: number) => string;
}

const PreferencesContext = createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: ReactNode }) {
  const { isSignedIn } = useUser();
  const { data: profile } = useGetProfile({ query: { enabled: !!isSignedIn } });

  const [language, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem("vura_lang") as Language;
    if (saved && (saved === "en" || saved === "fr" || saved === "ar")) return saved;
    const browserLang = navigator.language.split("-")[0];
    if (browserLang === "fr" || browserLang === "ar") return browserLang as Language;
    return "en";
  });

  const [currency, setCurrState] = useState<Currency>(() => {
    const saved = localStorage.getItem("vura_curr") as Currency;
    if (saved && currencies[saved]) return saved;
    return "USD";
  });

  useEffect(() => {
    if (profile?.preferredLanguage && (profile.preferredLanguage === "en" || profile.preferredLanguage === "fr" || profile.preferredLanguage === "ar")) {
      setLangState(profile.preferredLanguage as Language);
    }
    if (profile?.preferredCurrency && profile.preferredCurrency in currencies) {
      setCurrState(profile.preferredCurrency as Currency);
    }
  }, [profile]);

  const setLanguage = (lang: Language) => {
    setLangState(lang);
    localStorage.setItem("vura_lang", lang);
  };

  const setCurrency = (curr: Currency) => {
    setCurrState(curr);
    localStorage.setItem("vura_curr", curr);
  };

  useEffect(() => {
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: TranslationKey) => translations[language][key] || translations.en[key] || key;

  const formatPrice = (priceInUsd: number) => {
    const rate = currencies[currency].rate;
    const symbol = currencies[currency].symbol;
    const converted = priceInUsd * rate;
    
    // Format based on language for RTL/LTR placement
    if (language === "ar") {
      return `${converted.toFixed(2)} ${symbol}`;
    }
    return `${symbol}${converted.toFixed(2)}`;
  };

  return (
    <PreferencesContext.Provider value={{ language, currency, setLanguage, setCurrency, t, formatPrice }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = useContext(PreferencesContext);
  if (context === undefined) {
    throw new Error("usePreferences must be used within a PreferencesProvider");
  }
  return context;
}
