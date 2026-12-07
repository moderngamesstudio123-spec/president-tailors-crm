"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  Phone,
  UserPlus,
  Ruler,
  History,
  Plus,
  Check,
  X,
  ShoppingBag,
  Edit3,
  Hash,
  Receipt,
  Printer,
  MessageCircle,
} from "lucide-react";
import {
  GARMENT_CONFIGS,
  ORDER_STATUSES,
  RELATION_OPTIONS,
  getGarmentConfig,
} from "@/lib/garments";
import { buildWhatsAppBillUrl } from "@/lib/whatsapp";
import NotesPanel, { NoteItem } from "@/components/NotesPanel";

interface MeasurementItem {
  id: string;
  garmentType: string;
  label: string | null;
  data: string;
  unit: string;
  recordedAt: string;
}

interface OrderItem {
  id: string;
  billNumber: string | null;
  garmentSummary: string;
  status: string;
  totalAmount: number | null;
  advancePaid: number | null;
  deliveryDate: string | null;
  notes: string | null;
  createdAt: string;
}

interface MemberData {
  id: string;
  name: string;
  relation: string;
  phone: string | null;
  measurements: MeasurementItem[];
  notes: NoteItem[];
  orders: OrderItem[];
}

interface FamilyData {
  id: string;
  serialNumber: string | null;
  phone: string;
  headName: string;
  address: string | null;
  members: MemberData[];
}

const GARMENT_ICONS: Record<string, string> = {
  SHIRT: "👔",
  PANT: "👖",
  N_SHIRT: "👕",
  PAIJAMA: "🩳",
  PATHANI: "🕌",
  SAFARI: "🧥",
  SUIT: "🤵",
  SHERWANI: "👑",
  CUSTOM: "✂️",
};

