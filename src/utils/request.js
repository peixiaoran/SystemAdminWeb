import axios from 'axios'
import i18n from '@/i18n'
import { ElMessage } from 'element-plus'
import { BASE_API_URL, API_TIMEOUT, REFRESH_TOKEN_API } from '@/config/api/login/api'
import { clearClientSession } from '@/utils/sessionCleanup'

/**
 * post() 错误处理约定：
 * - HTTP 200 + code 200：返回后端原始响应
 * - HTTP 401/403（或仍返回 HTTP 200 但 body.code 为 401/403）：清理会话并跳转 /login、/403；
 *   传 silentAuthError/silentForbiddenError = false 时改为返回 __isHttpError 响应
 *   传 useServerAuthMessage: true 时，401 提示优先使用后端返回的 message
 *   登录/匿名接口传 allowLoginBusinessCodes: true：不触发登出/跳转与 Token 续期，直接返回业务响应
 * - 其余非 2xx 响应：若响应体为 Result 结构（含 code），原样返回业务响应，由页面按 code/message 处理；
 *   否则（非 Result 错误、超时、断网）toast 提示并返回 handled 失败响应
 *   { code: 200, success: false, __handled: true }，页面用 isHandled(res) 判断后直接 return
 * - 真实 401 会先用 RefreshToken 静默续期并重放原请求（skipTokenRefresh: true 可跳过），续期失败才进入 401 分支
 * - 请求被去重取消时 reject，调用方需忽略
 * postBlob() 不走上述约定，任何错误都直接 reject。
 */

