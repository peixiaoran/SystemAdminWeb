<template>
  <div class="auth-page">
    <div class="auth-shell">
      <header class="auth-header">
        <h1 class="auth-title">{{ $t('passwordExpiration.title') }}</h1>
        <p class="auth-subtitle">{{ $t('passwordExpiration.subtitle') }}</p>
      </header>

      <div class="auth-card">
        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="auth-form expiration-form"
          size="large"
          autocomplete="off"
          @submit.prevent="handleSubmit"
        >
          <el-form-item prop="userNo">
            <el-input
              v-model="form.userNo"
              :placeholder="$t('passwordExpiration.accountPlaceholder')"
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
              v-model="form.password"
              type="password"
              :placeholder="$t('passwordExpiration.newPasswordPlaceholder')"
              :disabled="formDisabled || redirectCountdown > 0"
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
              v-model="form.confirmPassword"
              type="password"
              :placeholder="$t('passwordExpiration.confirmPasswordPlaceholder')"
              :disabled="formDisabled || redirectCountdown > 0"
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
                v-model="form.verificationCode"
                :placeholder="$t('passwordExpiration.verificationCodePlaceholder')"
                :disabled="formDisabled || redirectCountdown > 0"
                autocomplete="off"
                autocapitalize="off"
                autocorrect="off"
                spellcheck="false"
                data-lpignore="true"
                data-form-type="other"
                @keyup.enter="handleSubmit"
              />
              <el-button
                :loading="sendingCode"
                :disabled="countdown > 0 || redirectCountdown > 0"
                class="auth-send-code-button"
                @click="handleSendCode"
              >
                {{ countdown > 0 ? `${countdown}${$t('common.retryAfterSeconds')}` : $t('passwordExpiration.sendCode') }}
              </el-button>
            </div>
          </el-form-item>

          <el-form-item prop="language">
            <el-select
              v-model="form.language"
              :placeholder="$t('passwordExpiration.languagePlaceholder')"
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
              :loading="submitting"
              :disabled="formDisabled || redirectCountdown > 0"
              class="auth-button"
              @click="handleSubmit"
            >
              {{ redirectCountdown > 0 ? `${redirectCountdown}${$t('passwordExpiration.redirectCountdownText')}` : $t('passwordExpiration.submitButton') }}
            </el-button>
          </el-form-item>

          <div class="auth-switch">
            <button
              type="button"
              class="auth-link-button"
              :disabled="redirectCountdown > 0"
              @click="handleBackToLogin"
            >
              {{ $t('passwordExpiration.backToLogin') }}
            </button>
          </div>
        </el-form>

        <AuthPrivacyNotice />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, nextTick, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { post, isHandled } from '@/utils/request'
import { PWD_EXPIRATION_SEND_API, PWD_EXPIRATION_UPDATE_API } from '@/config/api/login/api'
import AuthPrivacyNotice from '@/components/AuthPrivacyNotice.vue'
import '@/assets/styles/auth-page.css'

const router = useRouter()
const { t, locale } = useI18n()
const formRef = ref()

// 表单数据
const form = reactive({
  userNo: '',
  password: '',
  confirmPassword: '',
  verificationCode: '',
  language: localStorage.getItem('language') || 'zh-CN'
})

// 状态管理
const countdown = ref(0)
const redirectCountdown = ref(0)
const sendingCode = ref(false)
const submitting = ref(false)
const userNoDisabled = ref(false)
const formDisabled = ref(false)
let countdownTimer = null
let redirectTimer = null

