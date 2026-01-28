# 用户信息保存和管理

## 后端返回的数据结构

根据实际的API响应，后端返回的数据结构如下：

```javascript
{
  code: 200,
  msg: '',
  time: 176959219,
  data: {
    accessToken: "fbf2c1a8-edc1-4248-86a2-affa23b07a22",
    avatar: "http://localhost:8000/static/images/avatar.png",
    department: {...},
    employee_id: 3,
    group_arr: [1],
    group_name_arr: ["超级管理组"],
    id: 3,
    last_login_time: "2026-01-28 17:23:11",
    nickname: "admin",
    refresh_token: "",
    role_id: 1,
    role_name: "超级管理组",
    token: "fbf2c1a8-edc1-4248-86a2-affa23b07a22",
    username: "admin"
  }
}
```

## 保存的用户信息

登录成功后，会保存以下信息到 `PluginStorage`：

### 基本信息

| 键名 | 说明 | 来源 | 示例 |
|------|------|------|------|
| `tianji_logged_in` | 登录状态 | - | `true` |
| `tianji_token` | 访问令牌 | `data.token` 或 `data.accessToken` | `"fbf2c1a8-edc1-4248-86a2-affa23b07a22"` |
| `tianji_username` | 用户名 | `data.username` | `"admin"` |
| `tianji_nickname` | 昵称 | `data.nickname` | `"admin"` |
| `tianji_avatar` | 头像URL | `data.avatar` | `"http://localhost:8000/static/images/avatar.png"` |
| `tianji_user_id` | 用户ID | `data.id` 或 `data.employee_id` | `3` |
| `tianji_role_name` | 角色名称 | `data.role_name` | `"超级管理组"` |
| `tianji_login_time` | 登录时间 | 当前时间 | `"2026-01-28T09:23:11.000Z"` |
| `tianji_user_info` | 完整用户信息 | `JSON.stringify(data)` | `"{...}"` |

## 使用方法

### 获取用户信息

```javascript
// 检查是否已登录
const isLoggedIn = window.Application.PluginStorage.getItem("tianji_logged_in")

if (isLoggedIn) {
  // 获取基本信息
  const token = window.Application.PluginStorage.getItem("tianji_token")
  const username = window.Application.PluginStorage.getItem("tianji_username")
  const nickname = window.Application.PluginStorage.getItem("tianji_nickname")
  const avatar = window.Application.PluginStorage.getItem("tianji_avatar")
  const userId = window.Application.PluginStorage.getItem("tianji_user_id")
  const roleName = window.Application.PluginStorage.getItem("tianji_role_name")

  // 获取完整用户信息
  const userInfoJson = window.Application.PluginStorage.getItem("tianji_user_info")
  const userInfo = JSON.parse(userInfoJson)

  console.log('用户信息:', {
    username,
    nickname,
    avatar,
    userId,
    roleName,
    fullInfo: userInfo
  })
}
```

### 显示用户信息

```javascript
// 获取显示名称（优先使用昵称）
const username = window.Application.PluginStorage.getItem("tianji_username")
const nickname = window.Application.PluginStorage.getItem("tianji_nickname")
const displayName = nickname || username || '未知用户'

// 获取角色名称
const roleName = window.Application.PluginStorage.getItem("tianji_role_name")
const displayRole = roleName || '普通用户'

// 显示欢迎信息
alert(`欢迎，${displayName}！\n您的角色：${displayRole}`)
```

### 在API请求中使用Token

```javascript
// Token会自动从PluginStorage中获取并添加到请求头
// 参见 src/api/request.js 中的 getToken() 函数

function getToken() {
  return window.Application.PluginStorage.getItem('tianji_token') || ''
}

// 在请求中自动添加 Authorization 头
if (token) {
  config.headers['Authorization'] = `Bearer ${token}`
}
```

## 登录流程

### 1. 用户输入用户名和密码

```javascript
// LoginPrompt.vue
const result = await authAPI.login({
  username: this.username,
  password: this.password
})
```

### 2. 后端验证并返回用户信息

```javascript
{
  code: 200,
  data: {
    token: "fbf2c1a8-edc1-4248-86a2-affa23b07a22",
    username: "admin",
    nickname: "admin",
    avatar: "http://localhost:8000/static/images/avatar.png",
    // ... 其他信息
  }
}
```

### 3. 前端保存用户信息

```javascript
// 提取信息
const token = responseData.token || responseData.accessToken
const username = responseData.username
const nickname = responseData.nickname
const avatar = responseData.avatar
const userId = responseData.id || responseData.employee_id
const roleName = responseData.role_name

// 保存到PluginStorage
window.Application.PluginStorage.setItem('tianji_logged_in', true)
window.Application.PluginStorage.setItem('tianji_token', token)
window.Application.PluginStorage.setItem('tianji_username', username)
window.Application.PluginStorage.setItem('tianji_nickname', nickname)
window.Application.PluginStorage.setItem('tianji_avatar', avatar)
window.Application.PluginStorage.setItem('tianji_user_id', userId)
window.Application.PluginStorage.setItem('tianji_role_name', roleName)
window.Application.PluginStorage.setItem('tianji_login_time', new Date().toISOString())
window.Application.PluginStorage.setItem('tianji_user_info', JSON.stringify(responseData))
```

### 4. 显示登录成功

