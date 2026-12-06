<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';
require_once __DIR__ . '/garments.php';

requireLogin();
$db = getDB();

$familyId = $_GET['id'] ?? '';
$stmt = $db->prepare("SELECT * FROM families WHERE id = ?");
$stmt->execute([$familyId]);
$family = $stmt->fetch();

if (!$family) {
    header('Location: index.php');
    exit;
}

$mStmt = $db->prepare("SELECT * FROM members WHERE family_id = ? ORDER BY created_at ASC");
$mStmt->execute([$familyId]);
$members = $mStmt->fetchAll();

$activeMemberId = $_GET['member'] ?? ($members[0]['id'] ?? '');
$activeMember = null;
foreach ($members as $m) {
    if ($m['id'] === $activeMemberId) {
        $activeMember = $m;
        break;
    }
}
if (!$activeMember && !empty($members)) {
    $activeMember = $members[0];
    $activeMemberId = $activeMember['id'];
}

$garments = getGarmentConfigs();
$activeGarment = strtoupper($_GET['garment'] ?? 'SHIRT');
$garmentConfig = $garments[0];
foreach ($garments as $g) {
    if ($g['type'] === $activeGarment) {
        $garmentConfig = $g;
        break;
    }
}

$measurements = [];
$notes = [];
$orders = [];

if ($activeMember) {
    $msStmt = $db->prepare("SELECT * FROM measurements WHERE member_id = ? AND garment_type = ? ORDER BY recorded_at DESC");
    $msStmt->execute([$activeMemberId, $garmentConfig['type']]);
    $measurements = $msStmt->fetchAll();

    $nStmt = $db->prepare("SELECT * FROM notes WHERE member_id = ? ORDER BY created_at DESC");
    $nStmt->execute([$activeMemberId]);
    $notes = $nStmt->fetchAll();

    $oStmt = $db->prepare("SELECT * FROM orders WHERE member_id = ? ORDER BY created_at DESC");
    $oStmt->execute([$activeMemberId]);
    $orders = $oStmt->fetchAll();
}

