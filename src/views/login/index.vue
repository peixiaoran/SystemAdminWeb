<template>
  <AuthShell
    :heading="$t('login.loginButton')"
    :subtitle="$t('auth.loginSubtitle')"
    :active-step="1"
  >
    <template #top>
      <el-select
        v-model="loginForm.language"
        class="auth-lang-select"
        :aria-label="$t('login.language')"
        @change="handleLanguageChange"
      >
        <el-option v-for="(label, value) in languages" :key="value" :label="label" :value="value" />
      </el-select>
    </template>

    <el-form
      ref="loginFormRef"
      :model="loginForm"
      class="auth-form"
      size="large"
      label-position="top"
      autocomplete="new-password"
      @submit.prevent
    >
      <el-form-item :label="$t('login.username')" prop="loginNo">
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
        >
          <template #prefix>
            <el-icon><User /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item :label="$t('login.password')" prop="password">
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
        >
          <template #prefix>
            <el-icon><Lock /></el-icon>
          </template>
        </el-input>
      </el-form-item>

      <el-form-item>
        <el-button
          type="primary"
          :loading="loading"
          :disabled="loading || !loginForm.loginNo || !loginForm.password"
          class="auth-submit"
          @click="handleLogin"
        >
          {{ $t('login.loginButton') }}
        </el-button>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-link type="info" class="auth-link" :disabled="loading" @click="handleUnlockAccount">
        {{ $t('login.unlockAccount') }}
      </el-link>
    </template>
  </AuthShell>
</template>

<script setup>
import AuthShell from '@/components/AuthShell.vue'
import { ref, reactive, onMounted, computed, nextTick } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { post, resetAuthErrorState, isHandled } from '@/utils/request'
import { LOGIN_API } from '@/config/api/login/api'
// 人机验证已暂时注释
// import { TURNSTILE_SITE_KEY } from '@/config/api/base'
import { useUserStore } from '@/stores/user'
import { useI18n } from 'vue-i18n'
import { detectBrowserLanguage } from '@/utils/browserLanguage'
import { User, Lock } from '@element-plus/icons-vue'

const { t, locale } = useI18n()
const router = useRouter()
const route = useRoute()
const loginFormRef = ref(null)
const loading = ref(false)
const credentialInputsReadonly = ref(true)
const loginNoFieldName = `login_no_${Date.now()}`
const passwordFieldName = `login_pwd_${Date.now()}`

/* 人机验证已暂时注释
// Cloudflare Turnstile 人机验证（站点密钥来自环境变量，见 src/config/api/base.js）
const turnstileContainer = ref(null)
const turnstileToken = ref('')
let turnstileWidgetId = null

// 将项目语言代码映射为 Turnstile 支持的语言代码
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
    language: mapToTurnstileLanguage(loginForm.language),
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

// api.js 通过 async defer 加载，挂载时可能尚未就绪。
// index.html 里的内联脚本已经在 api.js 之前同步注册好了 window.onTurnstileScriptLoad
// （必须那么早注册——Turnstile 加载完成的瞬间就会去找它，晚了会报错且不重试），
// 这里只需要监听它广播的 turnstile-ready 事件，比轮询 window.turnstile 更快也更省资源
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

// 与 request.js 保持一致：401 整页刷新后在登录页补弹“登录已过期”提示
const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'

// 移除了动态字段名生成逻辑，简化防自动填充机制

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

  // 渲染 Cloudflare Turnstile 验证组件（暂时关闭）
  // nextTick(() => {
  //   waitForTurnstile()
  // })
})

// onBeforeUnmount(() => {
//   document.removeEventListener('turnstile-ready', renderTurnstile)
//   if (window.turnstile && turnstileWidgetId !== null) {
//     window.turnstile.remove(turnstileWidgetId)
//   }
// })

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

// 跳转到解锁页面
const handleUnlockAccount = () => {
  router.push('/unlock')
}

// 移除了复杂的输入框焦点处理逻辑，简化用户输入体验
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
      // turnstileToken: turnstileToken.value
    },
    { allowLoginBusinessCodes: true }
  ).then(res => {
      // 网络故障/超时等已在 request.js 内部提示过，这里直接复位，不做任何跳转
      if (isHandled(res)) {
        // 会重新回到登录表单等待用户重试，token 已被消费，必须换新的
        // resetTurnstile()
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
        // 账号不存在（UserNotFound）：留在登录页重试，token 已被消费，换新的
        // resetTurnstile()
        ElMessage({
          message: businessMsg,
          type: 'error',
          plain: true,
          showClose: true
        })
        loading.value = false
      } else if (res.code === 401 || res.code === 402) {
        // 冻结：即将跳转解锁页，不会留在登录页重试，无需刷新人机验证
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
        // 密码错误：留在登录页重试，token 已被消费，换新的
        // resetTurnstile()
        ElMessage({
          message: businessMsg,
          type: 'error',
          plain: true,
          showClose: true
        })
        loading.value = false
      } else if (res.code === 405) {
        // 密码过期：即将跳转密码过期页，不会留在登录页重试，无需刷新人机验证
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
        // 其它未知业务错误：留在登录页重试，token 已被消费，换新的
        // resetTurnstile()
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
      // resetTurnstile()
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

