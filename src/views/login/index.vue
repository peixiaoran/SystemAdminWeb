<template>
  <div class="auth-page">
    <div class="auth-shell">
      <header class="auth-header">
        <h1 class="auth-title">{{ $t('login.title') }}</h1>
        <p class="auth-subtitle">{{ $t('login.subtitle') }}</p>
      </header>

      <div class="auth-card">
        <el-form
          ref="loginFormRef"
          :model="loginForm"
          class="auth-form login-form"
          size="large"
          autocomplete="new-password"
          @submit.prevent
        >
          <el-form-item prop="loginNo">
            <el-input
              v-model="loginForm.loginNo"
              :placeholder="$t('login.usernamePlaceholder')"
              :name="loginNoFieldName"
              :readonly="credentialInputsReadonly"
              autocomplete="new-password"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              @mousedown="enableCredentialInputs"
              @touchstart="enableCredentialInputs"
              @focus="enableCredentialInputs"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="loginForm.password"
              type="password"
              :placeholder="$t('login.passwordPlaceholder')"
              show-password
              :name="passwordFieldName"
              :readonly="credentialInputsReadonly"
              autocomplete="new-password"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              data-lpignore="true"
              data-1p-ignore="true"
              data-form-type="other"
              @mousedown="enableCredentialInputs"
              @touchstart="enableCredentialInputs"
              @focus="enableCredentialInputs"
              @keyup.enter="handleLogin"
            />
          </el-form-item>

          <el-form-item class="auth-button-item">
            <el-button
              type="primary"
              :loading="loading"
              class="auth-button"
              @click="handleLogin"
            >
              {{ $t('login.loginButton') }}
            </el-button>
          </el-form-item>
        </el-form>

        <AuthPrivacyNotice />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, reportError } from '@/utils/message'
import { post, resetAuthErrorState } from '@/utils/request'
import { LOGIN_API } from '@/config/api/login/api'
import { useUserStore } from '@/stores/user'
import { useI18n } from 'vue-i18n'
import AuthPrivacyNotice from '@/components/AuthPrivacyNotice.vue'
import '@/assets/styles/auth-page.css'

const { t, locale } = useI18n()
const browserLanguage = (navigator.languages?.[0] || navigator.language || '').trim()
locale.value = /^zh(?:[-_]|$)/i.test(browserLanguage) ? 'zh-CN' : 'en-US'
localStorage.setItem('language', locale.value)
document.title = t('common.systemTitle')
const router = useRouter()
const route = useRoute()
const loginFormRef = ref(null)
const loading = ref(false)
const credentialInputsReadonly = ref(true)
const loginNoFieldName = `login_no_${Date.now()}`
const passwordFieldName = `login_pwd_${Date.now()}`

const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'

const loginForm = reactive({
  loginNo: '',
  password: ''
})

// 在组件挂载后进行初始化
onMounted(() => {
  // 如果是 401 导致的登出跳转，这里补弹一次提示，保证用户看得到
  try {
    const msg = sessionStorage.getItem(AUTH_EXPIRED_MESSAGE_KEY)
    if (msg) {
      sessionStorage.removeItem(AUTH_EXPIRED_MESSAGE_KEY)
      ElMessage({
        type: 'warning',
        message: msg,
        duration: 3000,
        plain: true,
        showClose: true
      })
    }
  } catch {
  }

  // 重置表单验证状态
  nextTick(() => {
    loginFormRef.value?.resetFields()
  })
})

const enableCredentialInputs = () => {
  credentialInputsReadonly.value = false
}

/**
 * 登录成功后的公共处理：保存用户信息、更新登录状态、跳转
 * @param {object} data 登录接口返回的 data
 * @param {string} fallbackLoginNo 接口未返回登录账号时的兜底值
 */
const applyLoginSuccess = (data, fallbackLoginNo = '') => {
  resetAuthErrorState()
  // 设置标题
  document.title = t('common.systemTitle')
  // 获取用户store
  const userStore = useUserStore()

  // Cookie(HttpOnly) 模式：登录成功后由后端写入 Cookie，前端不再接收/保存 token
  // 仍保存必要的用户信息用于前端展示与路由守卫（loginNo/userId）
  userStore.setUserInfo({
    userId: data?.userId || '',
    userNameCn: data?.userNameCn || '',
    userNameEn: data?.userNameEn || '',
    loginNo: data?.loginNo || fallbackLoginNo || data?.userNo || '',
    avatar: data?.avatarAddress || data?.AvatarAddress || ''
  })

  // 企业标准：优先按 ?redirect= 回跳，否则去模块选择页
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : ''
  if (redirect && redirect.startsWith('/')) {
    router.replace(redirect)
  } else {
    router.replace('/module-select')
  }
}

const handleLogin = async () => {
  if (loading.value || !loginForm.loginNo || !loginForm.password) return
  loading.value = true
  try {
    const res = await post(LOGIN_API.USER_LOGIN, {
      loginNo: loginForm.loginNo,
      password: loginForm.password
    }, { allowLoginBusinessCodes: true })
    const submittedLoginNo = loginForm.loginNo
    loginForm.loginNo = ''
    loginForm.password = ''
    applyLoginSuccess(res.data, submittedLoginNo)
  } catch (error) {
    reportError(error)
    if (error.code === 401 || error.code === 402) {
      setTimeout(() => router.push('/unlock'), 1500)
    }
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.auth-form :deep(.el-input__wrapper),
.auth-form :deep(.el-select__wrapper) {
  border-radius: 10px;
}

.auth-form :deep(.auth-button.el-button) {
  border-radius: 10px;
}
</style>
