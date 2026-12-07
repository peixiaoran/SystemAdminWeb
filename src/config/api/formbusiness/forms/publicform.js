/** 各表单类型共用的审批 / 驳回接口（后端按 formId 区分表单类型） */

/** 获取可驳回到的步骤下拉 */
export const GET_REJECT_STEP_DROP_API = 'FormBusiness/Forms/PublicForm/GetRejectStepDrop'

/** 审批（送审 / 通过） */
export const APPROVE_FORM_API = 'FormBusiness/Forms/PublicForm/FromApprove'

/** 驳回 */
export const REJECT_FORM_API = 'FormBusiness/Forms/PublicForm/FromReject'
