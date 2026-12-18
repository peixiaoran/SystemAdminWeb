<template>
  <div class="auth-page">
    <div class="auth-shell">
      <header class="auth-header">
        <h1 class="auth-title">{{ $t('unlock.title') }}</h1>
        <p class="auth-subtitle">{{ $t('unlock.subtitle') }}</p>
      </header>

      <div class="auth-card">
        <el-form
          ref="unlockFormRef"
          :model="unlockForm"
          :rules="unlockRules"
          class="auth-form unlock-form"
          size="large"
          autocomplete="off"
          @submit.prevent
        >
          <el-form-item prop="userNo">
            <el-input
              v-model="unlockForm.userNo"
              :placeholder="$t('unlock.userNoPlaceholder')"
              :disabled="userNoDisabled || redirectCountdown > 0"
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              data-lpignore="true"
              data-form-type="other"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="unlockForm.password"
              type="password"
              :placeholder="$t('unlock.newPasswordPlaceholder')"
              :disabled="passwordDisabled || redirectCountdown > 0"
              show-password
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              data-lpignore="true"
              data-form-type="other"
            />
          </el-form-item>

          <el-form-item prop="confirmPassword">
            <el-input
              v-model="unlockForm.confirmPassword"
              type="password"
              :placeholder="$t('unlock.confirmPasswordPlaceholder')"
              :disabled="passwordDisabled || redirectCountdown > 0"
              show-password
              autocomplete="off"
              autocapitalize="off"
              autocorrect="off"
              spellcheck="false"
              data-lpignore="true"
              data-form-type="other"
            />
          </el-form-item>

          <el-form-item prop="verificationCode">
            <div class="auth-verification-group">
              <el-input
                v-model="unlockForm.verificationCode"
                :placeholder="$t('unlock.verificationCodePlaceholder')"
                :disabled="redirectCountdown > 0"
                autocomplete="off"
                autocapitalize="off"
                autocorrect="off"
                spellcheck="false"
                data-lpignore="true"
                data-form-type="other"
                @keyup.enter="handleUnlock"
              />
              <el-button
                :loading="sendCodeLoading"
                :disabled="countdown > 0 || redirectCountdown > 0"
                class="auth-send-code-button"
                @click="handleSendCode"
              >
                {{ countdown > 0 ? `${countdown}${$t('common.retryAfterSeconds')}` : $t('unlock.sendCode') }}
              </el-button>
            </div>
          </el-form-item>

          <el-form-item prop="language">
            <el-select
              v-model="unlockForm.language"
              :placeholder="$t('unlock.languagePlaceholder')"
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
              :loading="unlockLoading"
              :disabled="redirectCountdown > 0"
              class="auth-button"
              @click="handleUnlock"
            >
              {{ redirectCountdown > 0 ? `${redirectCountdown}${$t('unlock.redirectCountdownText')}` : $t('unlock.unlockButton') }}
            </el-button>
          </el-form-item>

          <div class="auth-switch">
            <button
              type="button"
              class="auth-link-button"
              :disabled="redirectCountdown > 0"
              @click="handleLogin"
            >
              {{ $t('login.backToLogin') }}
            </button>
          </div>
        </el-form>

        <AuthPrivacyNotice />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { post, isHandled } from '@/utils/request'
import { UNLOCK_SEND_API, UNLOCK_API } from '@/config/api/login/api'
import { useI18n } from 'vue-i18n'
import AuthPrivacyNotice from '@/components/AuthPrivacyNotice.vue'
import '@/assets/styles/auth-page.css'

const { t, locale } = useI18n()
const router = useRouter()
const unlockFormRef = ref(null)

const unlockLoading = ref(false)
const sendCodeLoading = ref(false)
const countdown = ref(0)
const redirectCountdown = ref(0)
const userNoDisabled = ref(false)
const passwordDisabled = ref(false)
let countdownTimer = null
let redirectTimer = null

const unlockForm = reactive({
  userNo: '',
  password: '',
  confirmPassword: '',
  verificationCode: '',
  language: localStorage.getItem('language') || 'zh-CN'
})

onMounted(() => {
  nextTick(() => {
    unlockFormRef.value?.resetFields()
  })
})

onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  if (redirectTimer) {
    clearInterval(redirectTimer)
  }
})

const languages = computed(() => {
  return {
    'zh-CN': t('unlock.languages.zh-CN'),
    'en-US': t('unlock.languages.en-US')
  }
})