// 部署基路径工具（history 模式，生产为 /systemadminweb/，开发为 /）
const APP_BASE_URL = (import.meta.env.BASE_URL || '/').replace(/\/*$/, '/')

const stripAppBase = (pathname) => {
  const base = APP_BASE_URL.replace(/\/$/, '')
  let p = pathname || '/'
  if (base && (p === base || p.startsWith(`${base}/`))) {
    p = p.slice(base.length) || '/'
  }
  return p.startsWith('/') ? p : `/${p}`
}

const buildAppUrl = (routePath) => `${window.location.origin}${APP_BASE_URL}${routePath.replace(/^\//, '')}`

const service = axios.create({
  baseURL: BASE_API_URL,
  timeout: API_TIMEOUT,
  withCredentials: true,
  headers: {
    'X-Requested-With': 'XMLHttpRequest'
  }
})

const DEBOUNCE_DELAY = 100
const TOAST_THROTTLE_MS = 5000

const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'
const FORBIDDEN_MESSAGE_KEY = '__forbidden_message__'
const FORBIDDEN_SOURCE_PATH_KEY = '__forbidden_source_path__'

// 无业务上下文的页面：不作为 403 来源，也不作为登录后回跳目标
const SKIP_TRACK_PATHS = new Set(['/', '/login', '/module-select', '/403', '/404'])
const SKIP_REDIRECT_PATHS = new Set(['/', '/module-select', '/403', '/404', '/unlock', '/password-expiration', '/passkey-bind'])

const pendingRequests = new Map()
const recentToasts = new Map()

let has401ErrorOccurred = false

const t = (key, params) => i18n.global.t(key, params)

const getLanguage = () => localStorage.getItem('language') || 'zh-CN'

const safeSessionSet = (key, value) => {
  try {
    sessionStorage.setItem(key, value)
  } catch {
    // 隐私模式下 sessionStorage 可能不可写，忽略
  }
}

const getRawCurrentPath = () => {
  try {
    return stripAppBase(window.location.pathname)
  } catch {
    return ''
  }
}

const getCurrentRoutePath = () => {
  const current = getRawCurrentPath()
  if (!current.startsWith('/') || SKIP_TRACK_PATHS.has(current)) return ''
  return current
}

const getRedirectPathAfterLogout = () => {
  const current = getRawCurrentPath()
  if (!current.startsWith('/') || current.startsWith('/login') || SKIP_REDIRECT_PATHS.has(current)) return ''
  return current
}

const showToast = (message, type = 'error') => {
  ElMessage({ type, message, duration: 3000, plain: true, showClose: true })
}

// 同一文案在窗口期内只提示一次，不同错误互不遮蔽
const showThrottledToast = (message, type = 'error') => {
  const now = Date.now()
  const last = recentToasts.get(message)
  if (last !== undefined && now - last <= TOAST_THROTTLE_MS) return

  for (const [key, ts] of recentToasts) {
    if (now - ts > TOAST_THROTTLE_MS) recentToasts.delete(key)
  }

  recentToasts.set(message, now)
  showToast(message, type)
}

const isTimeoutError = (error) => {
  if (!error) return false
  if (error.code === 'ECONNABORTED' || error.code === 'TIMEOUT') return true
  const msg = typeof error.message === 'string' ? error.message.toLowerCase() : ''
  return msg.includes('timeout')
}

// URLSearchParams / FormData 的 JSON.stringify 都是 "{}"，必须单独序列化用于请求去重
const serializeBody = (body) => {
  if (body == null) return ''
  if (typeof body === 'string') return body
  if (body instanceof URLSearchParams) return body.toString()
  if (typeof FormData !== 'undefined' && body instanceof FormData) {
    return Array.from(body.entries())
      .map(([key, value]) => (
        typeof File !== 'undefined' && value instanceof File
          ? `${key}:${value.name}:${value.size}:${value.lastModified}`
          : `${key}:${value}`
      ))
      .join('&')
  }
  if (typeof Blob !== 'undefined' && body instanceof Blob) return `blob:${body.size}:${body.type}`
  try {
    return JSON.stringify(body) ?? ''
  } catch {
    return ''
  }
}

const generateRequestKey = ({ method, url, params, data }) =>
  `${method}:${url}:${serializeBody(params)}:${serializeBody(data)}`

const createHandledResponse = ({ success, handled = false }) => ({
  code: 200,
  data: null,
  totalCount: 0,
  message: '',
  success,
  ...(handled ? { __handled: true } : {})
})

const createAuthFailureResponse = (code, message) => ({
  code,
  data: null,
  message,
  success: false,
  __isHttpError: true
})

export const isHandled = (res) => res?.__handled === true

export const isHttpError = (res) => res?.__isHttpError === true

const isResultBody = (data) => {
  if (!data || typeof data !== 'object') return false
  const code = data.code ?? data.Code
  return code !== undefined && code !== null && Number.isFinite(Number(code))
}

const extractHttpErrorMessage = (responseData, fallback) => {
  if (responseData && typeof responseData === 'object') {
    if (responseData.message) return responseData.message

    const errors = responseData.errors
    if (errors && typeof errors === 'object') {
      const firstFieldErrors = Object.values(errors)[0]
      const firstMessage = Array.isArray(firstFieldErrors) ? firstFieldErrors[0] : firstFieldErrors
      if (firstMessage) return firstMessage
    }

    if (responseData.title) return responseData.title
  }

  return fallback
}

// replace + reload，避免跳转后 Pinia 内存态残留
const hardRedirectToLogin = (redirectPath = '') => {
  const redirectQuery = redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : ''
  window.location.replace(buildAppUrl(`login${redirectQuery}`))
  setTimeout(() => {
    try {
      window.location.reload()
    } catch {
      // 忽略
    }
  }, 0)
}

const handleLogout = ({ redirect = true } = {}) => {
  clearClientSession({ keepLanguage: true })
  pendingRequests.clear()
  if (redirect) hardRedirectToLogin(getRedirectPathAfterLogout())
}

const handleUnauthorized = (options = {}, serverMessage = '') => {
  const { silentAuthError = true, disableAutoLogout = false, useServerAuthMessage = false } = options
  const serverMsg = typeof serverMessage === 'string' ? serverMessage.trim() : ''
  const unauthorizedMessage = useServerAuthMessage && serverMsg
    ? serverMsg
    : t('systembasicmgmt.errorHandler.unauthorized')

  // 并发 401 只处理一次
  if (!has401ErrorOccurred) {
    has401ErrorOccurred = true
    if (disableAutoLogout) {
      showToast(unauthorizedMessage, 'warning')
    } else {
      // 由登录页 onMounted 统一弹出，避免跳转前后重复提示
      safeSessionSet(AUTH_EXPIRED_MESSAGE_KEY, unauthorizedMessage)
    }
    handleLogout({ redirect: !disableAutoLogout })
  }

  return silentAuthError === false
    ? createAuthFailureResponse(401, unauthorizedMessage)
    : createHandledResponse({ success: true })
}

const handleForbidden = (error = null, options = {}) => {
  const { silentForbiddenError = true } = options
  const forbiddenMessage = error?.response?.data?.message || t('systembasicmgmt.errorHandler.forbidden')

  if (silentForbiddenError === false) {
    return createAuthFailureResponse(403, forbiddenMessage)
  }

  const currentPath = getCurrentRoutePath()
  if (currentPath) safeSessionSet(FORBIDDEN_SOURCE_PATH_KEY, currentPath)
  // 由 403 页面 onMounted 统一弹出
  safeSessionSet(FORBIDDEN_MESSAGE_KEY, forbiddenMessage)

  window.location.replace(buildAppUrl('403'))

  return createHandledResponse({ success: true })
}

const logApiNotFound = (error, responseData) => {
  const { baseURL = '', url = '', method, data, params } = error?.config || {}
  const separator = baseURL && !baseURL.endsWith('/') && url && !url.startsWith('/') ? '/' : ''
  // eslint-disable-next-line no-console -- 定位后端缺失接口的开发期日志，生产构建由 dropConsole 剥离
  console.error(
    `[API 404] 接口地址不存在: ${String(method || 'post').toUpperCase()} ${baseURL}${separator}${url}`,
    {
      页面路由: getCurrentRoutePath(),
      请求参数: data ?? params,
      响应内容: responseData
    }
  )
}

const handleHttpErrorStatus = (error, options) => {
  const { status, data: responseData } = error.response

  if (status === 401) return handleUnauthorized(options, extractHttpErrorMessage(responseData, ''))
  if (status === 403) return handleForbidden(error, options)

  if (status === 408 || status === 504) {
    showThrottledToast(t('systembasicmgmt.errorHandler.timeout'), 'error')
    return createHandledResponse({ success: false, handled: true })
  }

  if (status === 404) logApiNotFound(error, responseData)

  const isServerFault = status >= 500
  const fallback = isServerFault
    ? t('systembasicmgmt.errorHandler.serverError')
    : t('systembasicmgmt.errorHandler.httpError', { status })

  showThrottledToast(extractHttpErrorMessage(responseData, fallback), isServerFault ? 'error' : 'warning')

  return createHandledResponse({ success: false, handled: true })
}

// ---------------------------------------------------------------------------
// AccessToken 静默续期（RefreshToken 走 HttpOnly Cookie，withCredentials 已全局开启）
// ---------------------------------------------------------------------------

const getResultCode = (response) => Number(response?.code ?? response?.Code)

let isRefreshingToken = false
let refreshWaiters = []

const waitForTokenRefresh = () => new Promise((resolve, reject) => {
  refreshWaiters.push({ resolve, reject })
})

const settleTokenRefreshWaiters = (success) => {
  const waiters = refreshWaiters
  refreshWaiters = []
  waiters.forEach(({ resolve, reject }) => (success ? resolve() : reject()))
}

// RefreshToken 接口失败时返回非 2xx 的 Result（或旧版 HTTP 200 + code 非 200），统一按成功/失败处理
const requestTokenRefresh = () => service({
  url: REFRESH_TOKEN_API.REFRESH_TOKEN,
  method: 'post',
  skipDedupe: true,
  __isRefreshTokenRequest: true
})

// 标记重放请求，防止再次 401 时死循环续期
const retryAfterRefresh = (config) => {
  config.__isRetryAfterRefresh = true
  return service(config)
}

const handleTokenRefresh = async (error) => {
  const originalConfig = error.config
  const shouldAttemptRefresh =
    error.response?.status === 401 &&
    originalConfig &&
    !originalConfig.__isRefreshTokenRequest &&
    !originalConfig.__isRetryAfterRefresh &&
    originalConfig.__skipTokenRefresh !== true

  if (!shouldAttemptRefresh) return Promise.reject(error)

  // 已有刷新在途：排队等待，不重复发起刷新
  if (isRefreshingToken) {
    try {
      await waitForTokenRefresh()
      return retryAfterRefresh(originalConfig)
    } catch {
      return Promise.reject(error)
    }
  }

  isRefreshingToken = true
  try {
    const refreshResult = await requestTokenRefresh()
    isRefreshingToken = false

    if (getResultCode(refreshResult) === 200) {
      settleTokenRefreshWaiters(true)
      return retryAfterRefresh(originalConfig)
    }

    settleTokenRefreshWaiters(false)
    return Promise.reject(error)
  } catch {
    isRefreshingToken = false
    settleTokenRefreshWaiters(false)
    return Promise.reject(error)
  }
}

// ---------------------------------------------------------------------------
// 拦截器
// ---------------------------------------------------------------------------

service.interceptors.request.use(
  (config) => {
    config.headers['Accept-Language'] = getLanguage()

    const source = axios.CancelToken.source()
    config.cancelToken = source.token

    // 文件下载等不参与去重
    if (config.skipDedupe === true) return config

    const requestKey = generateRequestKey(config)
    config.requestKey = requestKey

    const pending = pendingRequests.get(requestKey)
    if (pending) {
      if (Date.now() - pending.timestamp < DEBOUNCE_DELAY) {
        pending.source.cancel('Request superseded by newer request')
      }
      pendingRequests.delete(requestKey)
    }

    pendingRequests.set(requestKey, { source, timestamp: Date.now() })
    return config
  },
  (error) => Promise.reject(error)
)

service.interceptors.response.use(
  (response) => {
    const requestKey = response.config?.requestKey
    if (requestKey) pendingRequests.delete(requestKey)
    return response.config?.rawResponse === true ? response : response.data
  },
  (error) => {
    // 被取消的请求：map 条目已属于更新的请求，此处不能删除
    if (axios.isCancel(error)) return Promise.reject(error)
    const requestKey = error.config?.requestKey
    if (requestKey) pendingRequests.delete(requestKey)
    return handleTokenRefresh(error)
  }
)

// ---------------------------------------------------------------------------
// 对外 API
// ---------------------------------------------------------------------------

export const post = async (url, data, options = {}) => {
  const {
    skipDedupe = false,
    allowLoginBusinessCodes = false,
    skipTokenRefresh = false,
    ...axiosOptions
  } = options

  try {
    const response = await service({
      url,
      method: 'post',
      data,
      skipDedupe,
      ...axiosOptions,
      __skipTokenRefresh: allowLoginBusinessCodes || skipTokenRefresh
    })

    // 兼容仍以 HTTP 200 + body.code 表示会话/权限失效的接口
    if (!allowLoginBusinessCodes) {
      if (response?.code === 401) return handleUnauthorized(options, response?.message)
      if (response?.code === 403) return handleForbidden(null, options)
    }

    return response
  } catch (error) {
    if (axios.isCancel(error)) return Promise.reject(error)

    if (isTimeoutError(error)) {
      showThrottledToast(t('systembasicmgmt.errorHandler.timeout'), 'error')
      return createHandledResponse({ success: false, handled: true })
    }

    if (error?.response) {
      const { status, data: responseData } = error.response
      // 统一结果过滤器开启后业务失败以 HTTP 状态码返回：401/403 走鉴权流程，
      // 登录/匿名接口（allowLoginBusinessCodes）及其余状态码原样返回 Result，页面仍按 code 判断
      if (isResultBody(responseData) && (allowLoginBusinessCodes || (status !== 401 && status !== 403))) {
        return responseData
      }
      return handleHttpErrorStatus(error, options)
    }

    showThrottledToast(t('systembasicmgmt.errorHandler.networkError'), 'error')
    return createHandledResponse({ success: false, handled: true })
  }
}

// 文件下载专用：返回完整响应，失败直接 reject 交给调用方处理
export const postBlob = (url, data, options = {}) =>
  service({
    url,
    method: 'post',
    data,
    responseType: 'blob',
    rawResponse: true,
    skipDedupe: true,
    ...options
  })

export const resetAuthErrorState = () => {
  has401ErrorOccurred = false
  recentToasts.clear()
}

export default service
