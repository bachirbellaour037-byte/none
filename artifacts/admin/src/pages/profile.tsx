import { useState } from "react";
import { useUser, useClerk } from "@clerk/react";
import { AdminLayout } from "@/components/layout";
import { Mail, Shield, Lock, ExternalLink, CheckCircle, Store, Globe } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

function apiFetch(path: string) {
  return fetch(`/api${path}`, { headers: { "Content-Type": "application/json" } }).then((r) => r.json());
}

interface Stats {
  totalOrders: number;
  totalSales: number;
  newCustomers: number;
  totalProducts: number;
}

export default function Profile() {
  const { user } = useUser();
  const { openUserProfile } = useClerk();
  const [copied, setCopied] = useState(false);

  const { data: stats } = useQuery<Stats>({
    queryKey: ["admin-stats"],
    queryFn: () => apiFetch("/admin/stats"),
  });

  const email = user?.primaryEmailAddress?.emailAddress ?? "bellaoerhassan008@gmail.com";

  function copyEmail() {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <AdminLayout>
      <div className="max-w-2xl space-y-5">
        <div>
          <h2 className="text-xl font-black text-gray-900">Admin Profile</h2>
          <p className="text-sm text-gray-400">Your owner account and store settings</p>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-gradient-to-br from-yellow-400 to-yellow-300 px-6 py-8">
            <div className="flex items-center gap-4">
              <div className="w-20 h-20 rounded-2xl bg-white/30 backdrop-blur flex items-center justify-center text-4xl font-black text-gray-900 shadow-sm">
                {user?.firstName?.[0] ?? "H"}
              </div>
              <div>
                <h3 className="text-2xl font-black text-gray-900">{user?.firstName ?? "Hassan"} {user?.lastName ?? ""}</h3>
                <div className="flex items-center gap-1.5 mt-1">
                  <Shield size={14} className="text-gray-700" />
                  <span className="text-sm font-bold text-gray-700">Store Owner · Admin</span>
                </div>
              </div>
            </div>
          </div>

          <div className="px-6 py-5 space-y-4">
            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
              <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-xl border border-gray-200">
                <Mail size={16} className="text-gray-400 flex-shrink-0" />
                <span className="text-sm font-semibold text-gray-900 flex-1 truncate">{email}</span>
                <button onClick={copyEmail} className="flex items-center gap-1 text-xs text-gray-500 hover:text-gray-800 transition-colors">
                  {copied ? <CheckCircle size={14} className="text-green-500" /> : null}
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Account Status</label>
              <div className="flex items-center gap-2 p-3 bg-green-50 rounded-xl border border-green-200">
                <CheckCircle size={16} className="text-green-600 flex-shrink-0" />
                <span className="text-sm font-semibold text-green-800">Verified Owner Account</span>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Member Since</label>
              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                <span className="text-sm font-semibold text-gray-700">
                  {user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-4">
          <h3 className="font-black text-gray-900">Account Security</h3>
          <p className="text-sm text-gray-500">
            Password and security settings are managed through your Clerk account. Click below to open the account management portal.
          </p>
          <button
            onClick={() => openUserProfile()}
            className="flex items-center gap-2 px-4 py-3 bg-yellow-400 hover:bg-yellow-500 text-gray-900 font-bold rounded-xl transition-colors text-sm w-full sm:w-auto"
          >
            <Lock size={16} />
            Manage Password & Security
            <ExternalLink size={14} className="ml-auto sm:ml-1" />
          </button>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-2 mb-4">
            <Store size={16} className="text-yellow-600" />
            <h3 className="font-black text-gray-900">Store Summary</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: "Total Revenue", value: stats ? `$${stats.totalSales.toFixed(2)}` : "—" },
              { label: "Total Orders", value: stats ? String(stats.totalOrders) : "—" },
              { label: "Products Listed", value: stats ? String(stats.totalProducts) : "—" },
              { label: "New Customers (30d)", value: stats ? String(stats.newCustomers) : "—" },
            ].map(({ label, value }) => (
              <div key={label} className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</p>
                <p className="text-xl font-black text-gray-900 mt-1">{value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 space-y-3">
          <div className="flex items-center gap-2 mb-2">
            <Globe size={16} className="text-yellow-600" />
            <h3 className="font-black text-gray-900">Store Info</h3>
          </div>
          {[
            { label: "Store Name", value: "Vura Global E-commerce" },
            { label: "Admin Email", value: "bellaoerhassan008@gmail.com" },
            { label: "Platform", value: "Vura · Built on Replit" },
            { label: "Database", value: "PostgreSQL (Replit Managed)" },
            { label: "Auth Provider", value: "Clerk (Google OAuth + Email)" },
          ].map(({ label, value }) => (
            <div key={label} className="flex items-start justify-between py-2 border-b border-gray-50 last:border-0">
              <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide">{label}</span>
              <span className="text-sm font-semibold text-gray-700 text-right max-w-[60%]">{value}</span>
            </div>
          ))}
        </div>
      </div>
    </AdminLayout>
  );
}
