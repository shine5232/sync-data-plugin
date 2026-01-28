# 🔧 CORS问题根本原因和解决方案

## 问题分析

从您的截图可以看到，请求URL是：
```
http://127.0.0.1:8000/api/admin/auth/index/login
```

这说明前端**直接请求后端**，而不是通过Vite代理。

### 为什么没有走代理？

**原因**：API地址使用了**绝对路径**（`http://127.0.0.1:8000/api`）

```javascript
// ❌ 错误：使用绝对路径
const BASE_URL = 'http://127.0.0.1:8000/api'

// 请求会直接发送到：
// http://127.0.0.1:8000/api/admin/auth/index/login
// 不会经过Vite代理！
```

**正确做法**：使用**相对路径**（`/api`）

```javascript
// ✅ 正确：使用相对路径
const BASE_URL = '/api'

// 请求会发送到：
// http://127.0.0.1:3889/api/admin/auth/index/login
// Vite代理会转发到：
// http://127.0.0.1:8000/api/admin/auth/index/login
```

## 已修复

我已经将 `src/api/auth.js` 中的 `BASE_URL` 改为相对路径：

```javascript
// 修改前
const BASE_URL = 'http://127.0.0.1:8000/api'

// 修改后
const BASE_URL = '/api'
```

## 如何验证修复

### 方法1：使用开发模式（推荐）

```bash
# 1. 启动开发服务器
npm run dev

# 2. 在WPS中加载 manifest.dev.xml

# 3. 点击登录，在登录对话框按F12

# 4. 查看Network标签，请求URL应该是：
#    http://127.0.0.1:3889/api/admin/auth/index/login
#    （注意端口是3889，不是8000）

# 5. 查看终端，应该看到代理日志：
#    [Proxy] 请求: POST /api/admin/auth/index/login -> http://127.0.0.1:8000/api/admin/auth/index/login
#    [Proxy] 响应: 200 /api/admin/auth/index/login
```

### 方法2：检查请求URL

**修复前**（错误）：
```
Request URL: http://127.0.0.1:8000/api/admin/auth/index/login
错误：Access to fetch at 'http://127.0.0.1:8000/...' has been blocked by CORS
```

**修复后**（正确）：
```
Request URL: http://127.0.0.1:3889/api/admin/auth/index/login
成功：通过Vite代理转发，无CORS错误
```

## Vite代理工作流程

```
┌─────────────────────────────────────────────────────────────┐
│ 1. 前端发起请求                                              │
│    fetch('/api/admin/auth/index/login')                     │
│    ↓                                                         │
│    实际请求：http://127.0.0.1:3889/api/admin/auth/index/login│
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 2. Vite代理拦截请求                                          │
│    检测到 /api 开头的请求                                    │
│    根据 vite.config.js 配置转发                              │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 3. 转发到后端                                                │
│    http://127.0.0.1:8000/api/admin/auth/index/login         │
│    （后端不需要配置CORS）                                    │
└─────────────────────────────────────────────────────────────┘
                            ↓
┌─────────────────────────────────────────────────────────────┐
│ 4. 返回响应                                                  │
│    后端 → Vite代理 → 前端                                    │
│    （浏览器认为是同源请求，无CORS检查）                      │
└─────────────────────────────────────────────────────────────┘
```

## 关键配置检查清单

### ✅ 1. API地址必须使用相对路径

```javascript
// src/api/auth.js
const BASE_URL = '/api'  // ✅ 正确
// const BASE_URL = 'http://127.0.0.1:8000/api'  // ❌ 错误
```

### ✅ 2. Vite代理配置正确

```javascript
// vite.config.js
server: {
  port: 3889,
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8000',
      changeOrigin: true,
      secure: false
    }
  }
}
```

### ✅ 3. 使用开发模式

```bash
npm run dev  # ✅ 正确
# npm run build  # ❌ 构建模式代理不工作
```

### ✅ 4. 使用开发版manifest

```xml
<!-- manifest.dev.xml -->
<Uri>http://127.0.0.1:3889/ribbon.xml</Uri>  <!-- ✅ 正确 -->
<!-- <Uri>/ribbon.xml</Uri>  ❌ 错误：相对路径会加载静态文件 -->
```

## 常见错误

### 错误1：使用绝对路径

```javascript
// ❌ 错误
const BASE_URL = 'http://127.0.0.1:8000/api'

// 结果：直接请求后端，不走代理，CORS错误
```

### 错误2：使用构建模式

```bash
# ❌ 错误
npm run build
# 然后在WPS中加载 manifest.xml

# 结果：加载静态文件，代理不工作，CORS错误
```

### 错误3：端口不匹配

```javascript
// vite.config.js
server: {
  port: 3889  // 开发服务器端口
}

// manifest.dev.xml
<Uri>http://127.0.0.1:3888/ribbon.xml</Uri>  // ❌ 端口不匹配

// ✅ 正确
<Uri>http://127.0.0.1:3889/ribbon.xml</Uri>
```

## 完整的开发流程

### 步骤1：确认配置

```bash
# 1. 检查 src/api/auth.js
const BASE_URL = '/api'  # ✅ 相对路径

# 2. 检查 vite.config.js
server: {
  port: 3889,
  proxy: { '/api': { target: 'http://127.0.0.1:8000' } }
}

# 3. 检查 manifest.dev.xml
<Uri>http://127.0.0.1:3889/ribbon.xml</Uri>
```

### 步骤2：启动开发服务器

```bash
cd D:\sync-data-plugin\sync-data-plugin
npm run dev
```

**预期输出**：
```
VITE v5.4.21  ready in 500 ms

➜  Local:   http://127.0.0.1:3889/
➜  Network: http://192.168.1.100:3889/
```

### 步骤3：在WPS中加载插件

在WPS中加载 `manifest.dev.xml`

### 步骤4：测试登录

1. 点击"同步提报"按钮
2. 在登录对话框按 F12
3. 输入用户名密码，点击登录
4. 查看Network标签

**预期结果**：
```
Request URL: http://127.0.0.1:3889/api/admin/auth/index/login
Status: 200 OK
无CORS错误
```

**终端输出**：
```
[Proxy] 请求: POST /api/admin/auth/index/login -> http://127.0.0.1:8000/api/admin/auth/index/login
[Proxy] 响应: 200 /api/admin/auth/index/login
```

## 生产环境怎么办？

开发模式使用Vite代理，生产模式需要配置后端CORS：

### 方案1：环境变量切换

```javascript
// src/api/auth.js
const BASE_URL = import.meta.env.DEV
  ? '/api'  // 开发模式：相对路径，走代理
  : 'http://your-domain.com/api'  // 生产模式：绝对路径，需要后端CORS
```

### 方案2：配置后端CORS

参考之前的文档：
- `CORS_ULTIMATE_SOLUTION.md`
- `BACKEND_CORS_REQUIRED.md`

## 总结

**问题根源**：
- ❌ API地址使用了绝对路径
- ❌ 请求直接发送到后端
- ❌ 不经过Vite代理
- ❌ 触发CORS错误

**解决方案**：
- ✅ 改用相对路径（`/api`）
- ✅ 请求发送到开发服务器
- ✅ 经过Vite代理转发
- ✅ 无CORS错误

**现在重新启动开发服务器，应该不会再有CORS错误了！** 🎉
