import { ref, nextTick } from 'vue'
import { ElMessage, ElNotification } from 'element-plus'
import i18n from '@/i18n'
import { post, isHandled } from '@/utils/request'
import { isAutomatic } from '@/utils/automatic'
import {
  GET_REJECT_STEP_DROP_API,
  APPROVE_FORM_API,
  REJECT_FORM_API
} from '@/config/api/formbusiness/forms/publicform'

const getResCode = (res) => res?.code ?? res?.Code
const isOk = (res) => Number(getResCode(res)) === 200
const isForbidden = (res) => String(getResCode(res)) === '403'
/** 402：业务性校验未通过，以告警而非错误呈现 */
const isValidationWarning = (res) => String(getResCode(res)) === '402'
const isBadRequest = (res) => Number(getResCode(res)) === 400

/**
 * 表单审批 / 驳回的公共调用（送审、获取驳回步骤、驳回）。
 *
 * 只负责接口调用与结果处理；字段/按钮的可见、可编辑权限
 * （isStepFieldVisible / isStepFieldEditable）仍由各表单页面自行判断，
 * 页面需在模板中控制按钮显示与禁用，并在加载详情后按需调用 fetchRejectStepDrop。
 *
 * @param {object} options
 * @param {() => (string|number)} options.getFormId  返回当前表单 formId（如 () => form.formId）
 * @param {() => (string|number)} [options.getStepId] 返回页面打开时的当前步骤（详情里的 currentStepId）
 * @param {import('vue').Ref<string>} options.approvalComment  审批意见
 * @param {object} options.resultState             结果页状态（reactive），用于写入 automatic
 * @param {string} options.i18nPrefix              表单 i18n 前缀，如 'formbusiness.leavecancell'
 * @param {Function} options.showResult            (status, titleKey, subTitleKey) => void
 * @param {Function} options.showForbiddenResult   () => void
 * @param {Function} options.showBadRequestResult  (message) => void
 * @param {Function} options.showFormActionNotice  (message, type) => void
 * @param {Function} [options.onApproveResponse]   审批响应的表单专属处理，返回 true 表示已处理，不再走通用逻辑
 */
export function useFormReviewActions (options) {
  const {
    getFormId: readFormId,
    getStepId: readStepId,
    approvalComment,
    resultState,
    i18nPrefix,
    showResult,
    showForbiddenResult,
    showBadRequestResult,
    showFormActionNotice,
    onApproveResponse
  } = options
  const { t } = i18n.global

  const approving = ref(false)
  const rejecting = ref(false)
  const rejectDialogVisible = ref(false)
  const rejectStepDropOptions = ref([])

  const getFormId = () => String(readFormId() || '')

  // 页面打开时的当前步骤：首次取值后固定，避免重载详情后把"当前步骤"当成页面步骤
  let pageStepId
  function getPageStepId () {
    if (pageStepId === undefined) {
      const value = readStepId ? readStepId() : ''
      pageStepId = value === null || value === undefined || value === '' ? null : String(value)
    }
    return pageStepId
  }

  /** 接口返回 automatic 标记时，决定结果页是否展示“重新审批”入口 */
  function applyAutomaticFlag (res) {
    const a = res?.data?.automatic ?? res?.data?.Automatic
    resultState.automatic = a != null && !isAutomatic(a)
  }

  /**
   * 送审 / 审批。
   * @param {() => Promise<boolean>} [prepare] 提交前的表单专属步骤（校验、暂存等），返回 false 则中止
   */
  async function submitApproval (prepare) {
    approving.value = true
    try {
      if (prepare && !(await prepare())) return

      const formId = getFormId()
      if (!formId) {
        showFormActionNotice(t(`${i18nPrefix}.workflowNeedFormId`), 'warning')
        return
      }

      const res = await post(APPROVE_FORM_API, {
        formId,
        stepId: getPageStepId(),
        comment: approvalComment.value || null
      }, {
        silentForbiddenError: false,
        silentAuthError: false,
        disableAutoLogout: true
      })

      if (onApproveResponse && onApproveResponse(res)) return
      if (isForbidden(res)) {
        showFormActionNotice(t(`${i18nPrefix}.forbiddenResultSubTitle`), 'warning')
        return
      }
      if (isHandled(res)) return
      if (isOk(res)) {
        showResult('success', `${i18nPrefix}.approvalResultTitle`, `${i18nPrefix}.approvalResultSubTitle`)
        applyAutomaticFlag(res)
        return
      }
      if (isValidationWarning(res)) {
        showFormActionNotice(res?.message, 'warning')
        return
      }
      if (isBadRequest(res)) {
        showFormActionNotice(res?.message || t(`${i18nPrefix}.badRequestFallbackMessage`), 'warning')
        return
      }
      showFormActionNotice(res?.message || t(`${i18nPrefix}.submitFailed`), 'error')
    } catch {
      // ignore
    } finally {
      approving.value = false
    }
  }

  /** 获取可驳回到的步骤下拉 */
  async function fetchRejectStepDrop () {
    const formId = getFormId()
    if (!formId) return false
    try {
      const formData = new window.FormData()
      formData.append('formId', formId)
      const res = await post(GET_REJECT_STEP_DROP_API, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        silentForbiddenError: false
      })
      if (isForbidden(res)) {
        showForbiddenResult()
        return false
      }
      if (!isOk(res)) {
        if (isBadRequest(res)) {
          showBadRequestResult(res?.message)
        } else {
          showFormActionNotice(res?.message || t('formbusiness.messages.loadError'), 'error')
        }
        rejectStepDropOptions.value = []
        return false
      }
      rejectStepDropOptions.value = Array.isArray(res.data) ? res.data : []
      return true
    } catch {
      rejectStepDropOptions.value = []
      showFormActionNotice(t('formbusiness.messages.loadError'), 'error')
      return false
    }
  }

  /** 点击驳回按钮：打开驳回弹窗 */
  function onReject () {
    if (!getFormId()) {
      ElMessage.warning(t(`${i18nPrefix}.workflowNeedFormId`))
      return
    }
    rejectDialogVisible.value = true
  }

  /** 驳回弹窗确认 */
  async function handleRejectConfirm ({ rejectStepId, rejectReason }) {
    const formId = getFormId()
    if (!formId) {
      ElMessage.warning(t(`${i18nPrefix}.workflowNeedFormId`))
      return
    }

    await nextTick()

    rejecting.value = true
    try {
      const res = await post(REJECT_FORM_API, {
        formId,
        rejectStepId,
        stepId: getPageStepId(),
        comment: rejectReason || null
      }, { silentForbiddenError: false })

      if (isForbidden(res)) {
        showForbiddenResult()
        return
      }
      if (isOk(res)) {
        showResult('success', `${i18nPrefix}.rejectResultTitle`, `${i18nPrefix}.rejectResultSubTitle`)
        applyAutomaticFlag(res)
        return
      }
      if (isBadRequest(res)) {
        showBadRequestResult(res?.message)
        return
      }
      ElNotification({ title: '', message: res?.message || t(`${i18nPrefix}.rejectFailed`), type: 'error' })
    } catch {
      ElNotification({ title: '', message: t(`${i18nPrefix}.rejectFailed`), type: 'error' })
    } finally {
      rejecting.value = false
    }
  }

  return {
    approving,
    rejecting,
    rejectDialogVisible,
    rejectStepDropOptions,
    submitApproval,
    fetchRejectStepDrop,
    onReject,
    handleRejectConfirm
  }
}
