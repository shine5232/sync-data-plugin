# Vite代理解决CORS问题

## 为什么可以使用Vite代理？

您说得对！**Vite代理确实可以解决CORS问题**。

### 工作原理

```
前端 (127.0.0.1:3889)
    ↓ 请求 /api/xxx
Vite代理服务器
    ↓ 转发到 127.0.0.1:8000/api/xxx
后端 (127.0.0.1:8000)
```

**关键点**：
- 前端请求的是同源地址（127.0.0.1:3889）
- Vite代理服务器转发请求到后端
- 浏览器不会检测到跨域

## 两种运行模式

### 1. 开发模式（推荐用于开发）

```bash
npm run dev
```

**特点**：
- ✅ Vite代理工作
- ✅ 自动解决CORS问题
- ✅ 热重载
- ✅ 无需配置后端CORS

**访问方式**：
- 在浏览器中访问：`http://127.0.0.1:3889`
- WPS插件可以加载开发服务器

### 2. 生产模式（用于部署）

```bash
npm run build
```

**特点**：
- ❌ Vite代理不工作
- ❌ 需要配置后端CORS
- ✅ 生成优化的静态文件
- ✅ 性能更好

## 配置说明

### vite.config.js 配置

```javascript
server: {
  host: '0.0.0.0',
  port: 3889,
  proxy: {
    '/api': {
      target: 'http://127.0.0.1:8000',  // 后端地址
      changeOrigin: true,                // 改变请求源
      secure: false,                     // 允许https
      // 如果需要重写路径，取消下面的注释
      // rewrite: (path) => path.replace(/^\/api/, ''),
    }
  }
}
```

### API地址配置

**开发模式**使用相对路径：

```javascript
// src/api/auth.js
const BASE_URL = '/api'  // 相对路径，会被Vite代理

// 实际请求：
// 前端：http://127.0.0.1:3889/api/admin/auth/index/logout
// 代理到：http://127.0.0.1:8000/api/admin/auth/index/logout
```

## 如何在WPS中使用开发模式

### 方法1：修改manifest.xml（推荐）

创建一个开发版的manifest文件：

**manifest.dev.xml**：
```xml
<?xml version="1.0" encoding="UTF-8"?>
<JsPlugin>
  <ApiVersion>1.0.0</ApiVersion>
  <Name>HelloEt-Dev</Name>
  <Description>开发模式</Description>
  <Ribbon>
    <Uri>http://127.0.0.1:3889/ribbon.xml</Uri>
  </Ribbon>
  <Functions>
    <Uri>http://127.0.0.1:3889/functions.json</Uri>
    <Namespace>HelloEt</Namespace>
  </Functions>
</JsPlugin>
```

**使用步骤**：
1. 运行 `npm run dev`
2. 在WPS中加载 `manifest.dev.xml`
3. 享受热重载和无CORS问题的开发体验

### 方法2：使用构建模式 + 后端CORS

如果必须使用构建后的文件：

1. 运行 `npm run build`
2. 配置后端CORS（参考之前的文档）
3. 在WPS中加载 `manifest.xml`

## 推荐的开发流程

### 开发阶段

```bash
# 1. 启动开发服务器
npm run dev

# 2. 在WPS中加载开发版manifest
# 使用 manifest.dev.xml

# 3. 开发和调试
# - 修改代码自动热重载
# - 无CORS问题
# - 可以看到详细的代理日志
```

### 测试阶段

```bash
# 1. 构建生产版本
npm run build

# 2. 配置后端CORS
# 参考 CORS_ULTIMATE_SOLUTION.md

# 3. 在WPS中加载生产版manifest
# 使用 manifest.xml

# 4. 测试所有功能
```

### 部署阶段

```bash
# 1. 确保后端CORS配置正确
# 2. 构建生产版本
npm run build

# 3. 部署dist目录
# 4. 使用生产版manifest.xml
```

## 对比：Vite代理 vs 后端CORS

### Vite代理（开发模式）

**优点**：
- ✅ 无需配置后端
- ✅ 开发体验好
- ✅ 热重载
- ✅ 详细的代理日志

**缺点**：
- ❌ 只能在开发模式使用
- ❌ 需要运行开发服务器
- ❌ 不适合生产环境

### 后端CORS（生产模式）

**优点**：
- ✅ 适合生产环境
- ✅ 性能更好
- ✅ 不需要额外服务器

**缺点**：
- ❌ 需要配置后端
- ❌ 配置可能复杂
- ❌ 需要后端开发人员配合

## 最佳实践

### 推荐方案：两者结合

1. **开发时**：使用Vite代理
   ```bash
   npm run dev
   # 使用 manifest.dev.xml
   ```

2. **生产时**：配置后端CORS
   ```bash
   npm run build
   # 配置后端CORS
   # 使用 manifest.xml
   ```

### 为什么之前说Vite代理不工作？

我之前的理解有误。实际上：

1. **如果WPS加载开发服务器** → Vite代理可以工作 ✅
2. **如果WPS加载静态文件** → Vite代理不工作 ❌

关键在于**WPS如何加载插件**：
- 如果manifest.xml中的URI指向开发服务器 → 可以使用代理
- 如果manifest.xml中的URI是相对路径 → 必须配置后端CORS

## 立即尝试

### 步骤1：启动开发服务器

```bash
cd D:\sync-data-plugin\sync-data-plugin
npm run dev
```

### 步骤2：创建开发版manifest

创建 `manifest.dev.xml`：
```xml
<?xml version="1.0" encoding="UTF-8"?>
<JsPlugin>
  <ApiVersion>1.0.0</ApiVersion>
  <Name>HelloEt-Dev</Name>
  <Description>开发模式</Description>
  <Ribbon>
    <Uri>http://127.0.0.1:3889/ribbon.xml</Uri>
  </Ribbon>
  <Functions>
    <Uri>http://127.0.0.1:3889/functions.json</Uri>
    <Namespace>HelloEt</Namespace>
  </Functions>
</JsPlugin>
```

### 步骤3：在WPS中加载

在WPS中加载 `manifest.dev.xml`，现在应该没有CORS问题了！

## 总结

**您的建议是正确的！** ✅

- Vite代理**可以**解决CORS问题
- 适合开发阶段使用
- 生产环境仍需配置后端CORS

感谢您的提醒，这确实是一个更好的开发方案！🎉
