# 如何查看登录对话框的控制台日志

## 问题说明

登录对话框是在一个**独立的窗口**中打开的，它的控制台日志不会显示在主窗口的控制台中。

## 解决方案

### 方法1：在登录对话框中打开开发者工具（推荐）

1. **点击"同步提报"按钮**
   - 会弹出登录对话框

2. **在登录对话框窗口中按 F12**
   - 打开登录对话框的开发者工具
   - 切换到 Console 标签

3. **输入用户名和密码，点击登录**
   - 现在可以看到详细的登录日志了

**预期日志输出**：
```
========== 开始登录流程 ==========
用户名: admin
正在调用 authAPI.login()...
[API Request] POST /api/admin/auth/index/login
[API Request Config] {method: 'POST', headers: {…}, hasBody: true}
[API Response Status] 200 OK
[API Response Headers] {contentType: 'application/json', contentLength: '...'}
========== 登录API返回结果 ==========
result: {success: true, data: {...}, message: '登录成功'}
success: true
data: {token: 'eyJhbGciOiJIUzI1NiIs...', username: 'admin'}
message: 登录成功
✓ 登录成功！
Token: eyJhbGciOiJIUzI1NiIs...
✓ 登录状态已保存
========== 登录流程完成 ==========
```

### 方法2：使用开发模式（更方便）

如果使用开发模式（`npm run dev`），可以在终端看到部分日志：

```bash
# 1. 启动开发服务器
npm run dev

# 2. 在WPS中加载 manifest.dev.xml

# 3. 点击登录
# 终端会显示代理日志：
[Proxy] 请求: POST /api/admin/auth/index/login -> http://127.0.0.1:8000/api/admin/auth/index/login
[Proxy] 响应: 200 /api/admin/auth/index/login
```

### 方法3：在主窗口查看退出登录日志

退出登录的日志会显示在主窗口的控制台中：

1. **在主窗口（WPS Excel）中按 F12**
   - 打开主窗口的开发者工具

2. **点击"退出登录"按钮**
   - 可以看到详细的退出登录日志

**预期日志输出**：
```
========== 开始退出登录流程 ==========
用户名: admin
Token: eyJhbGciOiJIUzI1NiIs...
正在调用 authAPI.logout()...
[API Request] POST /api/admin/auth/index/logout
[API Response Status] 200 OK
========== 退出登录流程完成 ==========
```

## 日志层级说明

### 登录对话框窗口的日志

**位置**：登录对话框窗口的控制台（F12）

**包含**：
- ✅ 登录流程日志
- ✅ API请求/响应日志
- ✅ 登录成功/失败日志
- ✅ Token信息

### 主窗口的日志

**位置**：WPS Excel主窗口的控制台（F12）

**包含**：
- ✅ 退出登录流程日志
- ✅ 同步提报流程日志
- ✅ Ribbon按钮事件日志
- ✅ 其他主窗口操作日志

### 开发服务器终端的日志

**位置**：运行 `npm run dev` 的终端

**包含**：
- ✅ Vite代理日志
- ✅ HTTP请求/响应状态
- ✅ 构建和热重载信息

## 完整的日志查看流程

### 场景1：查看登录日志

```
1. 点击"同步提报"按钮
   ↓
2. 登录对话框弹出
   ↓
3. 在对话框窗口按 F12
   ↓
4. 输入用户名密码，点击登录
   ↓
5. 查看 Console 标签的日志
```

### 场景2：查看退出登录日志

```
1. 在WPS Excel主窗口按 F12
   ↓
2. 点击"退出登录"按钮
   ↓
3. 查看 Console 标签的日志
```

### 场景3：查看完整流程日志

```
1. 启动开发服务器: npm run dev
   ↓
2. 在WPS主窗口按 F12（查看主窗口日志）
   ↓
3. 点击"同步提报"
   ↓
4. 在登录对话框按 F12（查看登录日志）
   ↓
5. 登录成功后，回到主窗口查看后续操作日志
```

## 常见问题

### Q1: 为什么主窗口看不到登录日志？

**原因**：登录对话框是独立窗口，有自己的控制台。

**解决**：在登录对话框窗口中按 F12。

### Q2: 如何同时查看两个窗口的日志？

**方法**：
1. 在主窗口按 F12，打开主窗口控制台
2. 点击登录，在登录对话框按 F12，打开对话框控制台
3. 两个控制台窗口并排放置

### Q3: 开发模式下看不到详细日志？

**检查**：
1. 确认开发服务器正在运行（`npm run dev`）
2. 确认使用的是 `manifest.dev.xml`
3. 在对应的窗口中打开控制台

### Q4: 日志太多，如何过滤？

**方法**：
1. 在控制台的 Filter 输入框中输入关键词
2. 例如：
   - 输入 `登录` 只看登录相关日志
   - 输入 `API` 只看API相关日志
   - 输入 `✓` 只看成功日志
   - 输入 `✗` 只看失败日志

## 调试技巧

### 技巧1：使用日志级别

```javascript
console.log('普通信息')      // 白色
console.info('提示信息')     // 蓝色
console.warn('警告信息')     // 黄色
console.error('错误信息')    // 红色
```

### 技巧2：使用分组日志

```javascript
console.group('登录流程')
console.log('步骤1: 验证输入')
console.log('步骤2: 调用API')
console.log('步骤3: 保存状态')
console.groupEnd()
```

### 技巧3：使用表格显示数据

```javascript
console.table({
  username: 'admin',
  token: 'eyJhbGci...',
  loginTime: '2026-01-28 10:30:00'
})
```

## 总结

**关键点**：
1. ✅ 登录日志在**登录对话框窗口**的控制台
2. ✅ 退出登录日志在**主窗口**的控制台
3. ✅ 代理日志在**开发服务器终端**
4. ✅ 需要在对应的窗口中按 F12 查看

**现在重新加载插件，在登录对话框中按 F12，就能看到详细的登录日志了！** 🎯
