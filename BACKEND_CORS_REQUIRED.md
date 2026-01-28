# 后端CORS配置必须指南

## 问题确认

经过调试，确认问题是：**后端服务器没有返回CORS响应头**

### 错误信息
```
Access to fetch at 'http://127.0.0.1:8000/api/admin/auth/index/logout'
from origin 'http://127.0.0.1:3889' has been blocked by CORS policy
```

### 为什么前端无法解决

1. **WPS插件的特殊性**：
   - WPS插件加载的是 `dist/` 目录下的静态HTML文件
   - 不是通过开发服务器运行
   - 无法使用Vite代理等前端解决方案

2. **浏览器安全策略**：
   - 浏览器强制执行同源策略（Same-Origin Policy）
   - 跨域请求必须由服务器端明确允许
   - 前端无法绕过这个限制

## 必须的解决方案：配置后端CORS

### 步骤1：找到后端logout接口文件

您的后端logout接口地址是：
```
http://127.0.0.1:8000/api/admin/auth/index/logout
```

请找到对应的后端文件（可能是PHP、Node.js、Java等）

### 步骤2：添加CORS响应头

#### 方案A：PHP后端（推荐）

在logout接口文件的**最开头**添加以下代码：

```php
<?php
// ============ CORS配置 - 必须放在文件最开头 ============

// 允许的前端源
header('Access-Control-Allow-Origin: http://127.0.0.1:3889');

// 允许的HTTP方法
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// 允许的请求头
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// 允许携带凭证
header('Access-Control-Allow-Credentials: true');

// 处理OPTIONS预检请求
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// ============ CORS配置结束 ============

// 下面是您原有的退出登录逻辑
// ...
?>
```

#### 方案B：PHP全局配置（推荐用于所有接口）

如果您使用的是框架，可以在入口文件或中间件中统一配置：

**Laravel示例**：
```php
// app/Http/Middleware/Cors.php
namespace App\Http\Middleware;

use Closure;

class Cors
{
    public function handle($request, Closure $next)
    {
        return $next($request)
            ->header('Access-Control-Allow-Origin', 'http://127.0.0.1:3889')
            ->header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
            ->header('Access-Control-Allow-Headers', 'Content-Type, Authorization')
            ->header('Access-Control-Allow-Credentials', 'true');
    }
}
```

然后在 `app/Http/Kernel.php` 中注册中间件。

**ThinkPHP示例**：
```php
// application/http/middleware/Cors.php
namespace app\http\middleware;

class Cors
{
    public function handle($request, \Closure $next)
    {
        header('Access-Control-Allow-Origin: http://127.0.0.1:3889');
        header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
        header('Access-Control-Allow-Headers: Content-Type, Authorization');
        header('Access-Control-Allow-Credentials: true');

        if ($request->method() == 'OPTIONS') {
            return response('', 200);
        }

        return $next($request);
    }
}
```

#### 方案C：Node.js/Express后端

```javascript
const express = require('express');
const cors = require('cors');

const app = express();

// 配置CORS
app.use(cors({
  origin: 'http://127.0.0.1:3889',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 或者针对特定路由
app.post('/api/admin/auth/index/logout', cors({
  origin: 'http://127.0.0.1:3889',
  credentials: true
}), (req, res) => {
  // 退出登录逻辑
});
```

#### 方案D：Java/Spring Boot后端

```java
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.CorsRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CorsConfig implements WebMvcConfigurer {
    @Override
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
                .allowedOrigins("http://127.0.0.1:3889")
                .allowedMethods("GET", "POST", "PUT", "DELETE", "OPTIONS")
                .allowedHeaders("Content-Type", "Authorization")
                .allowCredentials(true)
                .maxAge(3600);
    }
}
```

#### 方案E：Nginx反向代理

如果您使用Nginx作为反向代理，可以在Nginx配置中添加：

```nginx
location /api/ {
    # 后端服务器地址
    proxy_pass http://127.0.0.1:8000;

    # CORS配置
    add_header 'Access-Control-Allow-Origin' 'http://127.0.0.1:3889' always;
    add_header 'Access-Control-Allow-Methods' 'GET, POST, PUT, DELETE, OPTIONS' always;
    add_header 'Access-Control-Allow-Headers' 'Content-Type, Authorization' always;
    add_header 'Access-Control-Allow-Credentials' 'true' always;

    # 处理OPTIONS请求
    if ($request_method = 'OPTIONS') {
        return 204;
    }
}
```

### 步骤3：重启后端服务

配置完成后，重启您的后端服务器。

### 步骤4：测试

1. 重新加载WPS插件
2. 点击退出登录按钮
3. 查看浏览器控制台（F12）

**预期结果**：
- 不再有CORS错误
- 看到成功的日志输出
- 退出登录成功

## 验证CORS配置是否生效

### 方法1：查看浏览器Network标签

1. 打开浏览器开发者工具（F12）
2. 切换到 **Network（网络）** 标签
3. 点击退出登录按钮
4. 找到 `logout` 请求
5. 查看 **Response Headers（响应头）**

**应该看到**：
```
Access-Control-Allow-Origin: http://127.0.0.1:3889
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Allow-Credentials: true
```

### 方法2：使用curl测试

```bash
# 测试OPTIONS预检请求
curl -X OPTIONS http://127.0.0.1:8000/api/admin/auth/index/logout \
  -H "Origin: http://127.0.0.1:3889" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type, Authorization" \
  -v

# 应该返回200状态码和CORS响应头
```

## 常见问题

### Q1: 添加了CORS配置，但还是报错

**可能原因**：
1. 后端服务没有重启
2. CORS代码位置不对（必须在文件最开头）
3. 响应头被其他代码覆盖
4. OPTIONS请求没有正确处理

**解决方法**：
- 重启后端服务
- 确保CORS代码在文件最开头
- 检查是否有其他地方设置了响应头
- 确保OPTIONS请求返回200状态码

### Q2: 允许所有来源可以吗？

**不推荐**：
```php
// 不推荐：安全性低
header('Access-Control-Allow-Origin: *');
```

**推荐**：
```php
// 推荐：明确指定允许的源
header('Access-Control-Allow-Origin: http://127.0.0.1:3889');
```

### Q3: 生产环境怎么配置？

生产环境应该使用实际的域名：

```php
// 开发环境
header('Access-Control-Allow-Origin: http://127.0.0.1:3889');

// 生产环境
header('Access-Control-Allow-Origin: https://your-domain.com');
```

或者动态判断：

```php
$allowed_origins = [
    'http://127.0.0.1:3889',  // 开发环境
    'https://your-domain.com'  // 生产环境
];

$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
if (in_array($origin, $allowed_origins)) {
    header("Access-Control-Allow-Origin: $origin");
}
```

## 提供的示例文件

项目中已创建 `backend-cors-example.php` 文件，包含完整的PHP CORS配置示例。

## 总结

**关键点**：
1. ✅ CORS问题**必须**在后端解决
2. ✅ 前端已经做了所有能做的优化
3. ✅ 后端需要添加CORS响应头
4. ✅ 配置完成后重启后端服务

**下一步**：
1. 根据您的后端语言/框架选择对应的配置方案
2. 在后端添加CORS配置
3. 重启后端服务
4. 测试退出登录功能

如果您不确定如何配置后端，请告诉我您使用的是什么后端框架（如Laravel、ThinkPHP、Express等），我可以提供更具体的配置指导。
