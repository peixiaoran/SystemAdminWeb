/**
 * API 环境配置（统一入口）
 * 目标：消除各 API 模块重复的 env 读取与基础配置声明
 */

const env = import.meta.env

// 环境标识
export const ENV_MODE = env.MODE
export const IS_DEV = env.DEV
export const IS_PROD = env.PROD

// API基础配置
export const BASE_API_URL = env.VITE_API_BASE_URL
export const API_TIMEOUT = parseInt(env.VITE_API_TIMEOUT || '15000')
// 附件上传单请求可能包含多个大文件，超时单独放宽，避免慢速网络下被全局超时中断
export const UPLOAD_API_TIMEOUT = parseInt(env.VITE_UPLOAD_API_TIMEOUT || '120000')
export const ENABLE_LOGS = env.VITE_ENABLE_LOGS === 'true'

// 文件访问域名（用于图片/附件预览等，不等同于 API baseURL）
export const FILE_BROWSER_BASE_URL =
  env.VITE_FILE_BROWSER_BASE_URL

// Cloudflare Turnstile 人机验证站点密钥（登录页使用）
export const TURNSTILE_SITE_KEY = env.VITE_TURNSTILE_SITE_KEY


