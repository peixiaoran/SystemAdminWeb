/**
 * API配置文件
 * 集中管理API相关配置，区分开发环境和生产环境
 * 使用.env.[mode]文件中的环境变量
 */

export { ENV_MODE, IS_DEV, IS_PROD, BASE_API_URL, API_TIMEOUT, ENABLE_LOGS } from '@/config/api/base'

// 邮件发件箱API
export const EMAIL_OUTBOX_API = {
  GET_EMAIL_OUTBOX_PAGE: 'SystemBasicMgmt/SystemConfig/EmailOutbox/GetEmailOutboxPage',
  GET_EMAIL_OUTBOX_ENTITY: 'SystemBasicMgmt/SystemConfig/EmailOutbox/GetEmailOutboxEntity',
  GET_STATUS_DROP: 'SystemBasicMgmt/SystemConfig/EmailOutbox/GetStatusDrop',
  DOWNLOAD_ATTACHMENT: 'SystemBasicMgmt/SystemConfig/EmailOutbox/DownloadAttachment'
}
