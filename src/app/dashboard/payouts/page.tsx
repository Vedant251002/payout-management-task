"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { apiRequest } from "@/lib/api-client";

interface Payout {
  _id: string;
  vendor_id: { _id: string; name: string } | null;
  amount: number;
  mode: string;
  status: string;
  created_by: { name: string } | null;
  created_at: string;
}

interface Vendor {
  _id: string;
  name: string;
}

const STATUS_COLORS: Record<string, string> = {
  Draft: "bg-white/[0.06] text-slate-200",
  Submitted: "bg-yellow-500/20 text-yellow-300",
  Approved: "bg-green-500/20 text-green-300",
  Rejected: "bg-red-500/20 text-red-300",
};

const formatINR = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);

function SummaryCard({ label, count, total, tone }: { label: string; count: number; total: number; tone: string }) {
  return (
    <div className="bg-white/[0.04] rounded-lg border border-white/10 shadow-sm p-4">
      <div className="flex items-center gap-2">
        <span className={`h-2 w-2 rounded-full ${tone}`} />
        <p className="text-xs font-medium text-slate-400 uppercase tracking-wide">{label}</p>
      </div>
      <p className="mt-2 text-2xl font-semibold text-slate-50">{formatINR(total)}</p>
      <p className="text-sm text-slate-400">
        {count} {count === 1 ? "payout" : "payouts"}
      </p>
    </div>
  );
}

export default function PayoutsPage() {
  const { user } = useAuth();
  const [payouts, setPayouts] = useState<Payout[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [vendorFilter, setVendorFilter] = useState("");
  const [allPayouts, setAllPayouts] = useState<Payout[]>([]);

  const fetchPayouts = useCallback(async () => {
    setLoading(true);
    setError("");
    const params = new URLSearchParams();
    if (statusFilter) params.set("status", statusFilter);
    if (vendorFilter) params.set("vendor_id", vendorFilter);

    try {
      const data = await apiRequest(`/api/payouts?${params.toString()}`);
      if (data.success) setPayouts(data.data);
      else setError(data.error || "Failed to load payouts");
    } catch {
      setError("Failed to load payouts");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, vendorFilter]);

  const fetchVendors = useCallback(async () => {
    try {
      const data = await apiRequest("/api/vendors");
      if (data.success) setVendors(data.data);
    } catch {
      // handled
    }
  }, []);

  const fetchSummary = useCallback(async () => {
    try {
      const data = await apiRequest("/api/payouts");
      if (data.success) setAllPayouts(data.data);
    } catch {
      // summary is optional
    }
  }, []);

  const summary = (status: string) => {
    const rows = allPayouts.filter((p) => p.status === status);
    return { count: rows.length, total: rows.reduce((sum, p) => sum + p.amount, 0) };
  };

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    fetchVendors();
    fetchPayouts();
  }, [fetchVendors, fetchPayouts]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="glow-text text-xl font-semibold">Payouts</h1>
        {user?.role === "OPS" && (
          <Link
            href="/dashboard/payouts/new"
            className="bg-gradient-to-r from-blue-500 to-violet-500 text-white shadow-[0_0_20px_-6px] shadow-blue-500/70 px-4 py-2 rounded-md text-sm hover:brightness-110 transition-colors"
          >
            Create Payout
          </Link>
        )}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <SummaryCard label="Waiting for approval" tone="bg-yellow-400" {...summary("Submitted")} />
        <SummaryCard label="Approved" tone="bg-green-500" {...summary("Approved")} />
        <SummaryCard label="Drafts" tone="bg-slate-500" {...summary("Draft")} />
        <SummaryCard label="Rejected" tone="bg-red-500" {...summary("Rejected")} />
      </div>

      {/* Filters */}
      <div className="flex gap-4 mb-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 border border-white/15 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Statuses</option>
          <option value="Draft">Draft</option>
          <option value="Submitted">Submitted</option>
          <option value="Approved">Approved</option>
          <option value="Rejected">Rejected</option>
        </select>

        <select
          value={vendorFilter}
          onChange={(e) => setVendorFilter(e.target.value)}
          className="px-3 py-2 border border-white/15 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">All Vendors</option>
          {vendors.map((v) => (
            <option key={v._id} value={v._id}>
              {v.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-400">Loading payouts...</div>
      ) : error ? (
        <div className="bg-red-500/10 border border-red-500/30 text-red-300 px-4 py-3 rounded text-sm">
          {error}
        </div>
      ) : (
        <div className="bg-white/[0.04] rounded-lg shadow-sm border border-white/10 overflow-hidden">
          <table className="min-w-full divide-y divide-white/10">
            <thead className="bg-white/[0.03]">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Vendor</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Mode</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Created By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {payouts.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-slate-400">
                    No payouts found.
                  </td>
                </tr>
              ) : (
                payouts.map((payout) => (
                  <tr key={payout._id} className="hover:bg-white/[0.03]">
                    <td className="px-6 py-4 text-sm">
                      <Link
                        href={`/dashboard/payouts/${payout._id}`}
                        className="text-blue-400 hover:text-blue-300 font-medium"
                      >
                        {payout.vendor_id?.name || "Unknown"}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-50">
                      {formatINR(payout.amount)}
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{payout.mode}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${STATUS_COLORS[payout.status]}`}>
                        {payout.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-300">{payout.created_by?.name || "—"}</td>
                    <td className="px-6 py-4 text-sm text-slate-400">
                      {new Date(payout.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
