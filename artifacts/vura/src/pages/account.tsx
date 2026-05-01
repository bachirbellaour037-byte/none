import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { currencies, Language, Currency } from "@/lib/i18n";
import { useUpdateProfile, getGetProfileQueryKey, useHealthCheck } from "@workspace/api-client-react";
import { useUser, useClerk, Show } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Package, LogOut, Settings, CreditCard, Globe, User, Activity } from "lucide-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";

function AccountContent() {
  const { t, language, setLanguage, currency, setCurrency } = usePreferences();
  const { user } = useUser();
  const { signOut } = useClerk();
  const updateProfile = useUpdateProfile();
  const queryClient = useQueryClient();
  const { data: health } = useHealthCheck();

  const handleLanguageChange = (val: string) => {
    const newLang = val as Language;
    setLanguage(newLang);
    updateProfile.mutate(
      { data: { preferredLanguage: newLang } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() }) }
    );
  };

  const handleCurrencyChange = (val: string) => {
    const newCurr = val as Currency;
    setCurrency(newCurr);
    updateProfile.mutate(
      { data: { preferredCurrency: newCurr } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() }) }
    );
  };

  return (
    <div className="p-4 space-y-6">
      {/* Profile Card */}
      <div className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex items-center gap-4">
        <img 
          src={user?.imageUrl || `https://ui-avatars.com/api/?name=${user?.fullName || 'User'}&background=FFD700&color=1A1A1A`} 
          alt="Profile" 
          className="w-16 h-16 rounded-full bg-gray-100"
        />
        <div className="flex-1 min-w-0">
          <h2 className="text-xl font-bold text-gray-900 truncate">{user?.fullName || "Vura Shopper"}</h2>
          <p className="text-sm text-gray-500 truncate">{user?.primaryEmailAddress?.emailAddress}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Link href="/orders" className="bg-yellow-50 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-yellow-100 transition-colors">
          <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center text-gray-900">
            <Package className="w-5 h-5" />
          </div>
          <span className="font-bold text-gray-900">{t("orders")}</span>
        </Link>
        <Link href="/account" className="bg-gray-50 rounded-2xl p-4 flex flex-col items-center justify-center gap-2 hover:bg-gray-100 transition-colors">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center text-gray-900 shadow-sm border border-gray-100">
            <Settings className="w-5 h-5" />
          </div>
          <span className="font-bold text-gray-900">{t("settings")}</span>
        </Link>
      </div>

      {/* Settings section */}
      <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-gray-100 flex items-center gap-2">
          <Globe className="w-5 h-5 text-gray-400" />
          <h3 className="font-bold text-gray-900">Preferences</h3>
        </div>
        
        <div className="p-4 space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm text-gray-500">{t("language")}</Label>
            <Select value={language} onValueChange={handleLanguageChange}>
              <SelectTrigger className="w-full bg-gray-50 border-transparent rounded-xl h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="en">English</SelectItem>
                <SelectItem value="fr">Français</SelectItem>
                <SelectItem value="ar">العربية</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label className="text-sm text-gray-500">{t("currency")}</Label>
            <Select value={currency} onValueChange={handleCurrencyChange}>
              <SelectTrigger className="w-full bg-gray-50 border-transparent rounded-xl h-12">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {Object.keys(currencies).map(code => (
                  <SelectItem key={code} value={code}>
                    {code} ({currencies[code as Currency].symbol})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <div className="text-center">
        <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
          <Activity className="w-3 h-3" />
          System Status: {health?.status === "ok" ? "All Systems Operational" : "Checking..."}
        </p>
      </div>

      <Button 
        variant="outline" 
        className="w-full h-12 rounded-full border-gray-200 text-red-500 hover:bg-red-50 hover:text-red-600 font-bold"
        onClick={() => signOut()}
      >
        <LogOut className="w-4 h-4 mr-2" />
        {t("sign_out")}
      </Button>
    </div>
  );
}

export default function Account() {
  const { t, language, setLanguage, currency, setCurrency } = usePreferences();
  const { data: health } = useHealthCheck();

  return (
    <Layout>
      <header className="px-4 py-3 bg-white sticky top-0 z-20 border-b border-gray-100 flex items-center justify-center">
        <h1 className="text-lg font-bold text-gray-900">{t("account")}</h1>
      </header>

      <Show when="signed-in">
        <AccountContent />
      </Show>

      <Show when="signed-out">
        <div className="p-4 space-y-6">
          <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-gray-400" />
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-2">Welcome to Vura</h2>
            <p className="text-gray-500 mb-6 max-w-[250px]">Sign in to track orders, save preferences, and checkout faster.</p>
            <Button asChild className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-full h-12">
              <Link href="/sign-in">Sign In</Link>
            </Button>
            <Button asChild variant="outline" className="w-full mt-3 rounded-full h-12 border-gray-200 font-bold text-gray-700">
              <Link href="/sign-up">Create Account</Link>
            </Button>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl overflow-hidden shadow-sm">
            <div className="p-4 border-b border-gray-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-gray-400" />
              <h3 className="font-bold text-gray-900">Guest Preferences</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="space-y-1.5">
                <Label className="text-sm text-gray-500">{t("language")}</Label>
                <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
                  <SelectTrigger className="w-full bg-gray-50 border-transparent rounded-xl h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">English</SelectItem>
                    <SelectItem value="fr">Français</SelectItem>
                    <SelectItem value="ar">العربية</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm text-gray-500">{t("currency")}</Label>
                <Select value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                  <SelectTrigger className="w-full bg-gray-50 border-transparent rounded-xl h-12">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(currencies).map(code => (
                      <SelectItem key={code} value={code}>
                        {code} ({currencies[code as Currency].symbol})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="text-center">
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <Activity className="w-3 h-3" />
              System Status: {health?.status === "ok" ? "All Systems Operational" : "Checking..."}
            </p>
          </div>
        </div>
      </Show>
    </Layout>
  );
}
