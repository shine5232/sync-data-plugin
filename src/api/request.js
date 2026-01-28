/**
 * API请求配置
 * 统一管理axios实例和请求/响应拦截器
 */

/**
 * 获取认证token
 * @returns {string} token
 */
function getToken() {
  return window.Application?.PluginStorage?.getItem('tianji_token') || ''
}

/**
 * 创建请求配置
 * @param {string} url - 请求URL
 * @param {Object} options - 请求选项
 * @returns {Object} fetch配置对象
 */
function createRequestConfig(url, options = {}) {
  const token = getToken()

  const config = {
    method: options.method || 'GET',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers
    }
  }

  // 如果有token，添加Authorization头
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`
  }

  // 如果有请求体，添加body
  if (options.data) {
    config.body = JSON.stringify(options.data)
  }

  return config
}

/**
 * 统一的请求方法
 * @param {string} url - 请求URL
 * @param {Object} options - 请求选项
 * @returns {Promise} 响应数据
 */
async function request(url, options = {}) {
  const config = createRequestConfig(url, options)

  try {
    const response = await fetch(url, config)

    // 检查HTTP状态码
    if (!response.ok) {
      const errorMsg = `HTTP ${response.status}: ${response.statusText}`
      throw new Error(errorMsg)
    }

    // 获取响应的Content-Type
    const contentType = response.headers.get('content-type')

    // 解析响应
    let data = null

    if (contentType && contentType.includes('application/json')) {
      // 如果是JSON格式，解析JSON
      data = await response.json()
    } else {
      // 如果不是JSON格式，尝试获取文本
      const text = await response.text()

      // 如果文本为空，返回null；否则尝试解析为JSON
      if (text) {
        try {
          data = JSON.parse(text)
        } catch (e) {
          // 如果解析失败，返回原始文本
          data = { message: text }
        }
      }
    }

    // 检查业务状态码
    // 后端返回格式：{ code: 200, msg: '', data: {...} }
    // code === 200 表示业务成功
    const isBusinessSuccess = data && (data.code === 200 || data.code === '200')

    const result = {
      success: isBusinessSuccess,
      data: data?.data || data,  // 提取 data 字段
      message: data?.msg || data?.message || (isBusinessSuccess ? '请求成功' : '请求失败'),
      code: data?.code  // 保留原始code
    }

    return result
  } catch (error) {
    return {
      success: false,
      data: null,
      message: error.message || '请求失败'
    }
  }
}

/**
 * GET请求
 * @param {string} url - 请求URL
 * @param {Object} params - 查询参数
 * @returns {Promise} 响应数据
 */
async function get(url, params = {}) {
  // 构建查询字符串
  const queryString = Object.keys(params)
    .map((key) => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
    .join('&')

  const fullUrl = queryString ? `${url}?${queryString}` : url

  return request(fullUrl, { method: 'GET' })
}

/**
 * POST请求
 * @param {string} url - 请求URL
 * @param {Object} data - 请求数据
 * @returns {Promise} 响应数据
 */
async function post(url, data = {}) {
  return request(url, {
    method: 'POST',
    data: data
  })
}

/**
 * PUT请求
 * @param {string} url - 请求URL
 * @param {Object} data - 请求数据
 * @returns {Promise} 响应数据
 */
async function put(url, data = {}) {
  return request(url, {
    method: 'PUT',
    data: data
  })
}

/**
 * DELETE请求
 * @param {string} url - 请求URL
 * @returns {Promise} 响应数据
 */
async function del(url) {
  return request(url, { method: 'DELETE' })
}

export default {
  request,
  get,
  post,
  put,
  delete: del
}
