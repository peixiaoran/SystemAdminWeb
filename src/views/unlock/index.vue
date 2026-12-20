<template>
  <AuthShell
    :heading="$t('unlock.title')"
    :subtitle="$t('auth.unlockSubtitle')"
    :active-step="2"
  >
    <template #top>
      <el-select
        v-model="unlockForm.language"
        class="auth-lang-select"
        :aria-label="$t('unlock.language')"
        @change="handleLanguageChange"
      >
        <el-option v-for="(label, value) in languages" :key="value" :label="label" :value="value" />
      </el-select>
    </template>

    <el-form
      ref="unlockFormRef"
      :model="unlockForm"
      :rules="unlockRules"
      class="auth-form"
      size="large"
      label-position="top"
      autocomplete="off"
      @submit.prevent
    >
      <el-form-item :label="$t('unlock.userNo')" prop="userNo">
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
        >
          <template #prefix>
            <el-icon><User /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item :label="$t('unlock.newPassword')" prop="password">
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
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>
      <p class="auth-field-hint">{{ $t('auth.passwordRuleHint') }}</p>

      <el-form-item :label="$t('unlock.confirmPassword')" prop="confirmPassword">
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
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item :label="$t('unlock.verificationCode')" prop="verificationCode">
        <div class="auth-code-row">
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
            class="verification-input"
            @keyup.enter="handleUnlock"
          >
            <template #prefix>
              <el-icon><Message /></el-icon>
            </template>
          </el-input>
          <el-button
            :loading="sendCodeLoading"
            :disabled="countdown > 0 || redirectCountdown > 0"
            class="auth-send-code"
            @click="handleSendCode"
          >
            {{ countdown > 0 ? `${countdown}${$t('common.retryAfterSeconds')}` : $t('unlock.sendCode') }}
          </el-button>
        </div>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          :loading="unlockLoading"
          :disabled="redirectCountdown > 0"
          class="auth-submit"
          @click="handleUnlock"
        >
          {{ redirectCountdown > 0 ? `${redirectCountdown}${$t('unlock.redirectCountdownText')}` : $t('unlock.unlockButton') }}
        </el-button>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-link type="info" class="auth-link" :disabled="redirectCountdown > 0" @click="handleLogin">
        {{ $t('login.backToLogin') }}
      </el-link>
    </template>
  </AuthShell>
</template>

<script setup>
import AuthShell from '@/components/AuthShell.vue'
import { ref, reactive, onMounted, computed, nextTick, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { post, isHandled } from '@/utils/request'
import { UNLOCK_SEND_API, UNLOCK_API } from '@/config/api/login/api'
// 人机验证已暂时注释
// import { TURNSTILE_SITE_KEY } from '@/config/api/base'
import { useI18n } from 'vue-i18n'
import { User, Lock, Message } from '@element-plus/icons-vue' // 新增图标引入

const { t, locale } = useI18n()
const router = useRouter()
const unlockFormRef = ref(null)

/* 人机验证已暂时注释
// Cloudflare Turnstile 人机验证：仅保护“发送验证码”按钮，防止被脚本批量刷验证码
const turnstileContainer = ref(null)
const turnstileToken = ref('')
let turnstileWidgetId = null

const mapToTurnstileLanguage = (langValue) => {
  const map = {
    'zh-CN': 'zh-cn',
    'en-US': 'en'
  }
  return map[langValue] || 'auto'
}

const renderTurnstile = () => {
  if (!window.turnstile || !turnstileContainer.value) return

  turnstileWidgetId = window.turnstile.render(turnstileContainer.value, {
    sitekey: TURNSTILE_SITE_KEY,
    theme: 'light',
    size: 'flexible',
    language: mapToTurnstileLanguage(unlockForm.language),
    callback: (token) => {
      turnstileToken.value = token
    },
    'expired-callback': () => {
      turnstileToken.value = ''
    },
    'error-callback': () => {
      turnstileToken.value = ''
    }
  })
}

// api.js 通过 async defer 加载，若脚本已加载（如从登录页跳转过来）直接渲染，
// 否则监听 index.html 内联脚本广播的 turnstile-ready 事件
const waitForTurnstile = () => {
  if (window.turnstile || window.__turnstileReady) {
    renderTurnstile()
    return
  }
  document.addEventListener('turnstile-ready', renderTurnstile, { once: true })
}

const resetTurnstile = () => {
  turnstileToken.value = ''
  if (window.turnstile && turnstileWidgetId !== null) {
    window.turnstile.reset(turnstileWidgetId)
  }
}
*/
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
  language: localStorage.getItem('language') || 'zh-CN' // 从localStorage获取语言设置
})

