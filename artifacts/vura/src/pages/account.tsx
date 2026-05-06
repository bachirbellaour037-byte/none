import { Layout } from "@/components/layout";
import { usePreferences } from "@/hooks/use-preferences";
import { currencies, Language, Currency } from "@/lib/i18n";
import { useUpdateProfile, getGetProfileQueryKey, useHealthCheck } from "@workspace/api-client-react";
import { useUser, useClerk, Show } from "@clerk/react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Package, LogOut, Globe, User, Activity, Settings, CheckCircle } from "lucide-react";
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
    updateProfile.mutate({ data: { preferredLanguage: newLang } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() }) });
  };

  const handleCurrencyChange = (val: string) => {
    const newCurr = val as Currency;
    setCurrency(newCurr);
    updateProfile.mutate({ data: { preferredCurrency: newCurr } }, { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetProfileQueryKey() }) });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-black text-gray-900 mb-8">{t("account")}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Profile Card */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-gray-100 rounded-2xl p-6 shadow-sm text-center">
            <img
              src={user?.imageUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(user?.fullName || 'User')}&background=FFD700&color=1A1A1A&size=128`}
              alt="Profile"
              className="w-20 h-20 rounded-full mx-auto mb-4 ring-4 ring-yellow-100"
            />
            <h2 className="text-lg font-bold text-gray-900">{user?.fullName || "Vura Shopper"}</h2>
            <p className="text-sm text-gray-500 mt-1">{user?.primaryEmailAddress?.emailAddress}</p>
            <div className="flex items-center justify-center gap-1.5 mt-2 text-xs text-green-600">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Verified Account</span>
            </div>
          </div>

          <Link href="/orders" className="flex items-center gap-3 p-4 bg-white border border-gray-100 rounded-xl shadow-sm hover:shadow-md transition-shadow group">
            <div className="w-10 h-10 bg-yellow-50 rounded-full flex items-center justify-center group-hover:bg-yellow-100 transition-colors">
              <Package className="w-5 h-5 text-yellow-600" />
            </div>
            <div>
              <p className="font-semibold text-gray-900 text-sm">{t("orders")}</p>
              <p className="text-xs text-gray-500">View your order history</p>
            </div>
          </Link>

          <div className="p-4 bg-white border border-gray-100 rounded-xl shadow-sm">
            <div className="flex items-center gap-2 text-xs text-gray-400">
              <Activity className="w-3.5 h-3.5" />
              <span>System: {health?.status === "ok" ? <span className="text-green-500 font-medium">Operational</span> : "Checking..."}</span>
            </div>
          </div>
        </div>

        {/* Right: Settings */}
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-gray-400" />
              <h3 className="font-bold text-gray-900">Preferences</h3>
            </div>
            <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">{t("language")}</Label>
                <Select value={language} onValueChange={handleLanguageChange}>
                  <SelectTrigger className="w-full bg-gray-50 border-gray-200 rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                    <SelectItem value="fr">🇫🇷 Français</SelectItem>
                    <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">{t("currency")}</Label>
                <Select value={currency} onValueChange={handleCurrencyChange}>
                  <SelectTrigger className="w-full bg-gray-50 border-gray-200 rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(currencies).map(code => (
                      <SelectItem key={code} value={code}>
                        {currencies[code as Currency].symbol} {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center gap-2">
              <Settings className="w-5 h-5 text-gray-400" />
              <h3 className="font-bold text-gray-900">Account Actions</h3>
            </div>
            <div className="p-5">
              <Button
                variant="outline"
                className="border-red-200 text-red-500 hover:bg-red-50 hover:text-red-600 font-semibold rounded-xl h-11"
                onClick={() => signOut()}
              >
                <LogOut className="w-4 h-4 mr-2" />
                {t("sign_out")}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function Account() {
  const { t, language, setLanguage, currency, setCurrency } = usePreferences();
  const { data: health } = useHealthCheck();

  return (
    <Layout>
      <Show when="signed-in">
        <AccountContent />
      </Show>

      <Show when="signed-out">
        <div className="max-w-lg mx-auto py-16">
          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm p-10 text-center mb-6">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-5">
              <User className="w-9 h-9 text-gray-400" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Welcome to Vura</h2>
            <p className="text-gray-500 mb-8">Sign in to track orders, save preferences, and enjoy a faster checkout.</p>
            <div className="flex flex-col gap-3">
              <Button asChild className="w-full bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-xl h-12">
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild variant="outline" className="w-full rounded-xl h-12 border-gray-200 font-semibold text-gray-700">
                <Link href="/sign-up">Create Account</Link>
              </Button>
            </div>
          </div>

          <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden">
            <div className="p-5 border-b border-gray-100 flex items-center gap-2">
              <Globe className="w-5 h-5 text-gray-400" />
              <h3 className="font-bold text-gray-900">Guest Preferences</h3>
            </div>
            <div className="p-5 grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">{t("language")}</Label>
                <Select value={language} onValueChange={(v) => setLanguage(v as Language)}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="en">🇬🇧 English</SelectItem>
                    <SelectItem value="fr">🇫🇷 Français</SelectItem>
                    <SelectItem value="ar">🇸🇦 العربية</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-700">{t("currency")}</Label>
                <Select value={currency} onValueChange={(v) => setCurrency(v as Currency)}>
                  <SelectTrigger className="bg-gray-50 border-gray-200 rounded-xl h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.keys(currencies).map(code => (
                      <SelectItem key={code} value={code}>
                        {currencies[code as Currency].symbol} {code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          <div className="text-center mt-4">
            <p className="text-xs text-gray-400 flex items-center justify-center gap-1">
              <Activity className="w-3 h-3" />
              {health?.status === "ok" ? "All Systems Operational" : "Checking..."}
            </p>
          </div>
        </div>
      </Show>
    </Layout>
  );
}
