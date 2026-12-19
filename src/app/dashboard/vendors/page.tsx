"use client";

import { useState, useEffect, useCallback } from "react";
import { apiRequest } from "@/lib/api-client";

interface Vendor {
  _id: string;
  name: string;
  upi_id: string | null;
  bank_account: string | null;
  ifsc: string | null;
  is_active: boolean;
}

export default function VendorsPage() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: "", upi_id: "", bank_account: "", ifsc: "" });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const fetchVendors = useCallback(async () => {
    setLoading(true);
    try {
      const data = await apiRequest("/api/vendors");
      if (data.success) setVendors(data.data);
    } catch {
      // handled by api-client
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchVendors();
  }, [fetchVendors]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setSubmitting(true);

    try {
      const data = await apiRequest("/api/vendors", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      if (data.success) {
        setFormData({ name: "", upi_id: "", bank_account: "", ifsc: "" });
        setShowForm(false);
        fetchVendors();
      } else {
        setFormError(data.error || "Failed to create vendor");
      }
    } catch {
      setFormError("Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-slate-400">Loading vendors...</div>;
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="glow-text text-xl font-semibold">Vendors</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-gradient-to-r from-blue-500 to-violet-500 text-white shadow-[0_0_20px_-6px] shadow-blue-500/70 px-4 py-2 rounded-md text-sm hover:brightness-110 transition-colors"
        >
          {showForm ? "Cancel" : "Add Vendor"}
        </button>
      </div>

      {showForm && (
        <div className="bg-white/[0.04] rounded-lg shadow-sm border border-white/10 p-6 mb-6">
          <h2 className="text-lg font-medium mb-4">New Vendor</h2>
          {formError && (
            <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded mb-4 text-sm">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-white/15 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">UPI ID</label>
              <input
                type="text"
                value={formData.upi_id}
                onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                className="w-full px-3 py-2 border border-white/15 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="vendor@upi"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">Bank Account</label>
              <input
                type="text"
                value={formData.bank_account}
                onChange={(e) => setFormData({ ...formData, bank_account: e.target.value })}
                className="w-full px-3 py-2 border border-white/15 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-200 mb-1">IFSC</label>
              <input
                type="text"
                value={formData.ifsc}
                onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })}
                className="w-full px-3 py-2 border border-white/15 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="md:col-span-2">
              <button
                type="submit"
                disabled={submitting}
                className="bg-gradient-to-r from-blue-500 to-violet-500 text-white shadow-[0_0_20px_-6px] shadow-blue-500/70 px-6 py-2 rounded-md text-sm hover:brightness-110 disabled:opacity-50 transition-colors"
              >
                {submitting ? "Creating..." : "Create Vendor"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white/[0.04] rounded-lg shadow-sm border border-white/10 overflow-hidden">
        <table className="min-w-full divide-y divide-white/10">
          <thead className="bg-white/[0.03]">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">UPI ID</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Bank Account</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">IFSC</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {vendors.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-6 py-8 text-center text-slate-400">
                  No vendors found. Add one to get started.
                </td>
              </tr>
            ) : (
              vendors.map((vendor) => (
                <tr key={vendor._id} className="hover:bg-white/[0.03]">
                  <td className="px-6 py-4 text-sm font-medium text-slate-50">{vendor.name}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{vendor.upi_id || "—"}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{vendor.bank_account || "—"}</td>
                  <td className="px-6 py-4 text-sm text-slate-300">{vendor.ifsc || "—"}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
