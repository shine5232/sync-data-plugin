<?php
/**
 * CORS测试文件
 *
 * 使用方法：
 * 1. 将此文件保存为 test-logout.php
 * 2. 放到后端服务器的 public 目录
 * 3. 访问：http://127.0.0.1:8000/test-logout.php
 * 4. 如果这个文件能正常工作，说明CORS配置正确
 */

// ============================================
// CORS配置 - 必须在任何输出之前
// ============================================

// 处理OPTIONS预检请求
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    header('Access-Control-Allow-Origin: http://127.0.0.1:3889');
    header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
    header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
    header('Access-Control-Allow-Credentials: true');
    header('Access-Control-Max-Age: 86400');
    http_response_code(200);
    exit();
}

// 对于所有其他请求，也设置CORS头
header('Access-Control-Allow-Origin: http://127.0.0.1:3889');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');
header('Access-Control-Allow-Credentials: true');
header('Content-Type: application/json; charset=utf-8');

// ============================================
// 模拟退出登录逻辑
// ============================================

// 获取请求方法
$method = $_SERVER['REQUEST_METHOD'];

// 获取Authorization头
$authHeader = isset($_SERVER['HTTP_AUTHORIZATION']) ? $_SERVER['HTTP_AUTHORIZATION'] : '';

// 记录请求信息（用于调试）
$requestInfo = [
    'method' => $method,
    'time' => date('Y-m-d H:i:s'),
    'authorization' => $authHeader ? substr($authHeader, 0, 30) . '...' : '(无)',
    'origin' => isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '(无)'
];

// 返回成功响应
$response = [
    'code' => 200,
    'message' => '退出登录成功（测试）',
    'data' => null,
    'debug' => [
        'cors_configured' => true,
        'request_info' => $requestInfo,
        'note' => '如果您能看到这个响应，说明CORS配置正确！'
    ]
];

echo json_encode($response, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
?>
