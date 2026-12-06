<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/garments.php';

requireLogin();
$db = getDB();

$id = $_GET['id'] ?? '';
$stmt = $db->prepare("
    SELECT o.*, m.name AS member_name, m.phone AS member_phone, f.phone AS family_phone, f.serial_number
    FROM orders o
    JOIN members m ON m.id = o.member_id
    JOIN families f ON f.id = m.family_id
    WHERE o.id = ?
");
$stmt->execute([$id]);
$order = $stmt->fetch();

if (!$order) {
    die('Bill not found.');
}

$total = $order['total_amount'] !== null ? (float)$order['total_amount'] : null;
$advance = $order['advance_paid'] !== null ? (float)$order['advance_paid'] : 0;
$balance = $total !== null ? max(0, $total - $advance) : 0;
$phone = $order['member_phone'] ?: $order['family_phone'];

$waUrl = buildWhatsAppBillUrl([
    'bill_number' => $order['bill_number'],
    'customer_name' => $order['member_name'],
    'serial_number' => $order['serial_number'],
    'phone' => $phone,
    'garment_summary' => $order['garment_summary'],
    'status' => $order['status'],
    'total_amount' => $order['total_amount'],
    'advance_paid' => $order['advance_paid'],
    'created_at' => $order['created_at'],
    'delivery_date' => $order['delivery_date'],
]);

$mode = ($_GET['mode'] ?? 'thermal') === 'a4' ? 'a4' : 'thermal';
$isThermal = $mode === 'thermal';
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Bill #<?= htmlspecialchars($order['bill_number'] ?? '') ?> — <?= htmlspecialchars(SHOP_NAME) ?></title>
  <script src="https://cdn.tailwindcss.com"></script>
  <style>
    @media print {
      @page { margin: <?= $isThermal ? '2mm' : '10mm' ?>; }
      body { background: #fff !important; color: #000 !important; }
      .no-print { display: none !important; }
    }
  </style>
</head>
<body class="min-h-screen bg-slate-100 py-6 px-4">
  <div class="no-print max-w-xl mx-auto mb-4 flex flex-wrap items-center justify-between gap-2">
    <button onclick="history.back()" class="bg-white border border-slate-300 text-slate-700 text-sm font-semibold px-3.5 py-2 rounded-xl cursor-pointer">
      ← Back
    </button>

    <div class="flex items-center gap-2 flex-wrap">
      <div class="inline-flex rounded-xl border border-slate-300 bg-white p-0.5 text-xs font-semibold">
        <a href="?id=<?= urlencode($id) ?>&mode=thermal" class="px-2.5 py-1.5 rounded-lg <?= $isThermal ? 'bg-slate-900 text-white' : 'text-slate-600' ?>">Thermal (B&amp;W)</a>
        <a href="?id=<?= urlencode($id) ?>&mode=a4" class="px-2.5 py-1.5 rounded-lg <?= !$isThermal ? 'bg-slate-900 text-white' : 'text-slate-600' ?>">A4 / Full</a>
      </div>

      <a href="<?= htmlspecialchars($waUrl) ?>" target="_blank" rel="noopener" class="bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold px-3.5 py-2 rounded-xl">
        WhatsApp
      </a>
      <button onclick="window.print()" class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer">
        Print
      </button>
    </div>
  </div>

  <div class="mx-auto bg-white border-2 border-black overflow-hidden <?= $isThermal ? 'max-w-[300px] text-xs' : 'max-w-xl text-sm rounded-xl' ?>">
    <div class="px-3 py-3 text-center border-b-2 border-dashed border-black bg-white text-black">
      <h1 class="<?= $isThermal ? 'text-base' : 'text-2xl' ?> font-extrabold tracking-wide uppercase">
        ✂ <?= htmlspecialchars(SHOP_NAME) ?>
      </h1>
      <p class="text-[10px] font-bold tracking-wider uppercase mt-0.5"><?= htmlspecialchars(SHOP_TAGLINE) ?></p>
      <p class="text-[10px] mt-0.5 leading-tight"><?= htmlspecialchars(SHOP_ADDRESS) ?></p>
      <p class="text-[11px] font-bold mt-0.5">Prop: <?= htmlspecialchars(SHOP_OWNER) ?> • Ph: <?= htmlspecialchars(SHOP_PHONE) ?></p>
    </div>

    <div class="<?= $isThermal ? 'p-3 space-y-2.5' : 'p-5 space-y-4' ?> text-black">
      <div class="flex items-start justify-between gap-2 border-b border-dashed border-black pb-2">
        <div>
          <span class="text-[10px] font-bold uppercase">Bill No: </span>
          <span class="<?= $isThermal ? 'text-base' : 'text-xl' ?> font-extrabold font-mono">#<?= htmlspecialchars($order['bill_number'] ?? '—') ?></span>
        </div>
        <div class="text-right text-[11px] space-y-0.5">
          <p><span class="font-semibold">Date:</span> <span class="font-bold"><?= date('d M y', strtotime($order['created_at'])) ?></span></p>
          <p><span class="font-semibold">D.Date:</span> <span class="font-bold"><?= !empty($order['delivery_date']) ? date('d M y', strtotime($order['delivery_date'])) : '—' ?></span></p>
        </div>
      </div>

      <div class="border-b border-dashed border-black pb-2 space-y-0.5">
        <p class="font-bold">
          Name: <?= htmlspecialchars($order['member_name']) ?>
          <?= !empty($order['serial_number']) ? ' (S.No #' . htmlspecialchars($order['serial_number']) . ')' : '' ?>
        </p>
        <p class="font-mono font-semibold">Ph: <?= htmlspecialchars($phone) ?></p>
      </div>

      <table class="w-full border-collapse border border-black">
        <thead>
          <tr class="border-b border-black">
            <th class="px-2 py-1.5 text-left font-bold">PARTICULARS</th>
            <th class="px-2 py-1.5 text-right font-bold w-20 border-l border-black">AMT</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td class="px-2 py-2.5 font-semibold align-top"><?= htmlspecialchars($order['garment_summary']) ?></td>
            <td class="px-2 py-2.5 text-right font-bold align-top border-l border-black"><?= $total !== null ? '₹' . $total : '—' ?></td>
          </tr>
        </tbody>
      </table>

      <div class="border border-black divide-y divide-black font-bold">
        <div class="flex justify-between px-2.5 py-1"><span>TOTAL</span><span><?= $total !== null ? '₹' . $total : '—' ?></span></div>
        <div class="flex justify-between px-2.5 py-1"><span>ADVANCE</span><span>₹<?= $advance ?></span></div>
        <div class="flex justify-between px-2.5 py-1.5 text-sm"><span>BALANCE</span><span>₹<?= $balance ?></span></div>
      </div>

      <div class="pt-2 border-t border-dashed border-black text-[10px] space-y-1">
        <p class="font-bold">50% Advance pay before stitching.</p>
        <p>If delivery is not taken within 30 days we are not responsible.</p>
        <p class="font-bold uppercase">Sunday Holiday • Thank You!</p>
        <div class="pt-4 text-right font-bold">For PRESIDENT TAILORS (Sign)</div>
      </div>
    </div>
  </div>
</body>
</html>
