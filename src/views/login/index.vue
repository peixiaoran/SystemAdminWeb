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

          <el-form-item prop="language">
            <el-select
              v-model="loginForm.language"
              :placeholder="$t('login.languagePlaceholder')"
              class="language-select"
              popper-class="auth-select-dropdown"
              @change="handleLanguageChange"
            >
              <el-option v-for="(label, value) in languages" :key="value" :label="label" :value="value" />
            </el-select>
          </el-form-item>

          <el-form-item class="auth-button-item">
            <el-button
              type="primary"
              :loading="loading"
              :disabled="loading || !loginForm.loginNo || !loginForm.password"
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
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { post, resetAuthErrorState, isHandled } from '@/utils/request'
import { LOGIN_API } from '@/config/api/login/api'
import { useUserStore } from '@/stores/user'
import { useI18n } from 'vue-i18n'
import { detectBrowserLanguage } from '@/utils/browserLanguage'
import AuthPrivacyNotice from '@/components/AuthPrivacyNotice.vue'
import '@/assets/styles/auth-page.css'

const { t, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const loginFormRef = ref(null)
const loading = ref(false)
const credentialInputsReadonly = ref(true)
const loginNoFieldName = `login_no_${Date.now()}`
const passwordFieldName = `login_pwd_${Date.now()}`

// 与 request.js 保持一致：401 整页刷新后在登录页补弹“登录已过期”提示
const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'

const loginForm = reactive({
  loginNo: '',
  password: '',
  language: localStorage.getItem('language') || detectBrowserLanguage() // 优先用户已选语言，否则按浏览器语言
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
    // ignore
  }

  // 重置表单验证状态
  nextTick(() => {
    loginFormRef.value?.resetFields()
  })
})

// 使用计算属性获取翻译后的选项
const languages = computed(() => {
  return {
    'zh-CN': t('login.languages.zh-CN'),
    'en-US': t('login.languages.en-US')
  }
})

// 语言切换处理
const handleLanguageChange = (value) => {
  locale.value = value
  localStorage.setItem('language', value)
  // 更新document标题
  document.title = t('common.systemTitle')
}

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

const handleLogin = () => {
  if (!loginForm.loginNo || !loginForm.password) return

  loading.value = true

  // 保存语言选择到localStorage
  localStorage.setItem('language', loginForm.language)

  // 使用封装的post方法，它会使用环境变量中的API基础URL
  post(
    LOGIN_API.USER_LOGIN,
    {
      loginNo: loginForm.loginNo,
      password: loginForm.password
    },
    { allowLoginBusinessCodes: true }
  ).then(res => {
      // 网络故障/超时等已在 request.js 内部提示过，这里直接复位，不做任何跳转
      if (isHandled(res)) {
        loading.value = false
        return
      }

      const businessMsg = res?.message ?? ''
      if (res.code === 200) {
        const submittedLoginNo = loginForm.loginNo
        loginForm.loginNo = ''
        loginForm.password = ''
        applyLoginSuccess(res?.data, submittedLoginNo)
        loading.value = false
      } else if (res.code === 406) {
        // 账号不存在（UserNotFound）：留在登录页重试
        ElMessage({
          message: businessMsg,
          type: 'error',
          plain: true,
          showClose: true
        })
        loading.value = false
      } else if (res.code === 401 || res.code === 402) {
        // 冻结：即将跳转解锁页
        ElMessage({
          message: businessMsg,
          type: 'warning',
          plain: true,
          showClose: true,
          duration: 3000
        })
        setTimeout(() => {
          router.push('/unlock')
        }, 1500)
      } else if (res.code === 403) {
        // 密码错误：留在登录页重试
        ElMessage({
          message: businessMsg,
          type: 'error',
          plain: true,
          showClose: true
        })
        loading.value = false
      } else if (res.code === 405) {
        // 密码过期：即将跳转密码过期页
        ElMessage({
          message: businessMsg,
          type: 'warning',
          plain: true,
          showClose: true,
          duration: 3000
        })
        setTimeout(() => {
          router.push('/password-expiration')
        }, 1500)
      } else {
        // 其它未知业务错误：留在登录页重试
        ElMessage({
          message: businessMsg,
          type: 'error',
          plain: true,
          showClose: true
        })
        loading.value = false
      }
    })
    .catch(() => {
      // 业务码与 401/403/网络错误均由 post 内部统一处理；此处仅兜底提示并复位 loading
      ElMessage({
        message: t('login.loginFailedTip'),
        type: 'error',
        plain: true,
        showClose: true,
      })
      loading.value = false
    })
}
</script>
