"use client";

import { useState, useEffect, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import { Printer, MessageCircle, ArrowLeft, Scissors } from "lucide-react";
import { buildWhatsAppBillUrl } from "@/lib/whatsapp";

interface BillOrder {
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
    phone: string | null;
    family: {
      id: string;
      serialNumber: string | null;
      phone: string;
      headName: string;
    };
  };
}

function PrintBillContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [order, setOrder] = useState<BillOrder | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch(`/api/orders/${params.id}`);
        if (res.ok) {
          const data = await res.json();
          setOrder(data.order);
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [params.id]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-500">
        Loading bill...
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-3">
        <p className="font-semibold text-slate-700">Bill not found.</p>
        <button
          onClick={() => router.back()}
          className="text-indigo-600 underline font-semibold cursor-pointer"
        >
          ← Go Back
        </button>
      </div>
    );
  }

  const total = order.totalAmount ?? 0;
  const advance = order.advancePaid ?? 0;
  const balance = Math.max(0, total - advance);
  const phone = order.member.phone || order.member.family.phone;

  const waUrl = buildWhatsAppBillUrl({
    billNumber: order.billNumber,
    customerName: order.member.name,
    serialNumber: order.member.family.serialNumber,
    phone,
    garmentSummary: order.garmentSummary,
    status: order.status,
    totalAmount: order.totalAmount,
    advancePaid: order.advancePaid,
    createdAt: order.createdAt,
    deliveryDate: order.deliveryDate,
  });

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      {/* Action Toolbar (Hidden when printing) */}
      <div className="max-w-xl mx-auto mb-4 flex items-center justify-between gap-2 print:hidden">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2">
          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Bill
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Bill
          </button>
        </div>
      </div>

      {/* Printable Bill Sheet */}
      <div className="max-w-xl mx-auto bg-white border-2 border-slate-800 rounded-xl overflow-hidden shadow-md print:shadow-none print:rounded-none print:border-slate-900">
        {/* Bill Header */}
        <div className="bg-indigo-900 text-white px-5 py-4 text-center print:bg-white print:text-slate-900 print:border-b-2 print:border-slate-900">
          <div className="flex items-center justify-center gap-2">
            <Scissors className="w-5 h-5 text-amber-300 print:text-slate-900" />
            <h1 className="text-2xl font-extrabold tracking-wide uppercase">
              New President Tailors
            </h1>
          </div>
          <p className="text-xs font-bold tracking-widest uppercase text-amber-300 print:text-slate-700 mt-0.5">
            Specialist in : Gents Garments
          </p>
          <p className="text-[11px] text-indigo-100 print:text-slate-600 mt-1">
            Shop No. 8-4-544/59/8/A, Sultan Nagar, Erragadda, Hyderabad - 18
          </p>
          <p className="text-xs font-semibold text-white print:text-slate-800 mt-0.5">
            Prop: Nadeemuddin • Ph: 9989443514
          </p>
        </div>

        {/* Bill Meta */}
        <div className="p-5 space-y-4 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <div>
              <span className="text-xs font-bold text-slate-500 uppercase">Bill No: </span>
              <span className="text-xl font-extrabold font-mono text-rose-600 print:text-slate-900">
                {order.billNumber ?? "—"}
              </span>
            </div>
            <div className="text-right text-xs space-y-0.5">
              <p>
                <span className="font-semibold text-slate-500">Date:</span>{" "}
                <span className="font-bold text-slate-900">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
              </p>
              <p>
                <span className="font-semibold text-slate-500">D.Date:</span>{" "}
                <span className="font-bold text-slate-900">
                  {order.deliveryDate
                    ? new Date(order.deliveryDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    : "—"}
                </span>
              </p>
            </div>
          </div>

          {/* Customer Details */}
          <div className="grid grid-cols-2 gap-2 text-sm border-b border-slate-200 pb-3">
            <div>
              <span className="text-xs font-semibold text-slate-500">Name: </span>
              <span className="font-bold text-slate-900">{order.member.name}</span>
              {order.member.family.serialNumber && (
                <span className="ml-1.5 text-xs font-mono text-slate-500">
                  (S.No #{order.member.family.serialNumber})
                </span>
              )}
            </div>
            <div className="text-right">
              <span className="text-xs font-semibold text-slate-500">Ph: </span>
              <span className="font-mono font-bold text-slate-900">{phone}</span>
            </div>
          </div>

          {/* Particulars Table */}
          <table className="w-full border-collapse border border-slate-300 text-sm">
            <thead>
              <tr className="bg-slate-100">
                <th className="border border-slate-300 px-3 py-2 text-left font-bold text-slate-700">
                  PARTICULARS
                </th>
                <th className="border border-slate-300 px-3 py-2 text-right font-bold text-slate-700 w-28">
                  AMOUNT
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-slate-300 px-3 py-4 font-semibold text-slate-900 align-top min-h-[80px]">
                  {order.garmentSummary}
                </td>
                <td className="border border-slate-300 px-3 py-4 text-right font-bold text-slate-900 align-top">
                  {order.totalAmount !== null ? `₹${total}` : "—"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Totals */}
          <div className="flex justify-end">
            <div className="w-56 border border-slate-300 rounded-lg overflow-hidden text-sm">
              <div className="flex justify-between px-3 py-1.5 bg-sky-50 border-b border-slate-300">
                <span className="font-bold text-slate-700">TOTAL</span>
                <span className="font-extrabold text-slate-900">
                  {order.totalAmount !== null ? `₹${total}` : "—"}
                </span>
              </div>
              <div className="flex justify-between px-3 py-1.5 bg-emerald-50 border-b border-slate-300">
                <span className="font-bold text-slate-700">ADVANCE</span>
                <span className="font-bold text-emerald-800">₹{advance}</span>
              </div>
              <div className="flex justify-between px-3 py-1.5 bg-rose-50">
                <span className="font-bold text-rose-800">BALANCE</span>
                <span className="font-extrabold text-rose-800">₹{balance}</span>
              </div>
            </div>
          </div>

          {/* Footer Terms & Signature */}
          <div className="pt-4 border-t border-slate-200 flex items-end justify-between gap-4 text-[11px] text-slate-600">
            <div className="space-y-0.5">
              <p className="font-semibold text-slate-800">50% Advance pay before stitching.</p>
              <p>Note: If delivery is not taken within 30 days we are not responsible.</p>
              <p className="font-bold text-rose-700">Sunday Holiday</p>
            </div>
            <div className="text-right shrink-0">
              <p className="font-bold text-slate-800 mb-5">For PRESIDENT TAILORS</p>
              <p className="border-t border-slate-400 pt-1 px-4 text-slate-600">Signature</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PrintBillPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center text-slate-500">
          Loading bill...
        </div>
      }
    >
      <PrintBillContent />
    </Suspense>
  );
}
