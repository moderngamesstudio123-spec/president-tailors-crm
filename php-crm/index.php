<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/garments.php';

requireLogin();
$db = getDB();

$ordersStmt = $db->query("
    SELECT o.*, m.name AS member_name, f.id AS family_id, f.phone AS family_phone, f.serial_number
    FROM orders o
    JOIN members m ON m.id = o.member_id
    JOIN families f ON f.id = m.family_id
    WHERE o.status != 'DELIVERED'
    ORDER BY o.delivery_date ASC, o.created_at DESC
    LIMIT 30
");
$orders = $ordersStmt->fetchAll();
$readyCount = count(array_filter($orders, fn($o) => $o['status'] === 'READY'));
$statuses = getOrderStatuses();

function getDeliveryBadgePhp(?string $dateStr): ?array {
    if (!$dateStr) return null;
    $today = strtotime(date('Y-m-d'));
    $target = strtotime(date('Y-m-d', strtotime($dateStr)));
    $diff = (int)round(($target - $today) / 86400);
    if ($diff < 0) return ['text' => 'Overdue', 'cls' => 'bg-rose-600 text-white'];
    if ($diff === 0) return ['text' => 'Today!', 'cls' => 'bg-amber-500 text-slate-950 animate-pulse'];
    if ($diff === 1) return ['text' => 'Tomorrow', 'cls' => 'bg-amber-100 text-amber-900 border border-amber-300'];
    return null;
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= htmlspecialchars(SHOP_NAME) ?> — Tailor CRM</title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-100/80 text-slate-900">

  <!-- Bespoke Dark Navy Header -->
  <header class="sticky top-0 z-20 bg-slate-950 text-white border-b border-slate-800 shadow-md">
    <div class="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3">
        <div class="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 text-slate-950 flex items-center justify-center shadow-md font-bold text-xl">
          ✂
        </div>
        <div>
          <div class="flex items-center gap-2">
            <h1 class="text-base sm:text-lg font-extrabold tracking-tight text-white"><?= htmlspecialchars(SHOP_NAME) ?></h1>
            <span class="hidden sm:inline-flex text-[10px] font-bold uppercase tracking-widest bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full">
              Gents Specialist
            </span>
          </div>
          <p class="text-[11px] text-slate-400">Prop: <?= htmlspecialchars(SHOP_OWNER) ?> • Ph: <?= htmlspecialchars(SHOP_PHONE) ?></p>
        </div>
      </div>

      <div class="flex items-center gap-2">
        <button onclick="openNewCustomerModal()" class="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold px-4 py-2.5 rounded-xl shadow-sm transition cursor-pointer">
          + New Customer
        </button>
        <a href="logout.php" class="bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3 py-2.5 rounded-xl border border-slate-700 transition">
          Logout
        </a>
      </div>
    </div>
  </header>

  <main class="max-w-6xl mx-auto px-4 py-6 pb-24 sm:pb-6 space-y-6">
    <!-- Search + KPIs -->
    <section class="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
      <div class="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm flex flex-col justify-center">
        <div class="flex items-center justify-between gap-2 mb-2">
          <label for="search-input" class="text-xs font-bold uppercase tracking-wider text-slate-500">
            Instant Customer & Bill Search
          </label>
          <div class="hidden sm:flex items-center gap-1.5 text-[11px] text-slate-400 font-medium">
            <span class="bg-slate-100 px-2 py-0.5 rounded">Name</span>
            <span class="bg-slate-100 px-2 py-0.5 rounded">Phone</span>
            <span class="bg-slate-100 px-2 py-0.5 rounded">Serial #</span>
            <span class="bg-slate-100 px-2 py-0.5 rounded">Bill #</span>
          </div>
        </div>
        <input id="search-input" type="text" autofocus placeholder="Type Name, Phone, Serial No. (101) ya Bill No. (2399)..."
               class="w-full px-4 py-3.5 text-base bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-amber-500 focus:bg-white transition" />
      </div>

      <div class="grid grid-cols-3 gap-2.5">
        <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Customers</span>
          <p id="kpi-customers" class="text-2xl font-extrabold text-slate-900 mt-1">0</p>
          <span class="text-[11px] text-indigo-600 font-semibold">Families</span>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Pending</span>
          <p class="text-2xl font-extrabold text-amber-600 mt-1"><?= count($orders) ?></p>
          <span class="text-[11px] text-slate-500 font-semibold">Active Bills</span>
        </div>
        <div class="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm flex flex-col justify-between">
          <span class="text-[11px] font-bold uppercase tracking-wider text-slate-400">Ready</span>
          <p class="text-2xl font-extrabold text-emerald-600 mt-1"><?= $readyCount ?></p>
          <span class="text-[11px] text-emerald-700 font-semibold">For Delivery</span>
        </div>
      </div>
    </section>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left: Customers List -->
      <section class="lg:col-span-2 space-y-3">
        <h2 id="results-heading" class="text-sm font-bold uppercase tracking-wider text-slate-600">
          Recent Customers
        </h2>
        <div id="families-list" class="space-y-3">
          <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-slate-500 text-sm">Loading customers...</div>
        </div>
      </section>

      <!-- Right: Pending Bills -->
      <section id="pending-bills-section" class="space-y-3">
        <h2 class="text-sm font-bold uppercase tracking-wider text-slate-600">
          Pending Bills (<?= count($orders) ?>)
        </h2>

        <?php if (empty($orders)): ?>
          <div class="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
            Koi pending bill nahi hai.
          </div>
        <?php else: ?>
          <div class="space-y-3">
            <?php foreach ($orders as $order):
              $total = $order['total_amount'] !== null ? (float)$order['total_amount'] : null;
              $adv = $order['advance_paid'] !== null ? (float)$order['advance_paid'] : 0;
              $bal = $total !== null ? max(0, $total - $adv) : null;
              $waUrl = buildWhatsAppBillUrl([
                'bill_number' => $order['bill_number'],
                'customer_name' => $order['member_name'],
                'serial_number' => $order['serial_number'],
                'phone' => $order['family_phone'],
                'garment_summary' => $order['garment_summary'],
                'status' => $order['status'],
                'total_amount' => $order['total_amount'],
                'advance_paid' => $order['advance_paid'],
                'created_at' => $order['created_at'],
                'delivery_date' => $order['delivery_date'],
              ]);
            ?>
              <div class="bg-white rounded-2xl border border-slate-200 border-l-4 border-l-amber-500 p-4 shadow-sm space-y-2.5">
                <div class="flex items-start justify-between gap-2">
                  <a href="customer.php?id=<?= urlencode($order['family_id']) ?>&member=<?= urlencode($order['member_id']) ?>" class="hover:underline">
                    <div class="flex items-center gap-1.5 flex-wrap">
                      <?php if (!empty($order['bill_number'])): ?>
                        <span class="text-[11px] font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-1.5 py-0.5 rounded">#<?= htmlspecialchars($order['bill_number']) ?></span>
                      <?php endif; ?>
                      <p class="font-bold text-sm text-slate-900"><?= htmlspecialchars($order['member_name']) ?></p>
                    </div>
                    <p class="text-xs text-slate-500 font-mono mt-0.5"><?= htmlspecialchars($order['family_phone']) ?></p>
                  </a>

                  <select onchange="updateOrderStatus('<?= htmlspecialchars($order['id']) ?>', this.value)"
                          class="text-xs font-semibold px-2.5 py-1 rounded-lg border border-slate-300 bg-slate-50 cursor-pointer">
                    <?php foreach ($statuses as $st): ?>
                      <option value="<?= $st['value'] ?>" <?= $order['status'] === $st['value'] ? 'selected' : '' ?>><?= $st['label'] ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>

                <p class="text-sm text-slate-800 font-semibold"><?= htmlspecialchars($order['garment_summary']) ?></p>

                <div class="flex items-center justify-between text-xs text-slate-500 pt-1.5 border-t border-slate-100">
                  <div class="flex items-center gap-1.5 flex-wrap">
                    <span><?= !empty($order['delivery_date']) ? 'D.Date: ' . date('d M', strtotime($order['delivery_date'])) : 'No delivery date' ?></span>
                    <?php if ($badge = getDeliveryBadgePhp($order['delivery_date'] ?? null)): ?>
                      <span class="text-[10px] font-extrabold px-1.5 py-0.5 rounded <?= $badge['cls'] ?>"><?= $badge['text'] ?></span>
                    <?php endif; ?>
                  </div>
                  <?php if ($total !== null): ?>
                    <span class="font-semibold text-slate-700">
                      ₹<?= $total ?><?= $bal > 0 ? " <span class='text-rose-600'>• Bal ₹$bal</span>" : '' ?>
                    </span>
                  <?php endif; ?>
                </div>

                <div class="flex items-center gap-2 pt-1">
                  <a href="<?= htmlspecialchars($waUrl) ?>" target="_blank" rel="noopener"
                     class="flex-1 text-center bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold py-1.5 rounded-lg transition">
                    WhatsApp
                  </a>
                  <a href="print_bill.php?id=<?= urlencode($order['id']) ?>"
                     class="flex-1 text-center bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold py-1.5 rounded-lg transition">
                    Print Bill
                  </a>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </section>
    </div>
  </main>

  <!-- Mobile Thumb-Friendly Bottom Bar -->
  <nav class="sm:hidden fixed bottom-0 inset-x-0 z-30 bg-slate-950/95 backdrop-blur border-t border-slate-800 px-3 py-2 flex items-center justify-around gap-2 text-xs font-bold">
    <button type="button" onclick="window.scrollTo({top:0,behavior:'smooth'});document.getElementById('search-input').focus();" class="flex-1 py-1.5 rounded-xl text-slate-300 hover:bg-slate-800 cursor-pointer">
      🔍 Search
    </button>
    <button type="button" onclick="openNewCustomerModal()" class="flex-1 py-1.5 rounded-xl bg-amber-500 text-slate-950 shadow-sm cursor-pointer">
      + New Customer
    </button>
    <button type="button" onclick="document.getElementById('pending-bills-section').scrollIntoView({behavior:'smooth'});" class="flex-1 py-1.5 rounded-xl text-slate-300 hover:bg-slate-800 cursor-pointer">
      📋 Pending (<?= count($orders) ?>)
    </button>
  </nav>

  <!-- New Customer Modal -->
  <div id="new-modal" class="hidden fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
    <div class="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-extrabold text-slate-900">Add New Customer</h3>
        <button onclick="closeNewCustomerModal()" class="text-slate-400 hover:text-slate-700 font-bold text-lg cursor-pointer">✕</button>
      </div>
      <form id="new-customer-form" class="space-y-4">
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Serial No.</label>
            <input type="text" id="new-serial" placeholder="Auto" class="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-xl" />
          </div>
          <div class="col-span-2">
            <label class="block text-xs font-semibold text-slate-700 mb-1">Phone Number *</label>
            <input type="tel" id="new-phone" required placeholder="9876543210" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl" />
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Customer / Family Head Name *</label>
          <input type="text" id="new-name" required placeholder="e.g. Rajesh Sharma" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Address (Optional)</label>
          <input type="text" id="new-address" placeholder="e.g. Sultan Nagar, Erragadda" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl" />
        </div>
        <div id="new-error" class="hidden bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold p-3 rounded-xl"></div>
        <div class="flex justify-end gap-2 pt-2">
          <button type="button" onclick="closeNewCustomerModal()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-100 rounded-xl cursor-pointer">Cancel</button>
          <button type="submit" class="px-5 py-2 text-sm font-bold bg-slate-900 hover:bg-slate-800 text-amber-400 rounded-xl cursor-pointer">Save & Open Profile</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    const searchInput = document.getElementById('search-input');
    const familiesList = document.getElementById('families-list');
    const resultsHeading = document.getElementById('results-heading');
    const kpiCustomers = document.getElementById('kpi-customers');

    function esc(s) {
      return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    }

    async function loadFamilies(q = '') {
      const res = await fetch('api.php?action=search_families&q=' + encodeURIComponent(q));
      const data = await res.json();
      const families = data.families || [];
      kpiCustomers.textContent = families.length;
      resultsHeading.textContent = q ? `Search Results (${families.length})` : `Recent Customers (${families.length})`;

      if (families.length === 0) {
        familiesList.innerHTML = `
          <div class="bg-white rounded-2xl border border-dashed border-slate-300 p-8 text-center space-y-3">
            <p class="font-bold text-slate-800">${q ? `"${esc(q)}" se koi customer nahi mila` : 'Abhi koi customer saved nahi hai'}</p>
            <button onclick="openNewCustomerModal()" class="bg-slate-900 text-amber-400 text-sm font-bold px-5 py-2.5 rounded-xl cursor-pointer">+ Add New Customer</button>
          </div>`;
        return;
      }

      familiesList.innerHTML = families.map(f => {
        const initials = (f.head_name || 'PT').split(' ').map(p => p[0]).join('').slice(0,2).toUpperCase();
        const membersHtml = (f.members || []).map(m => `
          <span class="inline-flex items-center gap-1.5 text-xs bg-slate-100 text-slate-800 border border-slate-200 px-2.5 py-1 rounded-lg font-medium">
            ${esc(m.name)} <span class="text-slate-400">(${esc(m.relation)})</span>
            ${m.measurement_count > 0 ? `<span class="bg-indigo-600 text-white px-1.5 rounded text-[10px] font-bold">${m.measurement_count}</span>` : ''}
          </span>`).join('');
        const billsHtml = (f.members || []).flatMap(m => m.orders || []).filter(o => o.bill_number).slice(0, 3).map(b =>
          `<span class="text-[11px] font-mono font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded">#${esc(b.bill_number)}</span>`
        ).join('');

        return `
          <a href="customer.php?id=${encodeURIComponent(f.id)}" class="block bg-white hover:border-amber-400 hover:shadow-md rounded-2xl border border-slate-200 p-4 shadow-sm transition">
            <div class="flex items-start justify-between gap-3">
              <div class="flex items-start gap-3">
                <div class="w-11 h-11 rounded-xl bg-slate-900 text-amber-400 font-extrabold text-sm flex items-center justify-center shrink-0">${esc(initials)}</div>
                <div class="space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    ${f.serial_number ? `<span class="text-xs font-mono font-bold bg-amber-100 text-amber-900 border border-amber-200 px-2 py-0.5 rounded-md">#${esc(f.serial_number)}</span>` : ''}
                    <h3 class="text-base font-bold text-slate-900">${esc(f.head_name)}</h3>
                    <span class="text-xs font-mono font-semibold bg-slate-100 text-slate-700 px-2.5 py-0.5 rounded-full">${esc(f.phone)}</span>
                  </div>
                  ${f.address ? `<p class="text-xs text-slate-500">${esc(f.address)}</p>` : ''}
                </div>
              </div>
              <span class="text-slate-400 font-bold">›</span>
            </div>
            <div class="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">${membersHtml}</div>
              <div class="flex gap-1.5">${billsHtml}</div>
            </div>
          </a>`;
      }).join('');
    }

    let timer;
    searchInput.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(() => loadFamilies(searchInput.value.trim()), 150);
    });
    loadFamilies('');

    function openNewCustomerModal() {
      const q = searchInput.value.trim();
      document.getElementById('new-phone').value = /^\d{6,}$/.test(q) ? q : '';
      document.getElementById('new-name').value = (q && !/^\d+$/.test(q)) ? q : '';
      document.getElementById('new-error').classList.add('hidden');
      document.getElementById('new-modal').classList.remove('hidden');
    }
    function closeNewCustomerModal() {
      document.getElementById('new-modal').classList.add('hidden');
    }

    document.getElementById('new-customer-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errBox = document.getElementById('new-error');
      errBox.classList.add('hidden');
      const res = await fetch('api.php?action=create_family', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          serialNumber: document.getElementById('new-serial').value,
          phone: document.getElementById('new-phone').value,
          headName: document.getElementById('new-name').value,
          address: document.getElementById('new-address').value,
        })
      });
      const data = await res.json();
      if (!res.ok) {
        errBox.innerHTML = esc(data.error || 'Error') + (data.existingFamilyId ? ` <a href="customer.php?id=${encodeURIComponent(data.existingFamilyId)}" class="underline font-bold">Open Profile →</a>` : '');
        errBox.classList.remove('hidden');
        return;
      }
      window.location.href = 'customer.php?id=' + encodeURIComponent(data.family.id);
    });

    async function updateOrderStatus(id, status) {
      await fetch('api.php?action=update_order_status', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id, status})
      });
      location.reload();
    }
  </script>
</body>
</html>