// 密码强度验证函数
const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error(t('unlock.newPasswordRequired')))
    return
  }

  // 长度验证：8-16位
  if (value.length < 8 || value.length > 16) {
    callback(new Error(t('unlock.passwordLengthError')))
    return
  }

  // 包含小写字母
  if (!/[a-z]/.test(value)) {
    callback(new Error(t('unlock.passwordLowercaseError')))
    return
  }

  // 包含大写字母
  if (!/[A-Z]/.test(value)) {
    callback(new Error(t('unlock.passwordUppercaseError')))
    return
  }

  // 包含数字
  if (!/[0-9]/.test(value)) {
    callback(new Error(t('unlock.passwordNumberError')))
    return
  }

  // 包含特殊字符
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) {
    callback(new Error(t('unlock.passwordSpecialCharError')))
    return
  }

  callback()
}

// 解锁表单验证规则
const unlockRules = computed(() => {
  return {
    userNo: [
      { required: true, message: t('unlock.userNoRequired'), trigger: 'blur' }
    ],
    password: [
      { validator: validatePassword, trigger: 'blur' }
    ],
    confirmPassword: [
      { required: true, message: t('unlock.confirmPasswordRequired'), trigger: 'blur' },
      {
        validator: (rule, value, callback) => {
          if (value !== unlockForm.password) {
            callback(new Error(t('unlock.passwordMismatch')))
          } else {
            callback()
          }
        },
        trigger: 'blur'
      }
    ],
    verificationCode: [
      { required: true, message: t('unlock.verificationCodeRequired'), trigger: 'blur' }
    ]
  }
})

// 语言切换处理
const handleLanguageChange = (value) => {
  locale.value = value
  localStorage.setItem('language', value)
  document.title = t('common.systemTitle')
}

// 跳转到登录页面
const handleLogin = () => {
  router.push('/login')
}

// 发送验证码
const handleSendCode = () => {
  if (!unlockForm.userNo || !unlockForm.password || !unlockForm.confirmPassword) {
    return
  }

  sendCodeLoading.value = true

  post(
    UNLOCK_SEND_API.UNLOCK_SEND,
    new URLSearchParams({ userNo: String(unlockForm.userNo ?? '').trim() }),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }
  )
    .then(res => {
          // 网络故障/HTTP 状态码错误已在 request.js 内部提示过，直接返回
          if (isHandled(res)) {
            return
          }

          if (res.code === 200) {
            ElMessage({
              message: res.message,
              type: 'success',
              plain: true,
              showClose: true,
            })
            // 禁用用户名输入框
            userNoDisabled.value = true
            startCountdown()
          } else {
            const isWarning = Number(res?.code) === 400
            ElMessage({
              message: res.message,
              type: isWarning ? 'warning' : 'error',
              plain: true,
              showClose: true,
            })
          }
        })
        .catch(error => {
          ElMessage({
            message: error.message || t('unlock.sendCodeFailed'),
            type: 'error',
            plain: true,
            showClose: true,
          })
        })
    .finally(() => {
      sendCodeLoading.value = false
    })
}

// 开始倒计时
const startCountdown = () => {
  countdown.value = 60
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

// 开始跳转倒计时
const startRedirectCountdown = () => {
  redirectCountdown.value = 1
  redirectTimer = setInterval(() => {
    redirectCountdown.value--
    if (redirectCountdown.value <= 0) {
      clearInterval(redirectTimer)
      redirectTimer = null
      router.push('/login')
    }
  }, 1000)
}

// 解锁
const handleUnlock = () => {
  unlockFormRef.value.validate(valid => {
    if (valid) {
      unlockLoading.value = true

      // 保存语言选择到localStorage
      localStorage.setItem('language', unlockForm.language)

      post(UNLOCK_API.UNLOCK, {
        userNo: unlockForm.userNo,
        passWord: unlockForm.password,
        verificationCode: unlockForm.verificationCode
      })
        .then(res => {
          // 网络故障/HTTP 状态码错误已在 request.js 内部提示过，直接返回
          if (isHandled(res)) {
            return
          }

          if (res.code === 200) {
            ElMessage({
              message: res.message,
              type: 'success',
              plain: true,
              showClose: true,
            })
            userNoDisabled.value = true
            passwordDisabled.value = true
            startRedirectCountdown()
          } else {
            ElMessage({
              message: res.message,
              type: Number(res?.code) === 400 ? 'warning' : 'error',
              plain: true,
              showClose: true,
            })
          }
        })
        .catch(error => {
          ElMessage({
            message: error.message || t('unlock.unlockRequestFailed'),
            type: 'error',
            plain: true,
            showClose: true,
          })
        })
        .finally(() => {
          unlockLoading.value = false
        })
    }
  })
}
</script>
