<?php
require_once __DIR__ . '/config.php';
require_once __DIR__ . '/auth.php';

if (isLoggedIn()) {
    header('Location: index.php');
    exit;
}

$error = '';
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $username = strtolower(trim($_POST['username'] ?? ''));
    $password = $_POST['password'] ?? '';

    if (($username === strtolower(TAILOR_USER) || $username === TAILOR_SHOP_PHONE) && $password === TAILOR_PASS) {
        $_SESSION['tailor_logged_in'] = true;
        $_SESSION['tailor_user'] = $username;
        header('Location: index.php');
        exit;
    } else {
        $error = 'Galat Username ya Password/PIN hai';
    }
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Login — <?= htmlspecialchars(SHOP_NAME) ?></title>
  <script src="https://cdn.tailwindcss.com"></script>
</head>
<body class="min-h-screen bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 flex items-center justify-center p-4">
  <div class="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden">
    <div class="bg-gradient-to-r from-indigo-700 to-indigo-900 px-6 py-6 text-white text-center space-y-2">
      <div class="w-14 h-14 mx-auto rounded-2xl bg-white/15 flex items-center justify-center border border-white/20 text-amber-300 text-2xl font-bold">
        ✂
      </div>
      <div>
        <h1 class="text-2xl font-extrabold tracking-tight"><?= htmlspecialchars(SHOP_NAME) ?></h1>
        <p class="text-xs text-indigo-200 uppercase tracking-widest font-semibold mt-0.5">
          <?= htmlspecialchars(SHOP_TAGLINE) ?>
        </p>
      </div>
      <p class="text-xs text-indigo-200/90">
        Prop: <?= htmlspecialchars(SHOP_OWNER) ?> • <?= htmlspecialchars(SHOP_PHONE) ?>
      </p>
    </div>

    <form method="POST" class="p-6 sm:p-8 space-y-5">
      <div>
        <h2 class="text-lg font-bold text-slate-900">Tailor CRM Login</h2>
        <p class="text-xs text-slate-500 mt-0.5">
          Measurements, Bills aur Voice Notes open karne ke liye login karein.
        </p>
      </div>

      <div class="space-y-4">
        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            Username / Shop Phone
          </label>
          <input
            type="text"
            name="username"
            required
            autofocus
            placeholder="admin ya <?= htmlspecialchars(SHOP_PHONE) ?>"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>

        <div>
          <label class="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
            PIN / Password
          </label>
          <input
            type="password"
            name="password"
            required
            placeholder="••••"
            class="w-full px-4 py-3 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:bg-white"
          />
        </div>
      </div>

      <?php if ($error): ?>
        <div class="bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold px-3.5 py-2.5 rounded-xl">
          <?= htmlspecialchars($error) ?>
        </div>
      <?php endif; ?>

      <button
        type="submit"
        class="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-md transition cursor-pointer"
      >
        Login to CRM →
      </button>

      <p class="text-[11px] text-center text-slate-400">
        Default Login: <span class="font-mono font-semibold text-slate-600"><?= htmlspecialchars(TAILOR_USER) ?></span> /
        <span class="font-mono font-semibold text-slate-600"><?= htmlspecialchars(TAILOR_PASS) ?></span>
      </p>
    </form>
  </div>
</body>
</html>
