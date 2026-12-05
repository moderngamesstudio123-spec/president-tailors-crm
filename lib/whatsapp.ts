export interface BillShareData {
  billNumber: string | null;
  customerName: string;
  serialNumber?: string | null;
  phone: string;
  garmentSummary: string;
  status: string;
  totalAmount: number | null;
  advancePaid: number | null;
  createdAt: string;
  deliveryDate: string | null;
}

export function buildWhatsAppBillUrl(bill: BillShareData): string {
  const digits = bill.phone.replace(/\D/g, "");
  const waPhone = digits.length === 10 ? `91${digits}` : digits;

  const orderDate = new Date(bill.createdAt).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
  const delDate = bill.deliveryDate
    ? new Date(bill.deliveryDate).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "To be confirmed";

  const total = bill.totalAmount ?? 0;
  const adv = bill.advancePaid ?? 0;
  const bal = Math.max(0, total - adv);

  const lines = [
    "*New President Tailors*",
    "Specialist in Gents Garments",
    "Sultan Nagar, Erragadda, Hyderabad - 18",
    "Ph: 9989443514",
    "",
    bill.billNumber ? `*Bill No:* #${bill.billNumber}` : "*Bill Receipt*",
    `*Customer:* ${bill.customerName}${bill.serialNumber ? ` (Serial #${bill.serialNumber})` : ""}`,
    `*Date:* ${orderDate}`,
    `*Delivery Date:* ${delDate}`,
    `*Particulars:* ${bill.garmentSummary}`,
    "",
    bill.totalAmount !== null ? `*Total:* ₹${total}` : null,
    bill.totalAmount !== null ? `*Advance:* ₹${adv}` : null,
    bill.totalAmount !== null ? `*Balance:* ₹${bal}` : null,
    `*Status:* ${bill.status}`,
    "",
    "Note: If delivery is not taken within 30 days we are not responsible. Sunday Holiday.",
    "Thank you!",
  ].filter((l) => l !== null);

  return `https://wa.me/${waPhone}?text=${encodeURIComponent(lines.join("\n"))}`;
}