export default function FamilyProfile() {
  const params = useParams<{ id: string }>();
  const familyId = params.id;
  const searchParams = useSearchParams();
  const initialMemberParam = searchParams.get("member");

  const [family, setFamily] = useState<FamilyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedMemberId, setSelectedMemberId] = useState<string>("");
  const [selectedGarment, setSelectedGarment] = useState<string>("SHIRT");

  // Measurement form state
  const [editingMeasurement, setEditingMeasurement] = useState(false);
  const [measureLabel, setMeasureLabel] = useState("");
  const [measureUnit, setMeasureUnit] = useState<"inch" | "cm">("inch");
  const [measureFields, setMeasureFields] = useState<Record<string, string>>({});
  const [savingMeasure, setSavingMeasure] = useState(false);

  // Add member modal
  const [showMemberModal, setShowMemberModal] = useState(false);
  const [memberName, setMemberName] = useState("");
  const [memberRelation, setMemberRelation] = useState("Son");
  const [memberPhone, setMemberPhone] = useState("");
  const [savingMember, setSavingMember] = useState(false);

  // Add order modal
  const [showOrderModal, setShowOrderModal] = useState(false);
  const [orderBillNumber, setOrderBillNumber] = useState("");
  const [orderSummary, setOrderSummary] = useState("");
  const [orderTotal, setOrderTotal] = useState("");
  const [orderAdvance, setOrderAdvance] = useState("");
  const [orderDelivery, setOrderDelivery] = useState("");
  const [savingOrder, setSavingOrder] = useState(false);
  const [orderError, setOrderError] = useState("");

  const loadFamily = useCallback(async () => {
    try {
      const res = await fetch(`/api/families/${familyId}`);
      if (res.ok) {
        const data = await res.json();
        setFamily(data.family);
        if (data.family?.members?.length > 0) {
          setSelectedMemberId((prev) => {
            if (prev && data.family.members.some((m: MemberData) => m.id === prev)) {
              return prev;
            }
            if (
              initialMemberParam &&
              data.family.members.some((m: MemberData) => m.id === initialMemberParam)
            ) {
              return initialMemberParam;
            }
            return data.family.members[0].id;
          });
        }
      }
    } finally {
      setLoading(false);
    }
  }, [familyId, initialMemberParam]);

  useEffect(() => {
    loadFamily();
  }, [loadFamily]);

  const activeMember = family?.members.find((m) => m.id === selectedMemberId) ?? null;

  const garmentMeasurements =
    activeMember?.measurements.filter((m) => m.garmentType === selectedGarment) ?? [];
  const latestMeasurement = garmentMeasurements[0] ?? null;
  const pastMeasurements = garmentMeasurements.slice(1);
  const garmentConfig = getGarmentConfig(selectedGarment);

  function parseMeasureData(raw: string): Record<string, string> {
    try {
      return JSON.parse(raw) ?? {};
    } catch {
      return {};
    }
  }

  function openMeasurementEditor() {
    const existing = latestMeasurement ? parseMeasureData(latestMeasurement.data) : {};
    setMeasureFields(existing);
    setMeasureLabel("");
    setMeasureUnit((latestMeasurement?.unit as "inch" | "cm") ?? "inch");
    setEditingMeasurement(true);
  }

  async function handleSaveMeasurement(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember) return;
    setSavingMeasure(true);
    try {
      const res = await fetch("/api/measurements", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: activeMember.id,
          garmentType: selectedGarment,
          label: measureLabel.trim() || null,
          unit: measureUnit,
          data: measureFields,
        }),
      });
      if (res.ok) {
        setEditingMeasurement(false);
        await loadFamily();
      }
    } finally {
      setSavingMeasure(false);
    }
  }

  async function handleAddMember(e: React.FormEvent) {
    e.preventDefault();
    if (!memberName.trim()) return;
    setSavingMember(true);
    try {
      const res = await fetch("/api/members", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          familyId,
          name: memberName.trim(),
          relation: memberRelation,
          phone: memberPhone.trim() || null,
        }),
      });
      if (res.ok) {
        const d = await res.json();
        setShowMemberModal(false);
        setMemberName("");
        setMemberPhone("");
        await loadFamily();
        setSelectedMemberId(d.member.id);
      }
    } finally {
      setSavingMember(false);
    }
  }

  async function handleAddOrder(e: React.FormEvent) {
    e.preventDefault();
    if (!activeMember || !orderSummary.trim()) return;
    setOrderError("");
    setSavingOrder(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          memberId: activeMember.id,
          billNumber: orderBillNumber.trim(),
          garmentSummary: orderSummary.trim(),
          totalAmount: orderTotal,
          advancePaid: orderAdvance,
          deliveryDate: orderDelivery || null,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setOrderError(data.error ?? "Failed to create order");
        return;
      }
      setShowOrderModal(false);
      setOrderBillNumber("");
      setOrderSummary("");
      setOrderTotal("");
      setOrderAdvance("");
      setOrderDelivery("");
      await loadFamily();
    } finally {
      setSavingOrder(false);
    }
  }

  async function handleOrderStatus(orderId: string, status: string) {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) loadFamily();
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading customer profile...
      </div>
    );
  }

  if (!family) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3 p-4">
        <p className="text-slate-700 font-semibold">Customer nahi mila.</p>
        <Link href="/" className="text-indigo-600 font-semibold underline">
          ← Search par wapas jayein
        </Link>
      </div>
    );
  }

  const latestData = latestMeasurement ? parseMeasureData(latestMeasurement.data) : null;

  return (
    <div className="min-h-screen bg-slate-50 pb-12">
      {/* Clean Light Professional Sticky Header */}
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-slate-200 shadow-2xs">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 shrink-0"
              aria-label="Back to search"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                {family.serialNumber && (
                  <span className="inline-flex items-center gap-0.5 text-xs font-mono font-bold bg-blue-50 text-blue-700 border border-blue-200 px-2 py-0.5 rounded-md">
                    <Hash className="w-3 h-3" />
                    {family.serialNumber}
                  </span>
                )}
                <h1 className="text-lg font-extrabold text-slate-900 truncate">
                  {family.headName}
                </h1>
                <a
                  href={`tel:${family.phone}`}
                  className="inline-flex items-center gap-1 text-xs font-mono font-semibold bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full"
                >
                  <Phone className="w-3 h-3 text-blue-600" />
                  {family.phone}
                </a>
              </div>
              {family.address && (
                <p className="text-xs text-slate-500 truncate mt-0.5">{family.address}</p>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowMemberModal(true)}
            className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl shrink-0 cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>

        {/* Family Members Tabs */}
        <div className="max-w-6xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto">
          {family.members.map((m) => {
            const active = m.id === selectedMemberId;
            return (
              <button
                key={m.id}
                onClick={() => {
                  setSelectedMemberId(m.id);
                  setEditingMeasurement(false);
                }}
                className={`px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white border-blue-600 shadow-xs"
                    : "bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200"
                }`}
              >
                {m.name}{" "}
                <span className={active ? "text-blue-100" : "text-slate-400"}>
                  ({m.relation})
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {activeMember && (
        <main className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left 2 Columns: Measurements */}
          <div className="lg:col-span-2 space-y-5">
            {/* Garment Selector */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-4">
              <div className="flex items-center justify-between flex-wrap gap-2">
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <Ruler className="w-4 h-4 text-indigo-600" />
                  {activeMember.name} — Measurements
                </h2>
                {!editingMeasurement && (
                  <button
                    onClick={openMeasurementEditor}
                    className="inline-flex items-center gap-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-xl cursor-pointer"
                  >
                    <Edit3 className="w-4 h-4" />
                    {latestMeasurement ? "Update / New Naap" : "Add Naap"}
                  </button>
                )}
              </div>

              {/* Garment Pills */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1">
                {GARMENT_CONFIGS.map((g) => {
                  const count = activeMember.measurements.filter(
                    (m) => m.garmentType === g.type
                  ).length;
                  const active = selectedGarment === g.type;
                  return (
                    <button
                      key={g.type}
                      onClick={() => {
                        setSelectedGarment(g.type);
                        setEditingMeasurement(false);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                        active
                          ? "bg-blue-600 text-white border-blue-600 shadow-2xs"
                          : "bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100"
                      }`}
                    >
                      {GARMENT_ICONS[g.type] ? `${GARMENT_ICONS[g.type]} ` : ""}
                      {g.shortLabel}
                      {count > 0 && (
                        <span
                          className={`ml-1.5 px-1.5 py-0.2 rounded text-[11px] ${
                            active ? "bg-slate-700 text-white" : "bg-slate-200 text-slate-700"
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Measurement Form OR Latest View */}
              {editingMeasurement ? (
                <form
                  onSubmit={handleSaveMeasurement}
                  className="bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 min-w-[200px]">
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Label / Occasion (Optional)
                      </label>
                      <input
                        type="text"
                        value={measureLabel}
                        onChange={(e) => setMeasureLabel(e.target.value)}
                        placeholder="e.g. Eid 2026 / Office Formal"
                        className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-600 mb-1">
                        Unit
                      </label>
                      <select
                        value={measureUnit}
                        onChange={(e) => setMeasureUnit(e.target.value as "inch" | "cm")}
                        className="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg"
                      >
                        <option value="inch">Inches</option>
                        <option value="cm">CM</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    {garmentConfig.fields.map((field) => (
                      <div key={field.key}>
                        <label className="block text-xs font-semibold text-slate-700 mb-1">
                          {field.label}
                        </label>
                        {field.type === "select" ? (
                          <select
                            value={measureFields[field.key] ?? ""}
                            onChange={(e) =>
                              setMeasureFields((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          >
                            <option value="">Select...</option>
                            {field.options?.map((opt) => (
                              <option key={opt} value={opt}>
                                {opt}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <input
                            type="text"
                            value={measureFields[field.key] ?? ""}
                            onChange={(e) =>
                              setMeasureFields((prev) => ({
                                ...prev,
                                [field.key]: e.target.value,
                              }))
                            }
                            placeholder={field.placeholder}
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setEditingMeasurement(false)}
                      className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={savingMeasure}
                      className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl disabled:opacity-50 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      {savingMeasure ? "Saving..." : "Save Measurement"}
                    </button>
                  </div>
                </form>
              ) : latestMeasurement && latestData ? (
                <div className="space-y-4">
                  <div className="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4">
                    <div className="flex items-center justify-between text-xs text-indigo-700 font-semibold mb-3">
                      <span>
                        Latest {garmentConfig.label} ({latestMeasurement.unit})
                        {latestMeasurement.label ? ` • ${latestMeasurement.label}` : ""}
                      </span>
                      <span>
                        {new Date(latestMeasurement.recordedAt).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                      {garmentConfig.fields.map((field) => {
                        const val = latestData[field.key];
                        if (!val) return null;
                        return (
                          <div
                            key={field.key}
                            className="bg-white rounded-xl border border-indigo-200/80 px-3.5 py-2.5 shadow-2xs"
                          >
                            <p className="text-[11px] text-slate-500 font-semibold uppercase tracking-wide">
                              {field.label}
                            </p>
                            <p className="text-xl font-extrabold text-slate-950 tabular-nums mt-0.5">{val}</p>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Past Measurement History */}
                  {pastMeasurements.length > 0 && (
                    <div className="space-y-2">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                        <History className="w-3.5 h-3.5" />
                        Purani History ({pastMeasurements.length})
                      </h3>
                      <div className="space-y-2">
                        {pastMeasurements.map((pm) => {
                          const pData = parseMeasureData(pm.data);
                          return (
                            <div
                              key={pm.id}
                              className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1.5"
                            >
                              <div className="flex justify-between font-semibold text-slate-600">
                                <span>{pm.label || garmentConfig.label}</span>
                                <span>
                                  {new Date(pm.recordedAt).toLocaleDateString("en-IN", {
                                    day: "numeric",
                                    month: "short",
                                    year: "numeric",
                                  })}
                                </span>
                              </div>
                              <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-700">
                                {garmentConfig.fields.map((f) =>
                                  pData[f.key] ? (
                                    <span key={f.key}>
                                      <span className="text-slate-400">{f.label.split(" ")[0]}:</span>{" "}
                                      <strong>{pData[f.key]}</strong>
                                    </span>
                                  ) : null
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3">
                  <p className="text-sm text-slate-600">
                    {activeMember.name} ke liye abhi <strong>{garmentConfig.label}</strong> ka naap save nahi hai.
                  </p>
                  <button
                    onClick={openMeasurementEditor}
                    className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add {garmentConfig.shortLabel} Naap
                  </button>
                </div>
              )}
            </div>

            {/* Member Orders History */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-indigo-600" />
                  {activeMember.name} — Orders History ({activeMember.orders.length})
                </h3>
                <button
                  onClick={() => setShowOrderModal(true)}
                  className="inline-flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  New Order
                </button>
              </div>

              {activeMember.orders.length === 0 ? (
                <p className="text-sm text-slate-400 text-center py-4">
                  Abhi koi order history nahi hai.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {activeMember.orders.map((order) => {
                    const st =
                      ORDER_STATUSES.find((s) => s.value === order.status) ?? ORDER_STATUSES[0];
                    const balance =
                      order.totalAmount !== null
                        ? order.totalAmount - (order.advancePaid ?? 0)
                        : null;
                    return (
                      <div
                        key={order.id}
                        className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            {order.billNumber && (
                              <span className="inline-flex items-center gap-1 text-xs font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded">
                                <Receipt className="w-3 h-3" />
                                Bill #{order.billNumber}
                              </span>
                            )}
                            <p className="text-sm font-bold text-slate-900">
                              {order.garmentSummary}
                            </p>
                          </div>
                          <p className="text-xs text-slate-500">
                            Date:{" "}
                            {new Date(order.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })}
                            {order.deliveryDate &&
                              ` • D.Date: ${new Date(order.deliveryDate).toLocaleDateString(
                                "en-IN",
                                { day: "numeric", month: "short" }
                              )}`}
                            {order.totalAmount !== null && ` • Total: ₹${order.totalAmount}`}
                            {order.advancePaid ? ` • Adv: ₹${order.advancePaid}` : ""}
                            {balance !== null && balance > 0 ? ` • Bal: ₹${balance}` : ""}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <a
                            href={buildWhatsAppBillUrl({
                              billNumber: order.billNumber,
                              customerName: activeMember.name,
                              serialNumber: family.serialNumber,
                              phone: activeMember.phone || family.phone,
                              garmentSummary: order.garmentSummary,
                              status: order.status,
                              totalAmount: order.totalAmount,
                              advancePaid: order.advancePaid,
                              createdAt: order.createdAt,
                              deliveryDate: order.deliveryDate,
                            })}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            WhatsApp
                          </a>
                          <Link
                            href={`/orders/${order.id}/print`}
                            className="inline-flex items-center gap-1 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg transition"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            Print
                          </Link>
                          <select
                            value={order.status}
                            onChange={(e) => handleOrderStatus(order.id, e.target.value)}
                            className={`text-xs font-semibold px-2.5 py-1.5 rounded-lg border cursor-pointer ${st.color}`}
                          >
                            {ORDER_STATUSES.map((s) => (
                              <option key={s.value} value={s.value}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Right Column: Voice & Text Notes */}
          <div className="space-y-5">
            <NotesPanel
              memberId={activeMember.id}
              notes={activeMember.notes}
              onRefresh={loadFamily}
            />
          </div>
        </main>
      )}

      {/* Add Family Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Add Family Member</h3>
              <button
                onClick={() => setShowMemberModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddMember} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Member Name *
                </label>
                <input
                  type="text"
                  required
                  value={memberName}
                  onChange={(e) => setMemberName(e.target.value)}
                  placeholder="e.g. Aryan / Papa"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Relation
                </label>
                <select
                  value={memberRelation}
                  onChange={(e) => setMemberRelation(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  {RELATION_OPTIONS.map((rel) => (
                    <option key={rel} value={rel}>
                      {rel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-1">
                  Personal Phone (Optional)
                </label>
                <input
                  type="tel"
                  value={memberPhone}
                  onChange={(e) => setMemberPhone(e.target.value)}
                  placeholder="Optional"
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowMemberModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingMember}
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl disabled:opacity-50 cursor-pointer"
                >
                  {savingMember ? "Adding..." : "Add Member"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* New Order Modal */}
      {showOrderModal && activeMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">
                New Order — {activeMember.name}
              </h3>
              <button
                onClick={() => setShowOrderModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddOrder} className="space-y-4">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-1">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bill No.
                  </label>
                  <input
                    type="text"
                    value={orderBillNumber}
                    onChange={(e) => setOrderBillNumber(e.target.value)}
                    placeholder="Auto (2400)"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Particulars / Garments *
                  </label>
                  <input
                    type="text"
                    required
                    value={orderSummary}
                    onChange={(e) => setOrderSummary(e.target.value)}
                    placeholder="e.g. 2 Shirts, 1 Pant"
                    className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Total (₹)
                  </label>
                  <input
                    type="number"
                    value={orderTotal}
                    onChange={(e) => setOrderTotal(e.target.value)}
                    placeholder="1500"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Advance (₹)
                  </label>
                  <input
                    type="number"
                    value={orderAdvance}
                    onChange={(e) => setOrderAdvance(e.target.value)}
                    placeholder="500"
                    className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Balance (₹)
                  </label>
                  <div className="w-full px-3 py-2.5 text-sm font-bold bg-slate-100 border border-slate-200 rounded-xl text-rose-700">
                    ₹{Math.max(0, (Number(orderTotal) || 0) - (Number(orderAdvance) || 0))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  D.Date (Delivery Date)
                </label>
                <input
                  type="date"
                  value={orderDelivery}
                  onChange={(e) => setOrderDelivery(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {orderError && (
                <p className="text-xs text-rose-600 font-semibold">{orderError}</p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowOrderModal(false)}
                  className="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingOrder}
                  className="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl disabled:opacity-50 cursor-pointer"
                >
                  {savingOrder ? "Saving..." : "Create Order"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
