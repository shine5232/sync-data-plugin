<?php
/**
 * 后端CORS配置示例（PHP）
 *
 * 将此代码添加到您的后端API文件的最开头
 * 位置：logout接口文件的第一行
 */

// ============================================
// CORS配置 - 开始
// ============================================

// 允许的前端源（根据实际情况修改）
$allowed_origins = [
    'http://127.0.0.1:3889',
    'http://localhost:3889',
    'http://127.0.0.1',
    'http://localhost'
];

// 获取请求来源
$origin = isset($_SERVER['HTTP_ORIGIN']) ? $_SERVER['HTTP_ORIGIN'] : '';

// 检查来源是否在允许列表中
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    // 如果是开发环境，可以允许所有来源（不推荐生产环境）
    // header('Access-Control-Allow-Origin: *');

    // 生产环境建议明确指定
    header('Access-Control-Allow-Origin: http://127.0.0.1:3889');
}

// 允许的HTTP方法
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// 允许的请求头
header('Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With');

// 允许携带凭证（Cookie、Authorization头）
header('Access-Control-Allow-Credentials: true');

// 预检请求的缓存时间（秒）
header('Access-Control-Max-Age: 86400'); // 24小时

// 处理OPTIONS预检请求
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    // 预检请求直接返回200，不执行后续逻辑
    http_response_code(200);
    exit();
}

// ============================================
// CORS配置 - 结束
// ============================================

// 下面是您原有的退出登录逻辑
// ...

?>
