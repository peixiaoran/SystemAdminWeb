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

export const BUSINESS_STATUS = Object.freeze({
  FAILURE: 550,
  CONFLICT: 551,
  ACCOUNT_LOCKED: 552,
  TOO_FREQUENT: 553,
  FORM_VIEW_DENIED: 554,
  FORM_REVIEW_DENIED: 555,
  FORM_VERIFY_DENIED: 556
})

const AUTH_EXPIRED_MESSAGE_KEY = '__auth_expired_message__'
const LOGOUT_ERROR_KEY = '__logout_error__'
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
  constructor(message, { status, data, response, cause, silent = false } = {}) {
    super(message, { cause })
    this.name = 'RequestError'
    this.status = status
    this.data = data
    this.response = response
    this.silent = silent
  }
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

const handleUnauthorized = (options, serverMessage) => {
  if (has401ErrorOccurred) return
  has401ErrorOccurred = true
  clearClientSession()
  pendingRequests.clear()

  const message = options.useServerAuthMessage && serverMessage
    ? serverMessage
    : t('systembasicmgmt.errorHandler.unauthorized')
  if (getRawCurrentPath() === '/login') {
    ElMessage({ type: 'warning', message, showClose: true })
    return
  }

  // 跳转后由登录页提示一次。
  safeSessionSet(AUTH_EXPIRED_MESSAGE_KEY, message)
  hardRedirectToLogin(getRedirectPathAfterLogout())
}

const handleErrorPage = (status) => {
  if (getRawCurrentPath() === '/' + status) return
  if (status === 403) {
    const currentPath = getCurrentRoutePath()
    if (currentPath) safeSessionSet(FORBIDDEN_SOURCE_PATH_KEY, currentPath)
  }
  window.location.replace(buildAppUrl(String(status)))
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
  if (axios.isCancel(cause)) {
    throw new RequestError('', { cause, silent: true })
  }

  const response = cause.response
  const data = await readErrorData(response?.data)
  const status = response?.status
  const timeout = isTimeoutError(cause) || status === 408 || status === 504
  const fallback = timeout
    ? t('systembasicmgmt.errorHandler.timeout')
    : !response
      ? t('systembasicmgmt.errorHandler.networkError')
      : status >= 500
        ? t('systembasicmgmt.errorHandler.serverError')
        : t('systembasicmgmt.errorHandler.httpError', { status })
  const message = timeout ? fallback : extractHttpErrorMessage(data, fallback)
  const error = new RequestError(message, { status, data, response, cause })

  if (signingOut) {
    error.silent = true
  } else if (status === 401) {
    error.silent = true
    handleUnauthorized(options, message)
  } else if (status === 403 || status === 404) {
    error.silent = true
    handleErrorPage(status)
  } else if (status === 500) {
    reportError(error, message)
  } else if (options.onFormDenied &&
    (status === BUSINESS_STATUS.FORM_VIEW_DENIED ||
      status === BUSINESS_STATUS.FORM_REVIEW_DENIED ||
      status === BUSINESS_STATUS.FORM_VERIFY_DENIED)) {
    error.silent = true
    options.onFormDenied(status)
  } else {
    reportError(error, message)
  }
  throw error
}

let refreshPromise = null
let signingOut = false

// 并发 401 共用一次续期，仅在 HTTP 成功后重试一次。
const handleTokenRefresh = async (error) => {
  const config = error.config
  if (signingOut || has401ErrorOccurred || error.response?.status !== 401 || !config || config.skipTokenRefresh || config.__isRetryAfterRefresh) {
    throw error
  }

  refreshPromise ??= service({
    url: REFRESH_TOKEN_API.REFRESH_TOKEN,
    method: 'post',
    skipDedupe: true,
    skipTokenRefresh: true
  }).finally(() => { refreshPromise = null })

  await refreshPromise
  if (signingOut) throw error
  return service({ ...config, __isRetryAfterRefresh: true })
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
    return response.config.rawResponse ? response : response.data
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

export const post = (url, data, options = {}) => service({
  url,
  method: 'post',
  data,
  ...options
})

export const signOut = async () => {
  if (signingOut) return
  signingOut = true
  try {
    // 等待已发出的续期请求结束，避免退出后重新写入 Cookie。
    if (refreshPromise) await refreshPromise.catch(() => {})
    await post(LOGOUT_API.USER_LOGOUT, {}, {
      skipTokenRefresh: true,
      skipDedupe: true
    })
  } catch (error) {
    if (error.status !== 401) {
      safeSessionSet(LOGOUT_ERROR_KEY, t('common.logoutUnconfirmed'))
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
