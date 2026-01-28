/**
 * 数据同步相关API
 * 包含数据提交等接口
 */

import request from './request.js'

// API基础URL
const BASE_URL = 'http://localhost:8080/api/sync'

/**
 * 提交数据到天玑系统
 * @param {Array} data - 要提交的数据数组
 * @returns {Promise} 提交结果
 */
export async function submitData(data) {
  const url = `${BASE_URL}/submit`

  const requestData = {
    timestamp: new Date().toISOString(),
    dataCount: data.length,
    data: data
  }

  const result = await request.post(url, requestData)

  return result
}

/**
 * 获取同步历史记录
 * @param {Object} params - 查询参数
 * @param {number} params.page - 页码
 * @param {number} params.pageSize - 每页数量
 * @returns {Promise} 历史记录
 */
export async function getSyncHistory(params = {}) {
  const url = `${BASE_URL}/history`

  const result = await request.get(url, {
    page: params.page || 1,
    pageSize: params.pageSize || 10
  })

  return result
}

/**
 * 获取同步状态
 * @param {string} syncId - 同步任务ID
 * @returns {Promise} 同步状态
 */
export async function getSyncStatus(syncId) {
  const url = `${BASE_URL}/status/${syncId}`

  const result = await request.get(url)

  return result
}

/**
 * 取消同步任务
 * @param {string} syncId - 同步任务ID
 * @returns {Promise} 取消结果
 */
export async function cancelSync(syncId) {
  const url = `${BASE_URL}/cancel/${syncId}`

  const result = await request.post(url)

  return result
}

export default {
  submitData,
  getSyncHistory,
  getSyncStatus,
  cancelSync
}
