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
  const [paperMode, setPaperMode] = useState<"thermal" | "a4">("thermal");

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

  const isThermal = paperMode === "thermal";

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      <style jsx global>{`
        @media print {
          @page {
            margin: ${isThermal ? "2mm" : "10mm"};
          }
          body {
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `}</style>

      {/* Action Toolbar (Hidden when printing) */}
      <div className="max-w-xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-2 print:hidden">
        <button
          onClick={() => router.back()}
          className="inline-flex items-center gap-1.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 text-sm font-semibold px-3.5 py-2 rounded-xl cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>

        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl border border-slate-300 bg-white p-0.5 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setPaperMode("thermal")}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${
                isThermal ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              Thermal (B&W)
            </button>
            <button
              type="button"
              onClick={() => setPaperMode("a4")}
              className={`px-2.5 py-1.5 rounded-lg cursor-pointer ${
                !isThermal ? "bg-slate-900 text-white" : "text-slate-600"
              }`}
            >
              A4 / Full
            </button>
          </div>

          <a
            href={waUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp
          </a>
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print
          </button>
        </div>
      </div>

      {/* Printable Bill Sheet */}
      <div
        className={`mx-auto bg-white border-2 border-black overflow-hidden shadow-md print:shadow-none print:border-black ${
          isThermal ? "max-w-[300px] text-xs" : "max-w-xl rounded-xl text-sm print:rounded-none"
        }`}
      >
        {/* Header (Pure B&W for crisp thermal print) */}
        <div
          className={`px-3 py-3 text-center border-b-2 border-dashed border-black ${
            isThermal
              ? "bg-white text-black"
              : "bg-slate-950 text-white print:bg-white print:text-black"
          }`}
        >
          <div className="flex items-center justify-center gap-1.5">
            <Scissors className={isThermal ? "w-4 h-4 text-black" : "w-5 h-5 text-amber-400 print:text-black"} />
            <h1 className={`${isThermal ? "text-base" : "text-2xl"} font-extrabold tracking-wide uppercase`}>
              New President Tailors
            </h1>
          </div>
          <p className="text-[10px] font-bold tracking-wider uppercase mt-0.5">
            Specialist in : Gents Garments
          </p>
          <p className="text-[10px] mt-0.5 leading-tight">
            Shop No. 8-4-544/59/8/A, Sultan Nagar, Erragadda, Hyd-18
          </p>
          <p className="text-[11px] font-bold mt-0.5">
            Prop: Nadeemuddin • Ph: 9989443514
          </p>
        </div>

        {/* Body */}
        <div className={`${isThermal ? "p-3 space-y-2.5" : "p-5 space-y-4"} text-black`}>
          {/* Bill No & Dates */}
          <div className="flex items-start justify-between gap-2 border-b border-dashed border-black pb-2">
            <div>
              <span className="text-[10px] font-bold uppercase">Bill No: </span>
              <span className={`${isThermal ? "text-base" : "text-xl"} font-extrabold font-mono`}>
                #{order.billNumber ?? "—"}
              </span>
            </div>
            <div className="text-right text-[11px] space-y-0.5">
              <p>
                <span className="font-semibold">Date:</span>{" "}
                <span className="font-bold">
                  {new Date(order.createdAt).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                    year: "2-digit",
                  })}
                </span>
              </p>
              <p>
                <span className="font-semibold">D.Date:</span>{" "}
                <span className="font-bold">
                  {order.deliveryDate
                    ? new Date(order.deliveryDate).toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "2-digit",
                      })
                    : "—"}
                </span>
              </p>
            </div>
          </div>

          {/* Customer */}
          <div className="border-b border-dashed border-black pb-2 space-y-0.5">
            <p className="font-bold">
              Name: {order.member.name}
              {order.member.family.serialNumber ? ` (S.No #${order.member.family.serialNumber})` : ""}
            </p>
            <p className="font-mono font-semibold">Ph: {phone}</p>
          </div>

          {/* Particulars */}
          <table className="w-full border-collapse border border-black">
            <thead>
              <tr className="border-b border-black">
                <th className="px-2 py-1.5 text-left font-bold">PARTICULARS</th>
                <th className="px-2 py-1.5 text-right font-bold w-20 border-l border-black">
                  AMT
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="px-2 py-2.5 font-semibold align-top">
                  {order.garmentSummary}
                </td>
                <td className="px-2 py-2.5 text-right font-bold align-top border-l border-black">
                  {order.totalAmount !== null ? `₹${total}` : "—"}
                </td>
              </tr>
            </tbody>
          </table>

          {/* Totals */}
          <div className="border border-black divide-y divide-black font-bold">
            <div className="flex justify-between px-2.5 py-1">
              <span>TOTAL</span>
              <span>{order.totalAmount !== null ? `₹${total}` : "—"}</span>
            </div>
            <div className="flex justify-between px-2.5 py-1">
              <span>ADVANCE</span>
              <span>₹{advance}</span>
            </div>
            <div className="flex justify-between px-2.5 py-1.5 text-sm">
              <span>BALANCE</span>
              <span>₹{balance}</span>
            </div>
          </div>

          {/* Footer Terms */}
          <div className="pt-2 border-t border-dashed border-black text-[10px] space-y-1">
            <p className="font-bold">50% Advance pay before stitching.</p>
            <p>If delivery is not taken within 30 days we are not responsible.</p>
            <p className="font-bold uppercase">Sunday Holiday • Thank You!</p>
            <div className="pt-4 text-right font-bold">
              For PRESIDENT TAILORS (Sign)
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
