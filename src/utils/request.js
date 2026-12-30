import axios from 'axios'
import i18n from '@/i18n'
import { ElMessage, reportError } from '@/utils/message'
import { BASE_API_URL, API_TIMEOUT, LOGOUT_API, REFRESH_TOKEN_API } from '@/config/api/login/api'
import { clearClientSession } from '@/utils/sessionCleanup'

/** 成功返回数据；失败统一提示并抛出异常，请求取消不提示。 */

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

const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'
const FORBIDDEN_MESSAGE_KEY = '__forbidden_message__'
const FORBIDDEN_SOURCE_PATH_KEY = '__forbidden_source_path__'

// 无业务上下文的页面：不作为 403 来源，也不作为登录后回跳目标
const SKIP_TRACK_PATHS = new Set(['/', '/login', '/module-select', '/403', '/404'])
const SKIP_REDIRECT_PATHS = new Set(['/', '/module-select', '/403', '/404', '/unlock'])

const pendingRequests = new Map()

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

const isTimeoutError = (error) => {
  if (!error) return false
  if (['ECONNABORTED', 'ETIMEDOUT', 'TIMEOUT'].includes(error.code)) return true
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

export class RequestError extends Error {
  constructor(message, { code, status, data, response, cause, silent = false } = {}) {
    super(message, { cause })
    this.name = 'RequestError'
    this.code = code
    this.status = status
    this.data = data
    this.response = response
    this.silent = silent
  }
}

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

const hardRedirectToLogin = (redirectPath = '') => {
  const redirectQuery = redirectPath ? `?redirect=${encodeURIComponent(redirectPath)}` : ''
  window.location.replace(buildAppUrl(`login${redirectQuery}`))
}

const handleLogout = ({ redirect = true } = {}) => {
  clearClientSession({ keepLanguage: true })
  pendingRequests.clear()
  if (redirect) hardRedirectToLogin(getRedirectPathAfterLogout())
}

const handleUnauthorized = (options = {}, serverMessage = '') => {
  const { disableAutoLogout = false, useServerAuthMessage = false } = options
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
}

const handleForbidden = (error = null, options = {}) => {
  const { silentForbiddenError = true } = options
  const forbiddenMessage = error?.response?.data?.message || t('systembasicmgmt.errorHandler.forbidden')

  if (silentForbiddenError === false) {
    return false
  }

  const currentPath = getCurrentRoutePath()
  if (currentPath) safeSessionSet(FORBIDDEN_SOURCE_PATH_KEY, currentPath)
  // 由 403 页面 onMounted 统一弹出
  safeSessionSet(FORBIDDEN_MESSAGE_KEY, forbiddenMessage)

  window.location.replace(buildAppUrl('403'))

  return true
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

// 下载失败的响应也可能是 JSON Blob。
const readErrorData = async (data) => {
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    try { return JSON.parse(await data.text()) } catch { return null }
  }
  return data
}

const rejectRequest = async (cause, options = {}) => {
  if (cause instanceof RequestError) throw cause
  if (options.__isRefreshTokenRequest) throw cause
  if (axios.isCancel(cause)) {
    throw new RequestError('', { code: 'ERR_CANCELED', cause, silent: true })
  }

  const response = cause.response
  const data = await readErrorData(response?.data)
  const status = response?.status
  const code = isResultBody(data) ? Number(data.code ?? data.Code) : status
  const timeout = isTimeoutError(cause) || status === 408 || status === 504
  const fallback = timeout
    ? t('systembasicmgmt.errorHandler.timeout')
    : !response
      ? t('systembasicmgmt.errorHandler.networkError')
      : status >= 500
        ? t('systembasicmgmt.errorHandler.serverError')
        : t('systembasicmgmt.errorHandler.httpError', { status: code || status })
  const message = timeout ? fallback : extractHttpErrorMessage(data, fallback)
  const error = new RequestError(message, { code, status, data, response, cause })

  if (!signingOut && !options.allowLoginBusinessCodes) {
    if (status === 401 || code === 401) {
      handleUnauthorized(options, message)
      error.silent = true
    } else if (status === 403 || code === 403) {
      error.silent = handleForbidden({ response: { data } }, options)
    }
  }
  if (status === 404) logApiNotFound(cause, data)
  if (options.silentErrorCodes?.includes(code)) error.silent = true
  const warning = options.allowLoginBusinessCodes ? [400, 401, 402, 409].includes(code) : [400, 402, 403, 409].includes(code)
  reportError(error, message, warning ? 'warning' : 'error')
  throw error
}

const resolveResponse = async (response) => {
  const options = response.config || {}
  if (options.__isRefreshTokenRequest) return response.data
  const jsonBlob = options.responseType === 'blob' && /json/i.test(response.data?.type || response.headers?.['content-type'] || '')
  const data = jsonBlob ? await readErrorData(response.data) : response.data
  if (response.status >= 400 || (isResultBody(data) && Number(data.code ?? data.Code) !== 200)) {
    return rejectRequest({ response: { ...response, data }, config: options }, options)
  }
  return options.rawResponse === true ? response : response.data
}

// ---------------------------------------------------------------------------
// AccessToken 静默续期（RefreshToken 走 HttpOnly Cookie，withCredentials 已全局开启）
// ---------------------------------------------------------------------------

const getResultCode = (response) => Number(response?.code ?? response?.Code)

let isRefreshingToken = false
let signingOut = false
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
    !signingOut &&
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

    if (!signingOut && getResultCode(refreshResult) === 200) {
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
    return resolveResponse(response)
  },
  async (error) => {
    // 被取消的请求：map 条目已属于更新的请求，此处不能删除
    if (axios.isCancel(error)) return rejectRequest(error, error.config)
    const requestKey = error.config?.requestKey
    if (requestKey) pendingRequests.delete(requestKey)
    try {
      return await handleTokenRefresh(error)
    } catch (failure) {
      return rejectRequest(failure, error.config)
    }
  }
)

// ---------------------------------------------------------------------------
// 对外 API
// ---------------------------------------------------------------------------

export const post = (url, data, options = {}) => {
  const { allowLoginBusinessCodes = false, skipTokenRefresh = false, ...axiosOptions } = options
  return service({
    url,
    method: 'post',
    data,
    ...axiosOptions,
    allowLoginBusinessCodes,
    __skipTokenRefresh: allowLoginBusinessCodes || skipTokenRefresh
  })
}

export const signOut = async () => {
  if (signingOut) return
  signingOut = true
  try {
    // 等待已发出的续期请求结束，避免退出后重新写入 Cookie。
    if (isRefreshingToken) await waitForTokenRefresh().catch(() => {})
    await post(LOGOUT_API.USER_LOGOUT, {}, {
      skipTokenRefresh: true,
      skipDedupe: true,
      silentErrorCodes: [401, 406]
    })
  } catch (error) {
    if (![401, 406].includes(error.code)) {
      safeSessionSet(AUTH_EXPIRED_MESSAGE_KEY, t('common.logoutUnconfirmed'))
    }
  } finally {
    clearClientSession()
    hardRedirectToLogin()
  }
}

// 下载成功返回完整响应，失败同样统一提示。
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
}

export default service