// 在组件挂载后进行初始化
onMounted(() => {
  // 重置表单验证状态
  nextTick(() => {
    unlockFormRef.value?.resetFields()
  })

  // 渲染 Cloudflare Turnstile 验证组件（暂时关闭）
  // nextTick(() => {
  //   waitForTurnstile()
  // })
})

// 组件卸载时清理定时器
onUnmounted(() => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
  }
  if (redirectTimer) {
    clearInterval(redirectTimer)
  }
  // document.removeEventListener('turnstile-ready', renderTurnstile)
  // if (window.turnstile && turnstileWidgetId !== null) {
  //   window.turnstile.remove(turnstileWidgetId)
  // }
})

// 使用计算属性获取翻译后的选项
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
  // 更新document标题
  document.title = t('common.systemTitle')

  // Turnstile 不支持动态切换语言，需移除后按新语言重新渲染（暂时关闭）
  // if (window.turnstile && turnstileWidgetId !== null) {
  //   window.turnstile.remove(turnstileWidgetId)
  //   turnstileWidgetId = null
  //   turnstileToken.value = ''
  //   nextTick(() => {
  //     renderTurnstile()
  //   })
  // }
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

  // if (!turnstileToken.value) {
  //   ElMessage({
  //     message: t('unlock.turnstileRequired'),
  //     type: 'warning',
  //     plain: true,
  //     showClose: true,
  //   })
  //   return
  // }

  sendCodeLoading.value = true

  post(
    UNLOCK_SEND_API.UNLOCK_SEND,
    new URLSearchParams({ userNo: String(unlockForm.userNo ?? '').trim() /*, turnstileToken: turnstileToken.value */ }),
    {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    }
  )
    .then(res => {
          // 网络故障/HTTP 状态码错误（404/超时等）已在 request.js 内部提示过，这里直接返回，
          // 避免走进下面的 res.code === 200 分支——handled 失败响应里 code 固定为 200 占位，
          // 会被误判为业务成功，弹出一条空文案的“成功”提示
          if (isHandled(res)) {
            // resetTurnstile()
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
            // 发送成功这里先不重置：token 已被后端消费，重新验证也不会立刻用到
            // （60 秒倒计时内按钮本就禁用），此刻刷新只会让用户刚看到成功提示又看见验证码闪一下。
            // 真正需要新 token 的时刻是倒计时结束、按钮重新可点时，见 startCountdown()
            startCountdown()
          } else {
            // 告警类业务码（如参数校验不通过）留给用户改完直接重试即可，不必强制刷新人机验证；
            // 真正的错误（接口异常等）才立即重置，保证下一次点击就是新 token
            const isWarning = Number(res?.code) === 400
            // if (!isWarning) resetTurnstile()
            ElMessage({
              message: res.message,
              type: isWarning ? 'warning' : 'error',
              plain: true,
              showClose: true,
            })
          }
        })
        .catch(error => {
          // resetTurnstile()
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
      // 倒计时结束、“发送验证码”按钮重新可点时才需要新 token，这里再刷新人机验证
      // resetTurnstile()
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
          // 网络故障/HTTP 状态码错误已在 request.js 内部提示过，这里直接返回，不再重复提示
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
            // 禁用返回登录链接
            userNoDisabled.value = true
            passwordDisabled.value = true
            // 开始跳转倒计时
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

