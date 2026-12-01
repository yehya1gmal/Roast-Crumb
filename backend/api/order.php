<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
cafe_handle_options();
if ($_SERVER['REQUEST_METHOD'] !== 'POST') cafe_json_response(['success' => false, 'message' => 'Method not allowed'], 405);
$raw = file_get_contents('php://input');
$payload = json_decode($raw ?: '', true);
if (!is_array($payload)) cafe_json_response(['success' => false, 'message' => 'Request body must be valid JSON'], 400);
$customer = $payload['customer'] ?? [];
$items = $payload['items'] ?? [];
$orderType = $payload['orderType'] ?? 'delivery';
if (!is_array($customer) || trim((string)($customer['fullName'] ?? '')) === '') cafe_json_response(['success' => false, 'message' => 'Customer details are required'], 422);
if (!is_array($items) || count($items) === 0) cafe_json_response(['success' => false, 'message' => 'At least one menu item is required'], 422);
if (!in_array($orderType, ['delivery', 'pickup'], true)) cafe_json_response(['success' => false, 'message' => 'Invalid order type'], 422);
$menu = json_decode((string) file_get_contents(CAFE_MENU_FILE), true);
$menuById = [];
foreach (($menu['items'] ?? []) as $item) $menuById[$item['id']] = $item;
$normalizedItems = [];
$subtotal = 0.0;
foreach ($items as $line) {
    $id = (string)($line['id'] ?? ''); $quantity = (int)($line['quantity'] ?? 0);
    if (!isset($menuById[$id]) || $quantity < 1 || $quantity > 50) cafe_json_response(['success' => false, 'message' => 'Invalid menu item or quantity'], 422);
    $item = $menuById[$id]; $lineTotal = round((float)$item['price'] * $quantity, 2); $subtotal += $lineTotal;
    $normalizedItems[] = ['id' => $id, 'name' => $item['name'], 'price' => (float)$item['price'], 'quantity' => $quantity, 'lineTotal' => $lineTotal];
}
$delivery = $orderType === 'delivery' && $subtotal > 0 && $subtotal < 35 ? 3.50 : 0.0;
$order = ['id' => 'RC-' . date('YmdHis') . '-' . bin2hex(random_bytes(3)), 'createdAt' => date(DATE_ATOM), 'customer' => ['fullName' => trim((string)$customer['fullName']), 'phone' => trim((string)($customer['phone'] ?? '')), 'email' => trim((string)($customer['email'] ?? '')), 'address' => trim((string)($customer['address'] ?? '')), 'instructions' => trim((string)($customer['instructions'] ?? ''))], 'orderType' => $orderType, 'payment' => (string)($payload['payment'] ?? 'cash'), 'items' => $normalizedItems, 'totals' => ['subtotal' => round($subtotal, 2), 'delivery' => round($delivery, 2), 'total' => round($subtotal + $delivery, 2)]];
if (!is_dir(CAFE_ORDERS_DIR)) mkdir(CAFE_ORDERS_DIR, 0775, true);
$file = CAFE_ORDERS_DIR . '/' . $order['id'] . '.json';
if (file_put_contents($file, json_encode($order, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES), LOCK_EX) === false) cafe_json_response(['success' => false, 'message' => 'Could not save order'], 500);
cafe_json_response(['success' => true, 'message' => 'Order received', 'orderId' => $order['id'], 'totals' => $order['totals']]);