onMounted(() => {
  nextTick(() => {
    formRef.value?.resetFields()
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
    'zh-CN': t('passwordExpiration.languages.zh-CN'),
    'en-US': t('passwordExpiration.languages.en-US')
  }
})

// 密码强度验证函数
const validatePassword = (rule, value, callback) => {
  if (!value) {
    callback(new Error(t('passwordExpiration.newPasswordRequired')))
    return
  }

  // 长度验证：8-16位
  if (value.length < 8 || value.length > 16) {
    callback(new Error(t('passwordExpiration.passwordLengthError')))
    return
  }

  // 包含小写字母
  if (!/[a-z]/.test(value)) {
    callback(new Error(t('passwordExpiration.passwordLowercaseError')))
    return
  }

  // 包含大写字母
  if (!/[A-Z]/.test(value)) {
    callback(new Error(t('passwordExpiration.passwordUppercaseError')))
    return
  }

  // 包含数字
  if (!/[0-9]/.test(value)) {
    callback(new Error(t('passwordExpiration.passwordNumberError')))
    return
  }

  // 包含特殊字符
  if (!/[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?]/.test(value)) {
    callback(new Error(t('passwordExpiration.passwordSpecialCharError')))
    return
  }

  callback()
}

// 表单验证规则
const rules = computed(() => ({
  userNo: [
    { required: true, message: t('passwordExpiration.accountRequired'), trigger: 'blur' }
  ],
  password: [
    { validator: validatePassword, trigger: 'blur' }
  ],
  confirmPassword: [
    { required: true, message: t('passwordExpiration.confirmPasswordRequired'), trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value !== form.password) {
          callback(new Error(t('passwordExpiration.passwordMismatch')))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  verificationCode: [
    { required: true, message: t('passwordExpiration.verificationCodeRequired'), trigger: 'blur' }
  ]
}))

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

// 发送验证码
const handleSendCode = async () => {
  if (!form.userNo || !form.password || !form.confirmPassword) {
    return
  }

  try {
    sendingCode.value = true
    // 后端：[FromForm] string userNo — 使用 x-www-form-urlencoded 表单正文
    const res = await post(
      PWD_EXPIRATION_SEND_API.PWD_EXPIRATION_SEND,
      new URLSearchParams({ userNo: String(form.userNo ?? '').trim() }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }
    )

    // 网络故障/HTTP 状态码错误已在 request.js 内部提示过，直接返回
    if (isHandled(res)) {
      return
    }

    if (res && res.code === 200) {
      ElMessage({
        message: res.message,
        type: 'success',
        plain: true,
        showClose: true
      })

      // 禁用账号输入框
      userNoDisabled.value = true
      startCountdown()
    } else {
      const isWarning = Number(res?.code) === 400
      ElMessage({
        message: res.message,
        type: isWarning ? 'warning' : 'error',
        plain: true,
        showClose: true
      })
    }
  } catch {
    ElMessage({
      message: t('passwordExpiration.sendCodeFailed'),
      type: 'error',
      plain: true,
      showClose: true
    })
  } finally {
    sendingCode.value = false
  }
}

// 修改密码
const handleSubmit = async () => {
  // 使用回调方式进行表单验证，避免异常抛出
  formRef.value.validate(async (valid) => {
    if (!valid) {
      return false
    }

    try {
      submitting.value = true
      formDisabled.value = true

      // 后端 UserPwdExpiration：{ userNo, passWord, verificationCode }
      const res = await post(PWD_EXPIRATION_UPDATE_API.PWD_EXPIRATION_UPDATE, {
        userNo: form.userNo,
        passWord: form.password,
        verificationCode: form.verificationCode
      })

      // 网络故障/HTTP 状态码错误已在 request.js 内部提示过，直接复位
      if (isHandled(res)) {
        formDisabled.value = false
        return
      }

      if (res && res.code === 200) {
        ElMessage({
          message: res.message,
          type: 'success',
          plain: true,
          showClose: true
        })

        startRedirectCountdown()
      } else {
        ElMessage({
          message: res.message,
          type: Number(res?.code) === 400 ? 'warning' : 'error',
          plain: true,
          showClose: true
        })
        formDisabled.value = false
      }
    } catch {
      ElMessage({
        message: t('passwordExpiration.submitFailed'),
        type: 'error',
        plain: true,
        showClose: true
      })
      formDisabled.value = false
    } finally {
      submitting.value = false
    }
  })
}

// 语言切换处理
const handleLanguageChange = (value) => {
  locale.value = value
  localStorage.setItem('language', value)
  document.title = t('common.systemTitle')
}

// 返回登录页面
const handleBackToLogin = () => {
  router.push('/login')
}
</script>
