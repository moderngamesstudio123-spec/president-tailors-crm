<?php
require_once __DIR__ . '/auth.php';
require_once __DIR__ . '/db.php';

requireLoginApi();
header('Content-Type: application/json; charset=utf-8');

$action = $_GET['action'] ?? $_POST['action'] ?? '';

try {
    $db = getDB();

    if ($action === 'search_families') {
        $q = trim($_GET['q'] ?? '');
        if ($q !== '') {
            $like = '%' . $q . '%';
            $stmt = $db->prepare("
                SELECT DISTINCT f.* FROM families f
                LEFT JOIN members m ON m.family_id = f.id
                LEFT JOIN orders o ON o.member_id = m.id
                WHERE f.phone LIKE ? OR f.head_name LIKE ? OR f.serial_number LIKE ?
                   OR m.name LIKE ? OR m.phone LIKE ? OR o.bill_number LIKE ?
                ORDER BY f.updated_at DESC
                LIMIT 30
            ");
            $stmt->execute([$like, $like, $like, $like, $like, $like]);
        } else {
            $stmt = $db->query("SELECT * FROM families ORDER BY updated_at DESC LIMIT 20");
        }
        $families = $stmt->fetchAll();

        foreach ($families as &$fam) {
            $mStmt = $db->prepare("SELECT * FROM members WHERE family_id = ? ORDER BY created_at ASC");
            $mStmt->execute([$fam['id']]);
            $members = $mStmt->fetchAll();

            foreach ($members as &$m) {
                $cStmt = $db->prepare("SELECT COUNT(*) FROM measurements WHERE member_id = ?");
                $cStmt->execute([$m['id']]);
                $m['measurement_count'] = (int)$cStmt->fetchColumn();

                $oStmt = $db->prepare("SELECT id, bill_number, status FROM orders WHERE member_id = ? ORDER BY created_at DESC LIMIT 3");
                $oStmt->execute([$m['id']]);
                $m['orders'] = $oStmt->fetchAll();
            }
            $fam['members'] = $members;
        }

        echo json_encode(['families' => $families]);
        exit;
    }

    if ($action === 'create_family' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $phone = trim($input['phone'] ?? '');
        $headName = trim($input['headName'] ?? '');
        $address = trim($input['address'] ?? '') ?: null;
        $serialNumber = trim($input['serialNumber'] ?? '');

        if ($phone === '' || $headName === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Phone number aur Name dono zaroori hain']);
            exit;
        }

        $chk = $db->prepare("SELECT id FROM families WHERE phone = ?");
        $chk->execute([$phone]);
        if ($existing = $chk->fetch()) {
            http_response_code(409);
            echo json_encode(['error' => 'Yeh phone number pehle se registered hai', 'existingFamilyId' => $existing['id']]);
            exit;
        }

        if ($serialNumber === '') {
            $cnt = (int)$db->query("SELECT COUNT(*) FROM families")->fetchColumn();
            $serialNumber = (string)(101 + $cnt);
        } else {
            $chkS = $db->prepare("SELECT id FROM families WHERE serial_number = ?");
            $chkS->execute([$serialNumber]);
            if ($existingS = $chkS->fetch()) {
                http_response_code(409);
                echo json_encode(['error' => "Serial Number \"$serialNumber\" pehle se use ho chuka hai", 'existingFamilyId' => $existingS['id']]);
                exit;
            }
        }

        $famId = generateId();
        $memId = generateId();
        $db->prepare("INSERT INTO families (id, serial_number, phone, head_name, address) VALUES (?, ?, ?, ?, ?)")
           ->execute([$famId, $serialNumber, $phone, $headName, $address]);
        $db->prepare("INSERT INTO members (id, family_id, name, relation, phone) VALUES (?, ?, ?, 'Self', ?)")
           ->execute([$memId, $famId, $headName, $phone]);

        echo json_encode(['family' => ['id' => $famId]]);
        exit;
    }

    if ($action === 'add_member' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $familyId = trim($input['familyId'] ?? '');
        $name = trim($input['name'] ?? '');
        $relation = trim($input['relation'] ?? 'Other');
        $phone = trim($input['phone'] ?? '') ?: null;

        if ($familyId === '' || $name === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Member name zaroori hai']);
            exit;
        }

        $id = generateId();
        $db->prepare("INSERT INTO members (id, family_id, name, relation, phone) VALUES (?, ?, ?, ?, ?)")
           ->execute([$id, $familyId, $name, $relation, $phone]);
        $db->prepare("UPDATE families SET updated_at = NOW() WHERE id = ?")->execute([$familyId]);

        echo json_encode(['memberId' => $id]);
        exit;
    }

    if ($action === 'save_measurement' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $memberId = trim($input['memberId'] ?? '');
        $garmentType = strtoupper(trim($input['garmentType'] ?? 'SHIRT'));
        $label = trim($input['label'] ?? '') ?: null;
        $unit = trim($input['unit'] ?? 'inch');
        $dataJson = json_encode($input['data'] ?? []);

        if ($memberId === '') {
            http_response_code(400);
            echo json_encode(['error' => 'memberId required']);
            exit;
        }

        $id = generateId();
        $db->prepare("INSERT INTO measurements (id, member_id, garment_type, label, data, unit) VALUES (?, ?, ?, ?, ?, ?)")
           ->execute([$id, $memberId, $garmentType, $label, $dataJson, $unit]);

        echo json_encode(['ok' => true, 'id' => $id]);
        exit;
    }

    if ($action === 'save_note' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $memberId = trim($_POST['memberId'] ?? '');
        $text = trim($_POST['text'] ?? '') ?: null;
        $garmentTag = trim($_POST['garmentTag'] ?? '') ?: null;
        $audioDuration = !empty($_POST['audioDuration']) ? (int)$_POST['audioDuration'] : null;
        $audioUrl = null;

        if (!empty($_FILES['audio']) && $_FILES['audio']['error'] === UPLOAD_ERR_OK) {
            $uploadDir = __DIR__ . '/uploads/voice';
            if (!is_dir($uploadDir)) {
                mkdir($uploadDir, 0755, true);
            }
            $type = $_FILES['audio']['type'] ?? '';
            $ext = str_contains($type, 'mp4') ? 'mp4' : (str_contains($type, 'ogg') ? 'ogg' : 'webm');
            $filename = 'voice_' . time() . '_' . bin2hex(random_bytes(3)) . '.' . $ext;
            if (move_uploaded_file($_FILES['audio']['tmp_name'], $uploadDir . '/' . $filename)) {
                $audioUrl = 'uploads/voice/' . $filename;
            }
        }

        if ($memberId === '' || ($text === null && $audioUrl === null)) {
            http_response_code(400);
            echo json_encode(['error' => 'Text note ya Voice note zaroori hai']);
            exit;
        }

        $id = generateId();
        $db->prepare("INSERT INTO notes (id, member_id, text, audio_url, audio_duration, garment_tag) VALUES (?, ?, ?, ?, ?, ?)")
           ->execute([$id, $memberId, $text, $audioUrl, $audioDuration, $garmentTag]);

        echo json_encode(['ok' => true, 'id' => $id]);
        exit;
    }

    if ($action === 'delete_note' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $noteId = trim($input['id'] ?? '');
        $stmt = $db->prepare("SELECT audio_url FROM notes WHERE id = ?");
        $stmt->execute([$noteId]);
        if ($row = $stmt->fetch()) {
            $db->prepare("DELETE FROM notes WHERE id = ?")->execute([$noteId]);
            if (!empty($row['audio_url'])) {
                $path = __DIR__ . '/uploads/voice/' . basename($row['audio_url']);
                if (file_exists($path)) @unlink($path);
            }
        }
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'create_order' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $memberId = trim($input['memberId'] ?? '');
        $garmentSummary = trim($input['garmentSummary'] ?? '');
        $billNumber = trim($input['billNumber'] ?? '');
        $totalAmount = ($input['totalAmount'] ?? '') !== '' ? (float)$input['totalAmount'] : null;
        $advancePaid = ($input['advancePaid'] ?? '') !== '' ? (float)$input['advancePaid'] : null;
        $deliveryDate = trim($input['deliveryDate'] ?? '') ?: null;

        if ($memberId === '' || $garmentSummary === '') {
            http_response_code(400);
            echo json_encode(['error' => 'Member aur Garment details zaroori hain']);
            exit;
        }

        if ($billNumber === '') {
            $cnt = (int)$db->query("SELECT COUNT(*) FROM orders")->fetchColumn();
            $billNumber = (string)(2400 + $cnt);
        } else {
            $chk = $db->prepare("SELECT id FROM orders WHERE bill_number = ?");
            $chk->execute([$billNumber]);
            if ($chk->fetch()) {
                http_response_code(409);
                echo json_encode(['error' => "Bill Number \"$billNumber\" pehle se exist karta hai"]);
                exit;
            }
        }

        $id = generateId();
        $db->prepare("INSERT INTO orders (id, bill_number, member_id, garment_summary, status, total_amount, advance_paid, delivery_date) VALUES (?, ?, ?, ?, 'PENDING', ?, ?, ?)")
           ->execute([$id, $billNumber, $memberId, $garmentSummary, $totalAmount, $advancePaid, $deliveryDate]);

        echo json_encode(['ok' => true, 'id' => $id]);
        exit;
    }

    if ($action === 'update_order_status' && $_SERVER['REQUEST_METHOD'] === 'POST') {
        $input = json_decode(file_get_contents('php://input'), true) ?? $_POST;
        $orderId = trim($input['id'] ?? '');
        $status = strtoupper(trim($input['status'] ?? 'PENDING'));
        $db->prepare("UPDATE orders SET status = ? WHERE id = ?")->execute([$status, $orderId]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(400);
    echo json_encode(['error' => 'Unknown action']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['error' => $e->getMessage()]);
}
