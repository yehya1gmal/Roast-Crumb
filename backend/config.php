<?php
declare(strict_types=1);

const CAFE_ALLOWED_ORIGIN = '*';
const CAFE_MENU_FILE = __DIR__ . '/data/menu.json';
const CAFE_ORDERS_DIR = __DIR__ . '/data/orders';

function cafe_json_response(array $payload, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    header('Access-Control-Allow-Origin: ' . CAFE_ALLOWED_ORIGIN);
    header('Access-Control-Allow-Headers: Content-Type');
    header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
    echo json_encode($payload, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
    exit;
}

function cafe_handle_options(): void {
    if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') cafe_json_response(['success' => true]);
}
