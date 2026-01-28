/**
 * API统一入口
 * 导出所有API模块
 */

import authAPI from './auth.js'
import syncAPI from './sync.js'
import request from './request.js'

// 导出所有API
export { authAPI, syncAPI, request }

// 默认导出
export default {
  auth: authAPI,
  sync: syncAPI,
  request: request
}
