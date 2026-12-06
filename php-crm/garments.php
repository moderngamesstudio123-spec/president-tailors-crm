<?php
function getGarmentConfigs(): array {
    return [
        [
            'type' => 'SHIRT',
            'label' => 'Shirt',
            'shortLabel' => 'Shirt',
            'fields' => [
                ['key' => 'length', 'label' => '1. Length', 'placeholder' => '28.5'],
                ['key' => 'shoulder', 'label' => '2. Shoulder', 'placeholder' => '18'],
                ['key' => 'sleeve', 'label' => '3. Sleeve', 'placeholder' => '24.5'],
                ['key' => 'chest', 'label' => '4. Chest', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => '5. Waist', 'placeholder' => '36'],
                ['key' => 'hip', 'label' => '6. Hip', 'placeholder' => '40'],
                ['key' => 'front', 'label' => '7. Front', 'placeholder' => '17.5'],
                ['key' => 'cuff', 'label' => '8. Cuff', 'placeholder' => '9'],
                ['key' => 'collar', 'label' => '9. Collar', 'placeholder' => '15.5'],
                ['key' => 'patti', 'label' => '10. Patti', 'placeholder' => '1.25 / Box'],
                ['key' => 'fit', 'label' => 'Fit Style', 'type' => 'select', 'options' => ['Regular', 'Slim Fit', 'Loose Fit']],
                ['key' => 'pocket', 'label' => 'Pocket', 'type' => 'select', 'options' => ['Single Left', 'Double Pocket', 'No Pocket']],
            ],
        ],
        [
            'type' => 'PANT',
            'label' => 'Pant',
            'shortLabel' => 'Pant',
            'fields' => [
                ['key' => 'length', 'label' => '1. Length', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => '2. Waist (Kamar)', 'placeholder' => '34'],
                ['key' => 'hip', 'label' => '3. Hip', 'placeholder' => '40'],
                ['key' => 'thighs', 'label' => '4. Thighs', 'placeholder' => '24'],
                ['key' => 'knee', 'label' => '5. Knee', 'placeholder' => '17'],
                ['key' => 'bottom', 'label' => '6. Bottom', 'placeholder' => '14.5'],
                ['key' => 'inseam', 'label' => '7. Inside Length (Inseam)', 'placeholder' => '29.5'],
                ['key' => 'pleats', 'label' => 'Pleats', 'type' => 'select', 'options' => ['Flat Front', 'Single Pleat', 'Double Pleat']],
                ['key' => 'pocket', 'label' => 'Side Pocket', 'type' => 'select', 'options' => ['Cross Pocket', 'Straight Pocket', 'Jeans Pocket']],
            ],
        ],
        [
            'type' => 'N_SHIRT',
            'label' => 'N. Shirt',
            'shortLabel' => 'N. Shirt',
            'fields' => [
                ['key' => 'length', 'label' => 'Length', 'placeholder' => '29'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18'],
                ['key' => 'sleeve', 'label' => 'Sleeve', 'placeholder' => '24.5'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => 'Waist', 'placeholder' => '36'],
                ['key' => 'hip', 'label' => 'Hip', 'placeholder' => '40'],
                ['key' => 'front', 'label' => 'Front', 'placeholder' => '17.5'],
                ['key' => 'cuff', 'label' => 'Cuff', 'placeholder' => '9'],
                ['key' => 'collar', 'label' => 'Collar', 'placeholder' => '15.5'],
                ['key' => 'patti', 'label' => 'Patti', 'placeholder' => '1.25'],
            ],
        ],
        [
            'type' => 'PAIJAMA',
            'label' => 'Paijama',
            'shortLabel' => 'Paijama',
            'fields' => [
                ['key' => 'length', 'label' => 'Length', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => 'Waist (Kamar)', 'placeholder' => '36'],
                ['key' => 'hip', 'label' => 'Hip / Seat', 'placeholder' => '42'],
                ['key' => 'thighs', 'label' => 'Thighs', 'placeholder' => '25'],
                ['key' => 'bottom', 'label' => 'Bottom (Mori)', 'placeholder' => '15'],
                ['key' => 'inseam', 'label' => 'Inside Length', 'placeholder' => '29'],
            ],
        ],
        [
            'type' => 'PATHANI',
            'label' => 'Pathani',
            'shortLabel' => 'Pathani',
            'fields' => [
                ['key' => 'length', 'label' => 'Kurta Length', 'placeholder' => '42'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18.5'],
                ['key' => 'sleeve', 'label' => 'Sleeve', 'placeholder' => '25'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '42'],
                ['key' => 'waist', 'label' => 'Waist', 'placeholder' => '38'],
                ['key' => 'hip', 'label' => 'Hip / Daman', 'placeholder' => '43'],
                ['key' => 'collar', 'label' => 'Collar', 'placeholder' => '16'],
                ['key' => 'cuff', 'label' => 'Cuff', 'placeholder' => '9.5'],
                ['key' => 'patti', 'label' => 'Patti', 'placeholder' => '1.5'],
                ['key' => 'salwarLength', 'label' => 'Salwar Length', 'placeholder' => '41'],
                ['key' => 'salwarBottom', 'label' => 'Salwar Mori', 'placeholder' => '16'],
            ],
        ],
        [
            'type' => 'SAFARI',
            'label' => 'Safari',
            'shortLabel' => 'Safari',
            'fields' => [
                ['key' => 'length', 'label' => 'Top Length', 'placeholder' => '29'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18'],
                ['key' => 'sleeve', 'label' => 'Sleeve (Half/Full)', 'placeholder' => '10'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => 'Waist', 'placeholder' => '36'],
                ['key' => 'hip', 'label' => 'Hip', 'placeholder' => '40'],
                ['key' => 'collar', 'label' => 'Collar', 'placeholder' => '15.5'],
                ['key' => 'pantLength', 'label' => 'Pant Length', 'placeholder' => '40'],
                ['key' => 'pantWaist', 'label' => 'Pant Waist', 'placeholder' => '34'],
            ],
        ],
        [
            'type' => 'SUIT',
            'label' => 'Suit',
            'shortLabel' => 'Suit',
            'fields' => [
                ['key' => 'length', 'label' => 'Coat Length', 'placeholder' => '29.5'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18.5'],
                ['key' => 'sleeve', 'label' => 'Sleeve', 'placeholder' => '25'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '41'],
                ['key' => 'waist', 'label' => 'Waist / Stomach', 'placeholder' => '37'],
                ['key' => 'hip', 'label' => 'Hip', 'placeholder' => '41'],
                ['key' => 'halfBack', 'label' => 'Half Back', 'placeholder' => '8.5'],
                ['key' => 'buttons', 'label' => 'Buttons', 'type' => 'select', 'options' => ['2 Button', '1 Button', 'Double Breasted']],
            ],
        ],
        [
            'type' => 'SHERWANI',
            'label' => 'Sherwani',
            'shortLabel' => 'Sherwani',
            'fields' => [
                ['key' => 'length', 'label' => 'Sherwani Length', 'placeholder' => '41'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18.5'],
                ['key' => 'sleeve', 'label' => 'Sleeve', 'placeholder' => '25'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '41'],
                ['key' => 'waist', 'label' => 'Waist', 'placeholder' => '37'],
                ['key' => 'hip', 'label' => 'Hip', 'placeholder' => '42'],
                ['key' => 'collar', 'label' => 'Band Collar', 'placeholder' => '16'],
                ['key' => 'churidarLength', 'label' => 'Churidar / Pant Length', 'placeholder' => '44'],
            ],
        ],
        [
            'type' => 'CUSTOM',
            'label' => 'Extra Work / Custom',
            'shortLabel' => 'Other',
            'fields' => [
                ['key' => 'itemName', 'label' => 'Garment Name', 'placeholder' => 'Waistcoat / Modi Jacket'],
                ['key' => 'length', 'label' => 'Length', 'placeholder' => '28'],
                ['key' => 'shoulder', 'label' => 'Shoulder', 'placeholder' => '18'],
                ['key' => 'sleeve', 'label' => 'Sleeve', 'placeholder' => '24'],
                ['key' => 'chest', 'label' => 'Chest', 'placeholder' => '40'],
                ['key' => 'waist', 'label' => 'Waist', 'placeholder' => '36'],
                ['key' => 'extra', 'label' => 'Extra Details', 'placeholder' => 'Neck 15.5, Hip 41...'],
            ],
        ],
    ];
}

function getOrderStatuses(): array {
    return [
        ['value' => 'PENDING', 'label' => 'Pending', 'color' => 'bg-amber-100 text-amber-800 border-amber-200'],
        ['value' => 'CUTTING', 'label' => 'Cutting', 'color' => 'bg-sky-100 text-sky-800 border-sky-200'],
        ['value' => 'STITCHING', 'label' => 'Stitching', 'color' => 'bg-indigo-100 text-indigo-800 border-indigo-200'],
        ['value' => 'READY', 'label' => 'Ready', 'color' => 'bg-emerald-100 text-emerald-800 border-emerald-200'],
        ['value' => 'DELIVERED', 'label' => 'Delivered', 'color' => 'bg-slate-100 text-slate-700 border-slate-200'],
    ];
}

function buildWhatsAppBillUrl(array $bill): string {
    $digits = preg_replace('/\D/', '', $bill['phone'] ?? '');
    $waPhone = strlen($digits) === 10 ? '91' . $digits : $digits;

    $orderDate = date('d M Y', strtotime($bill['created_at']));
    $delDate = !empty($bill['delivery_date']) ? date('d M Y', strtotime($bill['delivery_date'])) : 'To be confirmed';

    $total = $bill['total_amount'] !== null ? (float)$bill['total_amount'] : null;
    $adv = $bill['advance_paid'] !== null ? (float)$bill['advance_paid'] : 0;
    $bal = $total !== null ? max(0, $total - $adv) : null;

    $lines = [
        '*' . SHOP_NAME . '*',
        SHOP_TAGLINE,
        SHOP_ADDRESS,
        'Ph: ' . SHOP_PHONE,
        '',
        !empty($bill['bill_number']) ? '*Bill No:* #' . $bill['bill_number'] : '*Bill Receipt*',
        '*Customer:* ' . $bill['customer_name'] . (!empty($bill['serial_number']) ? ' (Serial #' . $bill['serial_number'] . ')' : ''),
        '*Date:* ' . $orderDate,
        '*Delivery Date:* ' . $delDate,
        '*Particulars:* ' . $bill['garment_summary'],
        '',
    ];
    if ($total !== null) {
        $lines[] = '*Total:* ₹' . $total;
        $lines[] = '*Advance:* ₹' . $adv;
        $lines[] = '*Balance:* ₹' . $bal;
    }
    $lines[] = '*Status:* ' . $bill['status'];
    $lines[] = '';
    $lines[] = 'Note: If delivery is not taken within 30 days we are not responsible. Sunday Holiday.';
    $lines[] = 'Thank you!';

    return 'https://wa.me/' . $waPhone . '?text=' . rawurlencode(implode("\n", $lines));
}
