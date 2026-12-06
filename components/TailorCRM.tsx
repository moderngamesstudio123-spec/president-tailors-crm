"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  UserPlus,
  Phone,
  Users,
  Scissors,
  Clock,
  ChevronRight,
  X,
  Ruler,
  PackageCheck,
  LogOut,
  Hash,
  Receipt,
  Printer,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import { ORDER_STATUSES } from "@/lib/garments";
import { buildWhatsAppBillUrl } from "@/lib/whatsapp";

interface MemberSummary {
  id: string;
  name: string;
  relation: string;
  orders: { id: string; billNumber: string | null; status: string }[];
  _count: {
    measurements: number;
    orders: number;
    notes: number;
  };
}

interface FamilySummary {
  id: string;
  serialNumber: string | null;
  phone: string;
  headName: string;
  address: string | null;
  updatedAt: string;
  members: MemberSummary[];
}

interface ActiveOrder {
  id: string;
  billNumber: string | null;
  garmentSummary: string;
  status: string;
  totalAmount: number | null;
  advancePaid: number | null;
  deliveryDate: string | null;
  createdAt: string;
  member: {
    id: string;
    name: string;
    family: {
      id: string;
      phone: string;
      headName: string;
      serialNumber: string | null;
    };
  };
}

const STATUS_BORDER: Record<string, string> = {
  PENDING: "border-l-amber-500",
  CUTTING: "border-l-sky-500",
  STITCHING: "border-l-indigo-500",
  READY: "border-l-emerald-500",
  DELIVERED: "border-l-slate-400",
};

