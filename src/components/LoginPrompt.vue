<template>
  <div class="login-prompt">
    <div class="icon">⚠️</div>
    <h2>请先登录天玑系统</h2>
    <p>您需要先登录天玑系统才能进行数据同步操作。</p>

    <a-form :model="formState" layout="vertical" @finish="handleLogin">
      <a-form-item label="用户名" name="username" :rules="[{ required: true, message: '请输入用户名' }]">
        <a-input v-model:value="formState.username" placeholder="请输入用户名" @pressEnter="handleLogin" />
      </a-form-item>

      <a-form-item label="密码" name="password" :rules="[{ required: true, message: '请输入密码' }]">
        <a-input-password v-model:value="formState.password" placeholder="请输入密码" @pressEnter="handleLogin" />
      </a-form-item>

      <a-form-item>
        <a-space style="width: 100%">
          <a-button type="primary" html-type="submit" :loading="loading" style="flex: 1">
            登录
          </a-button>
          <a-button @click="handleCancel" :disabled="loading" style="flex: 1">
            取消
          </a-button>
        </a-space>
      </a-form-item>
    </a-form>

    <a-alert v-if="errorMsg" :message="errorMsg" type="error" show-icon closable @close="errorMsg = ''" style="margin-top: 15px" />
    <a-alert v-if="successMsg" :message="successMsg" type="success" show-icon closable @close="successMsg = ''" style="margin-top: 15px" />
  </div>
</template>

<script>
import { reactive, ref } from 'vue'
import { authAPI } from '../api/index.js'

export default {
  name: 'LoginPrompt',
  setup() {
    const formState = reactive({
      username: '',
      password: ''
    })
    const errorMsg = ref('')
    const successMsg = ref('')
    const loading = ref(false)

    const handleLogin = async () => {
      // 清除之前的消息
      errorMsg.value = ''
      successMsg.value = ''

      // 验证输入
      if (!formState.username || !formState.password) {
        errorMsg.value = '请输入用户名和密码'
        return
      }

      loading.value = true

      try {
        // 调用登录API
        const result = await authAPI.login({
          username: formState.username,
          password: formState.password
        })

        if (result.success && result.data) {
          // 从返回数据中提取信息
          const responseData = result.data
          const token = responseData.token || responseData.accessToken || 'mock-token'
          const username = responseData.username || formState.username
          const avatar = responseData.avatar || ''
          const userId = responseData.id || responseData.employee_id || ''
          const nickname = responseData.nickname || username
          const roleName = responseData.role_name || ''

          // 保存登录状态和用户信息到PluginStorage
          window.Application.PluginStorage.setItem('tianji_logged_in', true)
          window.Application.PluginStorage.setItem('tianji_token', token)
          window.Application.PluginStorage.setItem('tianji_username', username)
          window.Application.PluginStorage.setItem('tianji_nickname', nickname)
          window.Application.PluginStorage.setItem('tianji_avatar', avatar)
          window.Application.PluginStorage.setItem('tianji_user_id', userId)
          window.Application.PluginStorage.setItem('tianji_role_name', roleName)
          window.Application.PluginStorage.setItem('tianji_login_time', new Date().toISOString())

          // 保存完整的用户信息（JSON格式）
          window.Application.PluginStorage.setItem('tianji_user_info', JSON.stringify(responseData))

          successMsg.value = '登录成功！'

          // 延迟关闭对话框，让用户看到成功消息
          setTimeout(() => {
            window.close()
          }, 1000)
        } else {
          throw new Error(result.message || '登录失败')
        }
      } catch (error) {
        errorMsg.value = '登录失败：' + error.message
      } finally {
        loading.value = false
      }
    }

    const handleCancel = () => {
      window.close()
    }

    return {
      formState,
      errorMsg,
      successMsg,
      loading,
      handleLogin,
      handleCancel
    }
  }
}
</script>

<style scoped>
.login-prompt {
  padding: 15px 25px;
  font-family: 'Microsoft YaHei', Arial, sans-serif;
  max-width: 400px;
  margin: 0 auto;
  background: #f5f5f5;
  min-height: 84vh;
}

.icon {
  font-size: 28px;
  text-align: center;
  margin-bottom: 8px;
  margin-top: 5px;
}

h2 {
  color: #333;
  text-align: center;
  margin-bottom: 6px;
  font-size: 18px;
}

p {
  color: #666;
  text-align: center;
  margin-bottom: 15px;
  line-height: 1.4;
  font-size: 12px;
}
</style>
