<?php
declare(strict_types=1);
require_once __DIR__ . '/../config.php';
cafe_handle_options();
if ($_SERVER['REQUEST_METHOD'] !== 'GET') cafe_json_response(['success' => false, 'message' => 'Method not allowed'], 405);
$contents = file_get_contents(CAFE_MENU_FILE);
if ($contents === false) cafe_json_response(['success' => false, 'message' => 'Menu data unavailable'], 500);
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: ' . CAFE_ALLOWED_ORIGIN);
echo $contents;
