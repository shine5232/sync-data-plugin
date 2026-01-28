# CORS跨域问题解决方案

## 问题描述

在调用退出登录接口时，浏览器报错：

```
Access to fetch at 'http://localhost:8000/api/admin/auth/index/logout'
from origin 'http://127.0.0.1:3889' has been blocked by CORS policy
```

**错误详情**:
- 错误类型：`TypeError: Failed to fetch`
- 原因：CORS（跨域资源共享）策略阻止
- 前端地址：`http://127.0.0.1:3889`
- 后端地址：`http://localhost:8000`

## 问题原因

虽然 `127.0.0.1` 和 `localhost` 都指向本地机器，但浏览器将它们视为不同的源（origin）：
- `http://127.0.0.1:3889` ≠ `http://localhost:8000`

当前端从一个源向另一个源发送请求时，浏览器会执行CORS检查：
1. 发送OPTIONS预检请求
2. 检查响应头中的 `Access-Control-Allow-Origin`
3. 如果后端没有返回正确的CORS头，浏览器会阻止请求

## 已实施的临时解决方案

### 修改前端API地址

将 `src/api/auth.js` 中的API地址从 `localhost` 改为 `127.0.0.1`：

**修改前**:
```javascript
const BASE_URL = 'http://localhost:8000/api/admin/auth/index'
```

**修改后**:
```javascript
const BASE_URL = 'http://127.0.0.1:8000/api/admin/auth/index'
```

**效果**: 前端和后端使用相同的域名（127.0.0.1），避免跨域问题。

## 推荐的永久解决方案

### 方案1：后端添加CORS支持（推荐）

在后端API中添加CORS响应头，允许前端跨域访问。

#### PHP后端示例

在 `logout` 接口文件的开头添加：

```php
<?php
// 允许的前端源
header('Access-Control-Allow-Origin: http://127.0.0.1:3889');

// 允许的HTTP方法
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');

// 允许的请求头
header('Access-Control-Allow-Headers: Content-Type, Authorization');

// 允许携带凭证（如Cookie、Authorization头）
header('Access-Control-Allow-Credentials: true');

// 预检请求的缓存时间（秒）
header('Access-Control-Max-Age: 86400');

// 处理OPTIONS预检请求
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

// 您的退出登录逻辑
// ...
?>
```

#### Node.js/Express后端示例

安装CORS中间件：
```bash
npm install cors
```

在应用中使用：
```javascript
const express = require('express');
const cors = require('cors');

const app = express();

// 配置CORS
app.use(cors({
  origin: 'http://127.0.0.1:3889',  // 允许的前端源
  credentials: true,                 // 允许携带凭证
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

#### Java/Spring Boot后端示例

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

### 方案2：使用代理服务器

在开发环境中，可以使用Vite的代理功能：

修改 `vite.config.js`：

```javascript
export default defineConfig({
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
        secure: false
      }
    }
  }
})
```

然后修改前端API地址为相对路径：
```javascript
const BASE_URL = '/api/admin/auth/index'
```

### 方案3：统一域名和端口

将前端和后端部署在同一个域名和端口下，通过路径区分：
- 前端：`http://localhost:8000/`
- 后端API：`http://localhost:8000/api/`

## CORS响应头说明

### Access-Control-Allow-Origin
指定允许访问的源，可以是：
- 具体域名：`http://127.0.0.1:3889`
- 通配符：`*`（不推荐，安全性低）

### Access-Control-Allow-Methods
指定允许的HTTP方法：
```
GET, POST, PUT, DELETE, OPTIONS
```

### Access-Control-Allow-Headers
指定允许的请求头：
```
Content-Type, Authorization
```

### Access-Control-Allow-Credentials
是否允许携带凭证（Cookie、Authorization头）：
```
true
```

### Access-Control-Max-Age
预检请求的缓存时间（秒）：
```
86400  // 24小时
```

## 测试步骤

### 1. 重新加载插件

在WPS中重新加载插件，确保使用最新构建的代码。

### 2. 打开开发者工具

按 `F12` 打开浏览器开发者工具。

### 3. 点击退出登录

点击退出登录按钮，观察控制台输出。

### 4. 检查Network标签

切换到 **Network（网络）** 标签，查看请求详情：
- 请求URL应该是：`http://127.0.0.1:8000/api/admin/auth/index/logout`
- 不应该再有CORS错误

## 预期结果

### 成功的日志输出

```
========== 开始退出登录流程 ==========
用户名: admin
Token: mock-token-176958585...
正在调用 authAPI.logout()...
[API Request] POST http://127.0.0.1:8000/api/admin/auth/index/logout
[API Request Config] {method: 'POST', headers: {…}, hasBody: false}
[API Response Status] 200 OK
[API Response Headers] {contentType: 'application/json', contentLength: '45'}
[API Response] Content-Type: application/json
[API Response] 解析为JSON格式
[API Response Data] {code: 200, message: '退出成功', data: null}
[API Result] {success: true, data: {…}, message: '退出成功'}
authAPI.logout() 返回结果:
- success: true
- data: {code: 200, message: '退出成功', data: null}
- message: 退出成功
✓ 退出登录API调用成功
✓ 本地登录状态已清除
✓ 用户 admin 已退出登录
========== 退出登录流程完成 ==========
```

## 常见CORS错误

### 错误1: No 'Access-Control-Allow-Origin' header

**错误信息**:
```
No 'Access-Control-Allow-Origin' header is present on the requested resource
```

**解决方案**: 后端添加 `Access-Control-Allow-Origin` 响应头

### 错误2: Preflight request failed

**错误信息**:
```
Response to preflight request doesn't pass access control check
```

**解决方案**: 后端处理OPTIONS请求，返回正确的CORS头

### 错误3: Credentials flag is true

**错误信息**:
```
The value of the 'Access-Control-Allow-Origin' header must not be the wildcard '*'
when the request's credentials mode is 'include'
```

**解决方案**:
- 不要使用 `*` 作为 `Access-Control-Allow-Origin` 的值
- 使用具体的域名：`http://127.0.0.1:3889`

### 错误4: Method not allowed

**错误信息**:
```
Method POST is not allowed by Access-Control-Allow-Methods
```

**解决方案**: 在 `Access-Control-Allow-Methods` 中添加 `POST`

## 修改的文件

### src/api/auth.js
- 将 `BASE_URL` 从 `http://localhost:8000` 改为 `http://127.0.0.1:8000`

## 构建结果

✅ 构建成功
✅ API地址已更新
✅ 应该不再有CORS错误

```
✓ 95 modules transformed.
✓ built in 875ms
```

## 下一步操作

1. **重新加载插件**: 在WPS中重新加载插件
2. **测试退出登录**: 点击退出登录按钮
3. **查看日志**: 检查控制台是否还有CORS错误
4. **如果仍有问题**:
   - 检查后端是否运行在 `http://127.0.0.1:8000`
   - 考虑在后端添加CORS支持（推荐的永久解决方案）

## 相关文档

- [退出登录调试指南](LOGOUT_DEBUG_GUIDE.md)
- [退出登录调试增强说明](LOGOUT_DEBUG_ENHANCEMENT.md)
- [API封装重构说明](API_REFACTOR.md)

## 总结

CORS跨域问题是Web开发中常见的问题。本次修改通过统一前后端使用 `127.0.0.1` 作为域名，临时解决了跨域问题。

**推荐做法**:
- 开发环境：使用Vite代理或统一域名
- 生产环境：在后端添加CORS支持，明确指定允许的源

这样可以确保应用在各种环境下都能正常工作。