$latestMeasure = $measurements[0] ?? null;
$latestData = $latestMeasure ? (json_decode($latestMeasure['data'], true) ?? []) : [];
$pastMeasures = array_slice($measurements, 1);
$statuses = getOrderStatuses();
$garmentIcons = [
    'SHIRT' => '👔',
    'PANT' => '👖',
    'N_SHIRT' => '👕',
    'PAIJAMA' => '🩳',
    'PATHANI' => '🕌',
    'SAFARI' => '🧥',
    'SUIT' => '🤵',
    'SHERWANI' => '👑',
    'CUSTOM' => '✂️',
];
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title><?= htmlspecialchars($family['head_name']) ?> — <?= htmlspecialchars(SHOP_NAME) ?></title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-slate-100/80 pb-12 text-slate-900">

  <!-- Bespoke Dark Navy Sticky Header -->
  <header class="sticky top-0 z-20 bg-slate-950 text-white border-b border-slate-800 shadow-md">
    <div class="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-3">
      <div class="flex items-center gap-3 min-w-0">
        <a href="index.php" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 font-bold">←</a>
        <div class="min-w-0">
          <div class="flex items-center gap-2 flex-wrap">
            <?php if (!empty($family['serial_number'])): ?>
              <span class="text-xs font-mono font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded-md">#<?= htmlspecialchars($family['serial_number']) ?></span>
            <?php endif; ?>
            <h1 class="text-lg font-extrabold text-white truncate"><?= htmlspecialchars($family['head_name']) ?></h1>
            <a href="tel:<?= htmlspecialchars($family['phone']) ?>" class="text-xs font-mono font-semibold bg-slate-800 text-amber-300 border border-slate-700 px-2.5 py-1 rounded-full">
              <?= htmlspecialchars($family['phone']) ?>
            </a>
          </div>
          <?php if (!empty($family['address'])): ?>
            <p class="text-xs text-slate-400 truncate mt-0.5"><?= htmlspecialchars($family['address']) ?></p>
          <?php endif; ?>
        </div>
      </div>

      <button onclick="document.getElementById('member-modal').classList.remove('hidden')" class="bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs sm:text-sm font-bold px-3.5 py-2 rounded-xl shrink-0 cursor-pointer">
        + Add Member
      </button>
    </div>

    <!-- Family Members Tabs -->
    <div class="max-w-6xl mx-auto px-4 pb-3 flex items-center gap-2 overflow-x-auto">
      <?php foreach ($members as $m): $active = ($m['id'] === $activeMemberId); ?>
        <a href="customer.php?id=<?= urlencode($familyId) ?>&member=<?= urlencode($m['id']) ?>&garment=<?= urlencode($garmentConfig['type']) ?>"
           class="px-3.5 py-2 rounded-xl text-sm font-semibold whitespace-nowrap border transition <?= $active ? 'bg-white text-slate-950 border-white shadow-sm' : 'bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800' ?>">
          <?= htmlspecialchars($m['name']) ?> <span class="text-slate-500">(<?= htmlspecialchars($m['relation']) ?>)</span>
        </a>
      <?php endforeach; ?>
    </div>
  </header>

  <?php if ($activeMember): ?>
  <main class="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
    <!-- Left 2 Columns: Measurements & Orders -->
    <div class="lg:col-span-2 space-y-5">
      <div class="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
        <div class="flex items-center justify-between flex-wrap gap-2">
          <h2 class="text-base font-bold text-slate-900"><?= htmlspecialchars($activeMember['name']) ?> — Measurements</h2>
          <button onclick="toggleMeasureForm()" class="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs sm:text-sm font-semibold px-3.5 py-1.5 rounded-xl cursor-pointer">
            <?= $latestMeasure ? 'Update / New Naap' : '+ Add Naap' ?>
          </button>
        </div>

        <!-- Garment Tabs -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1">
          <?php foreach ($garments as $g): $isG = ($g['type'] === $garmentConfig['type']); ?>
            <a href="customer.php?id=<?= urlencode($familyId) ?>&member=<?= urlencode($activeMemberId) ?>&garment=<?= urlencode($g['type']) ?>"
               class="px-3 py-1.5 rounded-lg text-xs sm:text-sm font-semibold whitespace-nowrap border transition <?= $isG ? 'bg-slate-900 text-white border-slate-900' : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100' ?>">
              <?= ($garmentIcons[$g['type']] ?? '') . ' ' . htmlspecialchars($g['shortLabel']) ?>
            </a>
          <?php endforeach; ?>
        </div>

        <!-- Edit Measurement Form (Hidden by default) -->
        <form id="measure-form" class="hidden bg-slate-50 rounded-xl border border-slate-200 p-4 space-y-4">
          <div class="flex flex-wrap gap-3">
            <div class="flex-1 min-w-[180px]">
              <label class="block text-xs font-semibold text-slate-600 mb-1">Label / Occasion (Optional)</label>
              <input type="text" id="m-label" placeholder="e.g. Eid 2026 / Formal" class="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-600 mb-1">Unit</label>
              <select id="m-unit" class="px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg">
                <option value="inch">Inches</option>
                <option value="cm">CM</option>
              </select>
            </div>
          </div>

          <div class="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <?php foreach ($garmentConfig['fields'] as $f): $val = $latestData[$f['key']] ?? ''; ?>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1"><?= htmlspecialchars($f['label']) ?></label>
                <?php if (($f['type'] ?? 'text') === 'select'): ?>
                  <select data-field="<?= htmlspecialchars($f['key']) ?>" class="m-field w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg">
                    <option value="">Select...</option>
                    <?php foreach ($f['options'] as $opt): ?>
                      <option value="<?= htmlspecialchars($opt) ?>" <?= $val === $opt ? 'selected' : '' ?>><?= htmlspecialchars($opt) ?></option>
                    <?php endforeach; ?>
                  </select>
                <?php else: ?>
                  <input type="text" data-field="<?= htmlspecialchars($f['key']) ?>" value="<?= htmlspecialchars($val) ?>" placeholder="<?= htmlspecialchars($f['placeholder'] ?? '') ?>" class="m-field w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-lg" />
                <?php endif; ?>
              </div>
            <?php endforeach; ?>
          </div>

          <div class="flex justify-end gap-2">
            <button type="button" onclick="toggleMeasureForm()" class="px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-200 rounded-xl cursor-pointer">Cancel</button>
            <button type="submit" class="px-5 py-2 text-sm font-semibold bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl cursor-pointer">Save Measurement</button>
          </div>
        </form>

        <!-- Latest Measurement View -->
        <div id="latest-measure-box">
          <?php if ($latestMeasure): ?>
            <div class="bg-indigo-50/60 border border-indigo-100 rounded-xl p-4 space-y-3">
              <div class="flex justify-between text-xs text-indigo-700 font-semibold">
                <span>Latest <?= htmlspecialchars($garmentConfig['label']) ?> (<?= htmlspecialchars($latestMeasure['unit']) ?>)<?= $latestMeasure['label'] ? ' • ' . htmlspecialchars($latestMeasure['label']) : '' ?></span>
                <span><?= date('d M Y', strtotime($latestMeasure['recorded_at'])) ?></span>
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                <?php foreach ($garmentConfig['fields'] as $f): $v = $latestData[$f['key']] ?? ''; if ($v === '') continue; ?>
                  <div class="bg-white rounded-xl border border-indigo-200/80 px-3.5 py-2.5 shadow-sm">
                    <p class="text-[11px] text-slate-500 font-semibold uppercase tracking-wide"><?= htmlspecialchars($f['label']) ?></p>
                    <p class="text-xl font-extrabold text-slate-950 tabular-nums mt-0.5"><?= htmlspecialchars($v) ?></p>
                  </div>
                <?php endforeach; ?>
              </div>
            </div>

            <?php if (!empty($pastMeasures)): ?>
              <div class="mt-4 space-y-2">
                <h3 class="text-xs font-bold uppercase tracking-wider text-slate-500">Purani History (<?= count($pastMeasures) ?>)</h3>
                <?php foreach ($pastMeasures as $pm): $pData = json_decode($pm['data'], true) ?? []; ?>
                  <div class="bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs space-y-1">
                    <div class="flex justify-between font-semibold text-slate-600">
                      <span><?= htmlspecialchars($pm['label'] ?: $garmentConfig['label']) ?></span>
                      <span><?= date('d M Y', strtotime($pm['recorded_at'])) ?></span>
                    </div>
                    <div class="flex flex-wrap gap-x-4 gap-y-1 text-slate-700">
                      <?php foreach ($garmentConfig['fields'] as $f): if (!empty($pData[$f['key']])): ?>
                        <span><span class="text-slate-400"><?= htmlspecialchars($f['label']) ?>:</span> <strong><?= htmlspecialchars($pData[$f['key']]) ?></strong></span>
                      <?php endif; endforeach; ?>
                    </div>
                  </div>
                <?php endforeach; ?>
              </div>
            <?php endif; ?>
          <?php else: ?>
            <div class="bg-slate-50 border border-dashed border-slate-300 rounded-xl p-8 text-center space-y-3">
              <p class="text-sm text-slate-600"><?= htmlspecialchars($activeMember['name']) ?> ke liye abhi <strong><?= htmlspecialchars($garmentConfig['label']) ?></strong> ka naap save nahi hai.</p>
              <button onclick="toggleMeasureForm()" class="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer">+ Add <?= htmlspecialchars($garmentConfig['shortLabel']) ?> Naap</button>
            </div>
          <?php endif; ?>
        </div>
      </div>

      <!-- Orders History -->
      <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-900">Orders History (<?= count($orders) ?>)</h3>
          <button onclick="document.getElementById('order-modal').classList.remove('hidden')" class="bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold px-3 py-1.5 rounded-lg cursor-pointer">
            + New Order
          </button>
        </div>

        <?php if (empty($orders)): ?>
          <p class="text-sm text-slate-400 text-center py-4">Abhi koi order history nahi hai.</p>
        <?php else: ?>
          <div class="space-y-2.5">
            <?php foreach ($orders as $order):
              $total = $order['total_amount'] !== null ? (float)$order['total_amount'] : null;
              $adv = $order['advance_paid'] !== null ? (float)$order['advance_paid'] : 0;
              $bal = $total !== null ? max(0, $total - $adv) : null;
              $waUrl = buildWhatsAppBillUrl([
                'bill_number' => $order['bill_number'],
                'customer_name' => $activeMember['name'],
                'serial_number' => $family['serial_number'],
                'phone' => $activeMember['phone'] ?: $family['phone'],
                'garment_summary' => $order['garment_summary'],
                'status' => $order['status'],
                'total_amount' => $order['total_amount'],
                'advance_paid' => $order['advance_paid'],
                'created_at' => $order['created_at'],
                'delivery_date' => $order['delivery_date'],
              ]);
            ?>
              <div class="bg-slate-50 border border-slate-200 rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div class="space-y-1">
                  <div class="flex items-center gap-2 flex-wrap">
                    <?php if (!empty($order['bill_number'])): ?>
                      <span class="text-xs font-mono font-bold bg-rose-50 text-rose-700 border border-rose-200 px-2 py-0.5 rounded">Bill #<?= htmlspecialchars($order['bill_number']) ?></span>
                    <?php endif; ?>
                    <p class="text-sm font-bold text-slate-900"><?= htmlspecialchars($order['garment_summary']) ?></p>
                  </div>
                  <p class="text-xs text-slate-500">
                    Date: <?= date('d M Y', strtotime($order['created_at'])) ?>
                    <?= !empty($order['delivery_date']) ? ' • D.Date: ' . date('d M', strtotime($order['delivery_date'])) : '' ?>
                    <?= $total !== null ? " • Total: ₹$total • Adv: ₹$adv • Bal: ₹$bal" : '' ?>
                  </p>
                </div>

                <div class="flex items-center gap-2 flex-wrap">
                  <a href="<?= htmlspecialchars($waUrl) ?>" target="_blank" rel="noopener" class="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-xs font-semibold px-2.5 py-1.5 rounded-lg">WhatsApp</a>
                  <a href="print_bill.php?id=<?= urlencode($order['id']) ?>" class="bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 text-xs font-semibold px-2.5 py-1.5 rounded-lg">Print</a>
                  <select onchange="updateOrderStatus('<?= htmlspecialchars($order['id']) ?>', this.value)" class="text-xs font-semibold px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white cursor-pointer">
                    <?php foreach ($statuses as $st): ?>
                      <option value="<?= $st['value'] ?>" <?= $order['status'] === $st['value'] ? 'selected' : '' ?>><?= $st['label'] ?></option>
                    <?php endforeach; ?>
                  </select>
                </div>
              </div>
            <?php endforeach; ?>
          </div>
        <?php endif; ?>
      </div>
    </div>

    <!-- Right Column: Voice & Text Notes -->
    <div class="space-y-5">
      <div class="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-sm space-y-4">
        <div class="flex items-center justify-between">
          <h3 class="text-base font-bold text-slate-900">Tailor Notes (Voice & Text)</h3>
          <select id="note-tag" class="text-xs font-semibold bg-slate-100 border border-slate-200 rounded-lg px-2.5 py-1.5">
            <option value="GENERAL">General</option>
            <option value="SHIRT">Shirt</option>
            <option value="PANT">Pant</option>
            <option value="PATHANI">Pathani</option>
          </select>
        </div>

        <form id="note-form" class="space-y-3">
          <textarea id="note-text" rows="2" placeholder="Special instruction likhein (e.g. Collar stiff rakhna)..." class="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl"></textarea>
          <div class="flex flex-wrap items-center justify-between gap-2">
            <button type="button" id="rec-btn" onclick="toggleRecord()" class="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl cursor-pointer">
              🎙 Record Voice Note
            </button>
            <button type="submit" class="bg-indigo-600 hover:bg-indigo-700 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer">
              Save Text Note
            </button>
          </div>
          <p id="rec-err" class="hidden text-xs text-rose-600 font-semibold"></p>
        </form>

        <div class="space-y-2.5 pt-2 border-t border-slate-100">
          <?php if (empty($notes)): ?>
            <p class="text-sm text-slate-400 text-center py-3">Abhi koi voice ya text note nahi hai.</p>
          <?php else: foreach ($notes as $n): ?>
            <div class="bg-slate-50 rounded-xl border border-slate-200 p-3 space-y-2">
              <div class="flex items-center justify-between text-xs">
                <span class="font-bold uppercase bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded"><?= htmlspecialchars($n['garment_tag'] ?: 'GENERAL') ?></span>
                <div class="flex items-center gap-2">
                  <span class="text-slate-400"><?= date('d M, H:i', strtotime($n['created_at'])) ?></span>
                  <button onclick="deleteNote('<?= htmlspecialchars($n['id']) ?>')" class="text-rose-500 hover:text-rose-700 font-bold cursor-pointer">✕</button>
                </div>
              </div>
              <?php if (!empty($n['text'])): ?>
                <p class="text-sm text-slate-800"><?= nl2br(htmlspecialchars($n['text'])) ?></p>
              <?php endif; ?>
              <?php if (!empty($n['audio_url'])): ?>
                <audio controls src="<?= htmlspecialchars($n['audio_url']) ?>" class="w-full h-8"></audio>
              <?php endif; ?>
            </div>
          <?php endforeach; endif; ?>
        </div>
      </div>
    </div>
  </main>
  <?php endif; ?>

  <!-- Add Member Modal -->
  <div id="member-modal" class="hidden fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-bold">Add Family Member</h3>
        <button onclick="document.getElementById('member-modal').classList.add('hidden')" class="text-slate-400 font-bold cursor-pointer">✕</button>
      </div>
      <form id="member-form" class="space-y-4">
        <div>
          <label class="block text-xs font-semibold mb-1">Member Name *</label>
          <input type="text" id="mem-name" required placeholder="e.g. Aryan / Papa" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl" />
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Relation</label>
          <select id="mem-relation" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl bg-white">
            <option>Son</option><option>Father</option><option>Brother</option><option>Self</option><option>Relative</option><option>Other</option>
          </select>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">Personal Phone (Optional)</label>
          <input type="tel" id="mem-phone" class="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-xl" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="document.getElementById('member-modal').classList.add('hidden')" class="px-4 py-2 text-sm text-slate-600">Cancel</button>
          <button type="submit" class="px-5 py-2 text-sm font-bold bg-indigo-600 text-white rounded-xl cursor-pointer">Add Member</button>
        </div>
      </form>
    </div>
  </div>

  <!-- New Order Modal -->
  <div id="order-modal" class="hidden fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
    <div class="bg-white rounded-2xl max-w-md w-full p-6 shadow-xl space-y-4">
      <div class="flex justify-between items-center">
        <h3 class="text-lg font-bold">New Order — <?= htmlspecialchars($activeMember['name'] ?? '') ?></h3>
        <button onclick="document.getElementById('order-modal').classList.add('hidden')" class="text-slate-400 font-bold cursor-pointer">✕</button>
      </div>
      <form id="order-form" class="space-y-4">
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Bill No.</label>
            <input type="text" id="ord-bill" placeholder="Auto" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
          </div>
          <div class="col-span-2">
            <label class="block text-xs font-semibold mb-1">Particulars *</label>
            <input type="text" id="ord-summary" required placeholder="2 Shirts, 1 Pant" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
          </div>
        </div>
        <div class="grid grid-cols-3 gap-3">
          <div>
            <label class="block text-xs font-semibold mb-1">Total (₹)</label>
            <input type="number" id="ord-total" oninput="calcBal()" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Advance (₹)</label>
            <input type="number" id="ord-adv" oninput="calcBal()" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
          </div>
          <div>
            <label class="block text-xs font-semibold mb-1">Balance (₹)</label>
            <div id="ord-bal" class="px-3 py-2 text-sm font-bold bg-slate-100 border border-slate-200 rounded-xl text-rose-700">₹0</div>
          </div>
        </div>
        <div>
          <label class="block text-xs font-semibold mb-1">D.Date (Delivery Date)</label>
          <input type="date" id="ord-del" class="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl" />
        </div>
        <div class="flex justify-end gap-2">
          <button type="button" onclick="document.getElementById('order-modal').classList.add('hidden')" class="px-4 py-2 text-sm text-slate-600">Cancel</button>
          <button type="submit" class="px-5 py-2 text-sm font-bold bg-indigo-600 text-white rounded-xl cursor-pointer">Create Order</button>
        </div>
      </form>
    </div>
  </div>

  <script>
    const MEMBER_ID = <?= json_encode($activeMemberId) ?>;
    const FAMILY_ID = <?= json_encode($familyId) ?>;
    const GARMENT_TYPE = <?= json_encode($garmentConfig['type']) ?>;

    function toggleMeasureForm() {
      document.getElementById('measure-form').classList.toggle('hidden');
      document.getElementById('latest-measure-box').classList.toggle('hidden');
    }

    document.getElementById('measure-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const data = {};
      document.querySelectorAll('.m-field').forEach(el => {
        if (el.value.trim()) data[el.dataset.field] = el.value.trim();
      });
      await fetch('api.php?action=save_measurement', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          memberId: MEMBER_ID,
          garmentType: GARMENT_TYPE,
          label: document.getElementById('m-label').value,
          unit: document.getElementById('m-unit').value,
          data
        })
      });
      location.reload();
    });

    document.getElementById('member-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await fetch('api.php?action=add_member', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          familyId: FAMILY_ID,
          name: document.getElementById('mem-name').value,
          relation: document.getElementById('mem-relation').value,
          phone: document.getElementById('mem-phone').value,
        })
      });
      const d = await res.json();
      if (d.memberId) {
        location.href = `customer.php?id=${encodeURIComponent(FAMILY_ID)}&member=${encodeURIComponent(d.memberId)}`;
      }
    });

    function calcBal() {
      const t = Number(document.getElementById('ord-total').value) || 0;
      const a = Number(document.getElementById('ord-adv').value) || 0;
      document.getElementById('ord-bal').textContent = '₹' + Math.max(0, t - a);
    }

    document.getElementById('order-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const res = await fetch('api.php?action=create_order', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          memberId: MEMBER_ID,
          billNumber: document.getElementById('ord-bill').value,
          garmentSummary: document.getElementById('ord-summary').value,
          totalAmount: document.getElementById('ord-total').value,
          advancePaid: document.getElementById('ord-adv').value,
          deliveryDate: document.getElementById('ord-del').value,
        })
      });
      if (res.ok) location.reload();
      else { const d = await res.json(); alert(d.error || 'Error'); }
    });

    async function updateOrderStatus(id, status) {
      await fetch('api.php?action=update_order_status', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id, status})
      });
      location.reload();
    }

    document.getElementById('note-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = document.getElementById('note-text').value.trim();
      if (!text) return;
      const fd = new FormData();
      fd.append('memberId', MEMBER_ID);
      fd.append('text', text);
      fd.append('garmentTag', document.getElementById('note-tag').value);
      await fetch('api.php?action=save_note', { method: 'POST', body: fd });
      location.reload();
    });

    async function deleteNote(id) {
      await fetch('api.php?action=delete_note', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({id})
      });
      location.reload();
    }

    let recorder = null, chunks = [], sec = 0, timer = null;
    async function toggleRecord() {
      const btn = document.getElementById('rec-btn');
      const err = document.getElementById('rec-err');
      err.classList.add('hidden');

      if (!recorder || recorder.state === 'inactive') {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          recorder = new MediaRecorder(stream);
          chunks = []; sec = 0;
          recorder.ondataavailable = e => { if (e.data.size > 0) chunks.push(e.data); };
          recorder.onstop = async () => {
            clearInterval(timer);
            stream.getTracks().forEach(t => t.stop());
            const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
            const fd = new FormData();
            fd.append('memberId', MEMBER_ID);
            fd.append('audio', blob, 'voice.webm');
            fd.append('audioDuration', String(sec));
            fd.append('garmentTag', document.getElementById('note-tag').value);
            const txt = document.getElementById('note-text').value.trim();
            if (txt) fd.append('text', txt);
            await fetch('api.php?action=save_note', { method: 'POST', body: fd });
            location.reload();
          };
          recorder.start();
          btn.className = 'bg-rose-600 text-white text-xs sm:text-sm font-semibold px-3.5 py-2 rounded-xl animate-pulse cursor-pointer';
          btn.textContent = '⏹ Stop & Save (0s)';
          timer = setInterval(() => { sec++; btn.textContent = `⏹ Stop & Save (${sec}s)`; }, 1000);
        } catch {
          err.textContent = 'Microphone permission allow karein.';
          err.classList.remove('hidden');
        }
      } else {
        recorder.stop();
      }
    }
  </script>
</body>
</html>
