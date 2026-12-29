/**
 * API配置文件
 * 集中管理API相关配置，区分开发环境和生产环境
 * 使用.env.[mode]文件中的环境变量
 */

export { ENV_MODE, IS_DEV, IS_PROD, BASE_API_URL, API_TIMEOUT, ENABLE_LOGS } from '@/config/api/base'

// 查询下拉选项（用印法人、币别）
export const GET_SEAL_DROP_API = 'FormBusiness/Forms/SealApplication/GetSealDrop'

// 初始化用印申请单
export const INIT_SEALAPPLICATION_API = 'FormBusiness/Forms/SealApplication/InitSealApplication'

// 获取用印申请单详情
export const GET_SEALAPPLICATION_API = 'FormBusiness/Forms/SealApplication/GetSealApplication'

// 保存用印申请单
export const SAVE_SEALAPPLICATION_API = 'FormBusiness/Forms/SealApplication/SaveSealApplication'

// 用印申请单送审校验
export const VALIDATE_SEALAPPLICATION_API = 'FormBusiness/Forms/SealApplication/ValidateSealApplication'

// 打印用印申请单PDF
export const PRINT_SEALAPPLICATION_PDF_API = 'FormBusiness/Forms/SealApplication/PrintFormPdf'

// 上传保管人用印单附件（用印申请单独立附件表）
export const UPLOAD_CUSTODIAN_ATTACHMENT_API = 'FormBusiness/Forms/SealApplication/UploadCustodianAttachment'

// 删除保管人用印单附件
export const DELETE_CUSTODIAN_ATTACHMENT_API = 'FormBusiness/Forms/SealApplication/DeleteCustodianAttachment'

// 上传附件（公共接口，普通附件）
export const UPLOAD_FILE_API = 'FormBusiness/Forms/PublicForm/UploadAttachment'

// 删除附件（公共接口）
export const DELETE_FILE_API = 'FormBusiness/Forms/PublicForm/DeleteAttachment'

// 获取完整签核流程
export const GET_FULL_REVIEW_FLOW_API = 'FormBusiness/Forms/PublicForm/GetFullReviewFlow'

// 查询加审用户分页
export const GET_ADD_REVIEW_USER_PAGE_API = 'FormBusiness/Forms/PublicForm/GetAddReviewUserPage'

// 新增加审人
export const INSERT_FORM_ADD_REVIEW_API = 'FormBusiness/Forms/PublicForm/InsertFormAddReview'

// 覆盖加审人员
export const UPDATE_FORM_ADD_REVIEW_API = 'FormBusiness/Forms/PublicForm/UpdateFormAddReview'

// 删除加审人
export const DELETE_FORM_ADD_REVIEW_API = 'FormBusiness/Forms/PublicForm/DeleteFormAddReview'
