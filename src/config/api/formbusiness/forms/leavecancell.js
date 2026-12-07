/**
 * API配置文件
 * 集中管理API相关配置，区分开发环境和生产环境
 * 使用.env.[mode]文件中的环境变量
 */

export { ENV_MODE, IS_DEV, IS_PROD, BASE_API_URL, API_TIMEOUT, ENABLE_LOGS } from '@/config/api/base'

// 初始化销假单API
export const INIT_LEAVECANCELL_API = 'FormBusiness/Forms/LeaveCancell/InitLeaveCancell'

// 获取销假单详情API
export const GET_LEAVECANCELL_API = 'FormBusiness/Forms/LeaveCancell/GetLeaveCancell'

// 保存销假单API
export const SAVE_LEAVECANCELL_API = 'FormBusiness/Forms/LeaveCancell/SaveLeaveCancell'

// 校验销假单API（保存/送审前调用）
export const VALIDATE_LEAVECANCELL_API = 'FormBusiness/Forms/LeaveCancell/ValidateLeaveCancell'

// 获取原请假单查看信息API
export const GET_LEAVEREQUEST_VIEW_API = 'FormBusiness/Forms/LeaveCancell/GetLeaveRequestView'

// 获取原请假单详情API（用于回显请假信息表格）
export const GET_LEAVEREQUEST_DETAIL_API = 'FormBusiness/Forms/LeaveCancell/GetLeaveRequestDetail'

// 获取完整签核流程API
export const GET_FULL_REVIEW_FLOW_API = 'FormBusiness/Forms/PublicForm/GetFullReviewFlow'