```javascript
this.successMsg = '登录成功！'
console.log('✓ 登录状态已保存')
```

## 退出登录流程

### 1. 确认退出

```javascript
// 获取用户信息
const username = window.Application.PluginStorage.getItem("tianji_username")
const nickname = window.Application.PluginStorage.getItem("tianji_nickname")
const roleName = window.Application.PluginStorage.getItem("tianji_role_name")

// 显示确认对话框
const displayName = nickname || username || '未知'
const displayRole = roleName || '普通用户'

if (confirm(`确定要退出登录吗？\n\n用户名: ${displayName}\n角色: ${displayRole}`)) {
  // 调用退出登录API
  handleLogout(token, username)
}
```

### 2. 调用后端API

```javascript
const result = await authAPI.logout()
```

### 3. 清除本地信息

```javascript
if (result.success) {
  // 清除所有用户信息
  window.Application.PluginStorage.setItem("tianji_logged_in", false)
  window.Application.PluginStorage.setItem("tianji_token", "")
  window.Application.PluginStorage.setItem("tianji_username", "")
  window.Application.PluginStorage.setItem("tianji_nickname", "")
  window.Application.PluginStorage.setItem("tianji_avatar", "")
  window.Application.PluginStorage.setItem("tianji_user_id", "")
  window.Application.PluginStorage.setItem("tianji_role_name", "")
  window.Application.PluginStorage.setItem("tianji_login_time", "")
  window.Application.PluginStorage.setItem("tianji_user_info", "")

  alert("已成功退出登录")
}
```

## 控制台日志

### 登录成功日志

```
========== 开始登录流程 ==========
用户名: admin
正在调用 authAPI.login()...
[API Request] POST /api/admin/auth/index/login
[API Response Status] 200 OK
========== 登录API返回结果 ==========
result: {success: true, data: {...}, message: '请求成功'}
success: true
data: {token: 'fbf2c1a8-edc1-4248-86a2-affa23b07a22', username: 'admin', ...}
message: 请求成功
✓ 登录成功！
提取的数据:
- Token: fbf2c1a8-edc1-4248-86a2-affa23b07a22
- Username: admin
- Nickname: admin
- Avatar: http://localhost:8000/static/images/avatar.png
- UserId: 3
- RoleName: 超级管理组
✓ 登录状态已保存
========== 登录流程完成 ==========
```

### 退出登录日志

```
========== 开始退出登录流程 ==========
用户名: admin
Token: fbf2c1a8-edc1-4248...
正在调用 authAPI.logout()...
[API Request] POST /api/admin/auth/index/logout
[API Response Status] 200 OK
authAPI.logout() 返回结果:
- success: true
- data: {...}
- message: 请求成功
✓ 退出登录API调用成功
✓ 本地登录状态和用户信息已清除
✓ 用户 admin 已退出登录
========== 退出登录流程完成 ==========
```

## 数据持久化

`PluginStorage` 是WPS提供的持久化存储，数据会保存在本地，即使关闭WPS也不会丢失。

### 特点

- ✅ 持久化存储
- ✅ 跨会话保持
- ✅ 只能存储字符串
- ✅ 需要手动清除

### 注意事项

1. **只能存储字符串**
   ```javascript
   // ✅ 正确
   window.Application.PluginStorage.setItem('user_id', '3')
   window.Application.PluginStorage.setItem('user_info', JSON.stringify(userInfo))

   // ❌ 错误（会自动转换为字符串）
   window.Application.PluginStorage.setItem('user_id', 3)
   window.Application.PluginStorage.setItem('user_info', userInfo)
   ```

2. **读取时需要解析**
   ```javascript
   // 读取JSON数据
   const userInfoJson = window.Application.PluginStorage.getItem('tianji_user_info')
   const userInfo = JSON.parse(userInfoJson)

   // 读取布尔值
   const isLoggedIn = window.Application.PluginStorage.getItem('tianji_logged_in')
   // isLoggedIn 是字符串 "true" 或 "false"，需要转换
   if (isLoggedIn === true || isLoggedIn === 'true') {
     // 已登录
   }
   ```

3. **退出登录时必须清除**
   - 否则下次打开WPS时仍然是登录状态
   - 但Token可能已过期

## 安全建议

1. **Token过期处理**
   - 建议在每次API调用时检查Token是否有效
   - 如果Token过期，自动跳转到登录页面

2. **敏感信息保护**
   - Token存储在本地，有一定安全风险
   - 建议设置Token过期时间
   - 退出登录时务必清除所有信息

3. **权限验证**
   - 根据 `role_name` 或 `role_id` 控制功能访问
   - 在后端也要进行权限验证

## 总结

**已实现的功能**：
- ✅ 登录时保存完整的用户信息
- ✅ 支持多种字段（token、username、nickname、avatar等）
- ✅ 退出登录时清除所有用户信息
- ✅ 详细的控制台日志
- ✅ 优雅的错误处理

**用户信息字段**：
- ✅ token（访问令牌）
- ✅ username（用户名）
- ✅ nickname（昵称）
- ✅ avatar（头像）
- ✅ user_id（用户ID）
- ✅ role_name（角色名称）
- ✅ login_time（登录时间）
- ✅ user_info（完整信息JSON）

现在可以在任何地方获取和使用这些用户信息了！🎉