function getDeliveryBadge(dateStr: string | null): { text: string; cls: string } | null {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((target - today) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return { text: "Overdue", cls: "bg-rose-600 text-white" };
  if (diffDays === 0) return { text: "Today!", cls: "bg-amber-500 text-slate-950 animate-pulse" };
  if (diffDays === 1) return { text: "Tomorrow", cls: "bg-amber-100 text-amber-900 border border-amber-300" };
  return null;
}

export default function TailorCRM() {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [families, setFamilies] = useState<FamilySummary[]>([]);
  const [orders, setOrders] = useState<ActiveOrder[]>([]);
  const [loading, setLoading] = useState(true);

  const [showNewModal, setShowNewModal] = useState(false);
  const [newSerial, setNewSerial] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newName, setNewName] = useState("");
  const [newAddress, setNewAddress] = useState("");
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState("");
  const [existingFamilyId, setExistingFamilyId] = useState<string | null>(null);

  const fetchFamilies = useCallback(
    async (q: string) => {
      try {
        const res = await fetch(`/api/families?q=${encodeURIComponent(q)}`);
        if (res.status === 401) {
          router.push("/login");
          return;
        }
        if (res.ok) {
          const data = await res.json();
          setFamilies(data.families ?? []);
        }
      } finally {
        setLoading(false);
      }
    },
    [router]
  );

  const fetchOrders = useCallback(async () => {
    const res = await fetch("/api/orders");
    if (res.ok) {
      const data = await res.json();
      setOrders(data.orders ?? []);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchFamilies(query);
    }, 150);
    return () => clearTimeout(timer);
  }, [query, fetchFamilies]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleCreateFamily(e: React.FormEvent) {
    e.preventDefault();
    setCreateError("");
    setExistingFamilyId(null);
    setCreating(true);
    try {
      const res = await fetch("/api/families", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serialNumber: newSerial,
          phone: newPhone,
          headName: newName,
          address: newAddress,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error ?? "Error creating customer");
        if (data.existingFamilyId) {
          setExistingFamilyId(data.existingFamilyId);
        }
        return;
      }
      setShowNewModal(false);
      router.push(`/customers/${data.family.id}`);
    } catch {
      setCreateError("Network error, please try again.");
    } finally {
      setCreating(false);
    }
  }

  async function handleOrderStatusChange(orderId: string, status: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      fetchOrders();
    }
  }

  const readyCount = orders.filter((o) => o.status === "READY").length;

  return (
    <div className="min-h-screen bg-slate-100/80">
      {/* Bespoke Dark Navy Top Bar */}
      <header className="sticky top-0 z-20 bg-slate-950 text-white border-b border-slate-800 shadow-md">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-md">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                  New President Tailors
                </h1>
                <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
                  <Sparkles className="w-2.5 h-2.5" />
                  Gents Specialist
                </span>
              </div>
              <p className="text-[11px] text-slate-400">
                Prop: Nadeemuddin • Ph: 9989443514 • Hyderabad
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setNewSerial("");
                setNewPhone(query.match(/^\d{6,}$/) ? query : "");
                setNewName(query && !query.match(/^\d+$/) ? query : "");
                setNewAddress("");
                setCreateError("");
                setExistingFamilyId(null);
                setShowNewModal(true);
              }}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer"
            >
              <UserPlus className="w-4 h-4" />
              <span>New Customer</span>
            </button>

            <button
              onClick={handleLogout}
              title="Logout"
              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-700 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Logout</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 pb-24 sm:pb-6 space-y-6">
        {/* Quick Stats + Hero Search */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200/90 p-4 sm:p-5 shadow-sm flex flex-col justify-center">
            <div className="flex items-center justify-between gap-2 mb-2">
              <label
                htmlFor="customer-search"
                className="text-xs font-bold uppercase tracking-wider text-slate-500"
              >
                Instant Customer & Bill Search
              </label>
              <div className="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
                <span className="bg-slate-100 px-2 py-0.5 rounded">Name</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded">Phone</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded">Serial #</span>
                <span className="bg-slate-100 px-2 py-0.5 rounded">Bill #</span>
              </div>
            </div>
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                id="customer-search"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type Name, Phone, Serial No. (101) ya Bill No. (2399)..."
                autoFocus
                className="w-full pl-12 pr-10 py-3.5 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 focus:bg-white transition"
              />
              {query && (
                <button
                  onClick={() => setQuery("")}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
                  aria-label="Clear search"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Mini KPI Cards */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Customers
              </span>
              <p className="text-2xl font-extrabold text-slate-900 tabular-nums mt-1">
                {families.length}
              </p>
              <span className="text-[11px] text-indigo-600 font-semibold">Families</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Pending
              </span>
              <p className="text-2xl font-extrabold text-amber-600 tabular-nums mt-1">
                {orders.length}
              </p>
              <span className="text-[11px] text-slate-500 font-semibold">Active Bills</span>
            </div>
            <div className="bg-white rounded-2xl border border-slate-200/90 p-3.5 shadow-sm flex flex-col justify-between">
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Ready
              </span>
              <p className="text-2xl font-extrabold text-emerald-600 tabular-nums mt-1">
                {readyCount}
              </p>
              <span className="text-[11px] text-emerald-700 font-semibold">For Delivery</span>
            </div>
          </div>
        </section>

        {/* Main 2-column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Customers & Family List */}
          <section className="lg:col-span-2 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                {query ? `Search Results (${families.length})` : `Recent Customers (${families.length})`}
              </h2>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-500 text-sm shadow-xs">
                Loading customers...
              </div>
            ) : families.length === 0 ? (
              <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center space-y-3 shadow-xs">
                <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto">
                  <Ruler className="w-6 h-6 text-slate-400" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">
                    {query ? `"${query}" se koi customer nahi mila` : "Abhi koi customer saved nahi hai"}
                  </p>
                  <p className="text-sm text-slate-500 mt-1">
                    Naya customer aur unke ghar ke members add karne ke liye button dabayein.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setNewPhone(query.match(/^\d{6,}$/) ? query : "");
                    setNewName(query && !query.match(/^\d+$/) ? query : "");
                    setShowNewModal(true);
                  }}
                  className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold px-5 py-2.5 rounded-xl cursor-pointer"
                >
                  <UserPlus className="w-4 h-4 text-amber-400" />
                  Add New Customer
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {families.map((fam) => {
                  const recentBills = fam.members
                    .flatMap((m) => m.orders)
                    .filter((o) => o.billNumber)
                    .slice(0, 3);

                  const initials = fam.headName
                    .split(" ")
                    .map((p) => p[0])
                    .join("")
                    .slice(0, 2)
                    .toUpperCase();

                  return (
                    <Link
                      key={fam.id}
                      href={`/customers/${fam.id}`}
                      className="block bg-white hover:border-amber-400 hover:shadow-md rounded-2xl border border-slate-200/90 p-4 shadow-xs transition group"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 font-extrabold text-sm flex items-center justify-center shrink-0">
                            {initials || "PT"}
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              {fam.serialNumber && (
                                <span className="inline-flex items-center gap-0.5 text-xs font-mono font-bold bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">
                                  <Hash className="w-3 h-3" />
                                  {fam.serialNumber}
                                </span>
                              )}
                              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-700">
                                {fam.headName}
                              </h3>
                              <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">
                                <Phone className="w-3 h-3 text-indigo-600" />
                                {fam.phone}
                              </span>
                            </div>
                            {fam.address && (
                              <p className="text-xs text-slate-500">{fam.address}</p>
                            )}
                          </div>
                        </div>
                        <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-amber-600 shrink-0 mt-2" />
                      </div>

                      {/* Family Members & Recent Bills */}
                      <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {fam.members.map((m) => (
                            <span
                              key={m.id}
                              className="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg font-medium"
                            >
                              <span>{m.name}</span>
                              <span className="text-slate-400">({m.relation})</span>
                              {m._count.measurements > 0 && (
                                <span className="bg-indigo-600 text-white px-1.5 py-0.2 rounded text-[10px] font-bold">
                                  {m._count.measurements}
                                </span>
                              )}
                            </span>
                          ))}
                        </div>

                        {recentBills.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            {recentBills.map((b) => (
                              <span
                                key={b.id}
                                className="inline-flex items-center gap-1 text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded"
                              >
                                <Receipt className="w-3 h-3" />
                                #{b.billNumber}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>

          {/* Right: Active / Pending Orders */}
          <section id="pending-bills-section" className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-slate-600 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              Pending Bills ({orders.length})
            </h2>

            {orders.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500 space-y-2 shadow-xs">
                <PackageCheck className="w-8 h-8 text-emerald-500 mx-auto" />
                <p className="font-medium">Koi pending bill nahi hai.</p>
              </div>
            ) : (
              <div className="space-y-3">
                {orders.map((order) => {
                  const statusMeta =
                    ORDER_STATUSES.find((s) => s.value === order.status) ?? ORDER_STATUSES[0];
                  const balance =
                    order.totalAmount !== null
                      ? order.totalAmount - (order.advancePaid ?? 0)
                      : null;
                  const borderAccent = STATUS_BORDER[order.status] ?? "border-l-amber-500";

                  return (
                    <div
                      key={order.id}
                      className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${borderAccent} p-4 shadow-xs space-y-2.5`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/customers/${order.member.family.id}?member=${order.member.id}`}
                          className="hover:underline"
                        >
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {order.billNumber && (
                              <span className="text-[11px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded">
                                #{order.billNumber}
                              </span>
                            )}
                            <p className="font-bold text-sm text-slate-900">
                              {order.member.name}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500 font-mono mt-0.5">
                            {order.member.family.phone}
                          </p>
                        </Link>
                        <select
                          value={order.status}
                          onChange={(e) => handleOrderStatusChange(order.id, e.target.value)}
                          className={`text-xs font-semibold px-2.5 py-1 rounded-lg border cursor-pointer ${statusMeta.color}`}
                        >
                          {ORDER_STATUSES.map((s) => (
                            <option key={s.value} value={s.value}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <p className="text-sm text-slate-800 font-semibold">
                        {order.garmentSummary}
                      </p>

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span>
                            {order.deliveryDate
                              ? `D.Date: ${new Date(order.deliveryDate).toLocaleDateString("en-IN", {
                                  day: "numeric",
                                  month: "short",
                                })}`
                              : "No delivery date"}
                          </span>
                          {(() => {
                            const badge = getDeliveryBadge(order.deliveryDate);
                            return badge ? (
                              <span className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded ${badge.cls}`}>
                                {badge.text}
                              </span>
                            ) : null;
                          })()}
                        </div>
                        {order.totalAmount !== null && (
                          <span className="font-semibold text-slate-700 tabular-nums">
                            ₹{order.totalAmount}
                            {balance !== null && balance > 0 && (
                              <span className="text-rose-600"> • Bal ₹{balance}</span>
                            )}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 pt-1">
                        <a
                          href={buildWhatsAppBillUrl({
                            billNumber: order.billNumber,
                            customerName: order.member.name,
                            serialNumber: order.member.family.serialNumber,
                            phone: order.member.family.phone,
                            garmentSummary: order.garmentSummary,
                            status: order.status,
                            totalAmount: order.totalAmount,
                            advancePaid: order.advancePaid,
                            createdAt: order.createdAt,
                            deliveryDate: order.deliveryDate,
                          })}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold py-1.5 rounded-lg transition"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                          WhatsApp
                        </a>
                        <Link
                          href={`/orders/${order.id}/print`}
                          className="flex-1 inline-flex items-center justify-center gap-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold py-1.5 rounded-lg transition"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          Print Bill
                        </Link>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* Mobile Thumb-Friendly Bottom Bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-3 py-2 flex items-center justify-around gap-2 text-xs font-bold">
        <button
          type="button"
          onClick={() => {
            window.scrollTo({ top: 0, behavior: "smooth" });
            document.getElementById("customer-search")?.focus();
          }}
          className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          <Search className="w-4 h-4 text-amber-400" />
          <span>Search</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setNewSerial("");
            setNewPhone(query.match(/^\d{6,}$/) ? query : "");
            setNewName(query && !query.match(/^\d+$/) ? query : "");
            setNewAddress("");
            setCreateError("");
            setExistingFamilyId(null);
            setShowNewModal(true);
          }}
          className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl bg-amber-500 text-slate-950 shadow-sm cursor-pointer"
        >
          <UserPlus className="w-4 h-4" />
          <span>New Customer</span>
        </button>
        <button
          type="button"
          onClick={() => {
            document.getElementById("pending-bills-section")?.scrollIntoView({ behavior: "smooth" });
          }}
          className="flex-1 flex flex-col items-center gap-0.5 py-1.5 rounded-xl text-slate-300 hover:bg-slate-800 cursor-pointer"
        >
          <Clock className="w-4 h-4 text-amber-400" />
          <span>Pending ({orders.length})</span>
        </button>
      </nav>

      {/* New Customer Modal */}
      {showNewModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-slate-900">Add New Customer</h3>
              <button
                onClick={() => setShowNewModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateFamily} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Serial No.
                  </label>
                  <input
                    type="text"
                    value={newSerial}
                    onChange={(e) => setNewSerial(e.target.value)}
                    placeholder="Auto"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    required
                    value={newPhone}
                    onChange={(e) => setNewPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Customer / Family Head Name *
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Rajesh Sharma"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Address / Area (Optional)
                </label>
                <input
                  type="text"
                  value={newAddress}
                  onChange={(e) => setNewAddress(e.target.value)}
                  placeholder="e.g. Sultan Nagar, Erragadda"
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              {createError && (
                <div className="bg-red-50 border border-red-200 text-red-700 text-sm p-3 rounded-xl space-y-2">
                  <p>{createError}</p>
                  {existingFamilyId && (
                    <Link
                      href={`/customers/${existingFamilyId}`}
                      className="inline-block font-semibold underline text-indigo-700"
                    >
                      Open Existing Family Profile →
                    </Link>
                  )}
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2 text-sm font-bold bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl disabled:opacity-50 cursor-pointer"
                >
                  {creating ? "Saving..." : "Save & Open Profile"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
