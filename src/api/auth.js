/**
 * 认证相关API
 * 包含登录、退出登录等接口
 */

import request from './request.js'

// API基础URL
// 开发模式：使用相对路径，通过Vite代理转发（避免CORS）
// 生产模式：需要配置后端CORS
const BASE_URL = '/api'

/**
 * 用户登录
 * @param {Object} loginData - 登录数据
 * @param {string} loginData.username - 用户名
 * @param {string} loginData.password - 密码
 * @param {boolean} loginData.captcha - 验证码标识
 * @returns {Promise} 登录结果
 */
export async function login(loginData) {
  const url = `${BASE_URL}/admin/auth/index/login`

  const result = await request.post(url, {
    captcha: true,
    username: loginData.username,
    password: loginData.password
  })

  return result
}

/**
 * 用户退出登录
 * @returns {Promise} 退出登录结果
 */
export async function logout() {
  const url = `${BASE_URL}/admin/auth/index/logout`

  const result = await request.post(url)

  return result
}

/**
 * 获取用户信息
 * @returns {Promise} 用户信息
 */
export async function getUserInfo() {
  const url = `${BASE_URL}/admin/auth/index/userinfo`

  const result = await request.get(url)

  return result
}

/**
 * 刷新token
 * @returns {Promise} 新的token
 */
export async function refreshToken() {
  const url = `${BASE_URL}/admin/auth/index/refresh`

  const result = await request.post(url)

  return result
}

export default {
  login,
  logout,
  getUserInfo,
  refreshToken
}
