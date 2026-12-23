import { ElMessage as Message, ElNotification as Notification } from 'element-plus'
import i18n from '@/i18n'

const activeMessages = new Map()
const reportedErrors = new WeakSet()

// 同一异常只提示一次，取消请求不提示。
export const reportError = (error, fallback, type = 'error') => {
  if (error?.silent || error?.code === 'ERR_CANCELED' || error?.__CANCEL__) return
  const trackable = error !== null && (typeof error === 'object' || typeof error === 'function')
  if (trackable && reportedErrors.has(error)) return
  if (trackable) reportedErrors.add(error)
  ElMessage({ type, message: fallback || error?.message || i18n.global.t('common.operationFailed'), showClose: true })
}

// 所有消息使用 Plain，重复错误和警告只显示一次。
export const ElMessage = (options, appContext) => {
  const settings = typeof options === 'string' ? { message: options } : { ...options }
  const key = ['error', 'warning'].includes(settings.type) && typeof settings.message === 'string'
    ? `${settings.type}:${settings.message}`
    : null
  if (key && activeMessages.has(key)) return activeMessages.get(key)

  const onClose = settings.onClose
  const instance = Message({
    ...settings,
    plain: true,
    onClose: (...args) => {
      if (key) activeMessages.delete(key)
      onClose?.(...args)
    }
  }, appContext)
  if (key) activeMessages.set(key, instance)
  return instance
}

for (const type of ['success', 'warning', 'info', 'error', 'primary']) {
  ElMessage[type] = (options, appContext) => ElMessage({
    ...(typeof options === 'string' ? { message: options } : options),
    type
  }, appContext)
}
ElMessage.closeAll = Message.closeAll

// 成功通知保留原样，错误和警告与其他页面共用提示入口。
export const ElNotification = (options, appContext) =>
  ['error', 'warning'].includes(options?.type)
    ? ElMessage(options, appContext)
    : Notification(options, appContext)
