import { ref, nextTick, onScopeDispose } from 'vue'
import { ElMessage, reportError } from '@/utils/message'
import i18n from '@/i18n'
import service, { BUSINESS_STATUS, post, resetAuthErrorState } from '@/utils/request'
import { isAutomatic } from '@/utils/automatic'
import { useUserStore } from '@/stores/user'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import { normalizeRouteLang, persistRouteLanguage } from '@/utils/routeLanguage'
import {
  GET_FORM_NOTIFY_TOKEN_API,
  GET_REJECT_STEP_DROP_API,
  APPROVE_FORM_API,
  REJECT_FORM_API
} from '@/config/api/formbusiness/forms/publicform'

const validationScrollFrames = new WeakMap()

/** 将首个校验错误字段平滑定位到可视区域中央，顶部字段自动靠顶。 */
export async function scrollToInvalidField (form, prop) {
  await nextTick()
  const field = prop ? form?.fields?.find(item => item.prop === prop)?.$el : form?.$el?.querySelector('.el-form-item.is-error')
  if (!field) return
  let scroller = field.parentElement
  while (scroller && scroller !== document.documentElement) {
    if (/(auto|scroll)/.test(window.getComputedStyle(scroller).overflowY) && scroller.scrollHeight > scroller.clientHeight) break
    scroller = scroller.parentElement
  }
  scroller = scroller || document.scrollingElement
  const page = scroller === document.documentElement || scroller === document.scrollingElement
  const top = page ? 0 : scroller.getBoundingClientRect().top + scroller.clientTop
  const height = page ? window.innerHeight : scroller.clientHeight
  const rect = field.getBoundingClientRect()
  const start = scroller.scrollTop
  const target = Math.max(0, Math.min(scroller.scrollHeight - height,
    start + rect.top - top - Math.max(0, (height - rect.height) / 2)))
  cancelAnimationFrame(validationScrollFrames.get(scroller))
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scroller.scrollTo({ top: target, behavior: 'instant' })
    return
  }
  const began = performance.now()
  function move (now) {
    const progress = Math.min(1, (now - began) / 300)
    const eased = 1 - Math.pow(1 - progress, 3)
    scroller.scrollTo({ top: start + (target - start) * eased, behavior: 'instant' })
    if (progress < 1) validationScrollFrames.set(scroller, requestAnimationFrame(move))
    else validationScrollFrames.delete(scroller)
  }
  validationScrollFrames.set(scroller, requestAnimationFrame(move))
}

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
 * @param {Function} options.showFormActionNotice  (message, type) => void
 */
export function useFormReviewActions (options) {
  const {
    getFormId: readFormId,
    getStepId: readStepId,
    approvalComment,
    resultState,
    i18nPrefix,
    showResult,
    showFormActionNotice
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
      })

      showResult('success', `${i18nPrefix}.approvalResultTitle`, `${i18nPrefix}.approvalResultSubTitle`)
      applyAutomaticFlag(res)
      return
    } catch (error) {
      reportError(error)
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
        headers: { 'Content-Type': 'multipart/form-data' }
      })

      rejectStepDropOptions.value = Array.isArray(res.data) ? res.data : []
      return true
    } catch (error) {
      rejectStepDropOptions.value = []

      reportError(error, t('formbusiness.messages.loadError'))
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
      })

      showResult('success', `${i18nPrefix}.rejectResultTitle`, `${i18nPrefix}.rejectResultSubTitle`)
      applyAutomaticFlag(res)
      return
    } catch (error) {
      reportError(error, t(`${i18nPrefix}.rejectFailed`))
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

/** 表单页面共用的权限结果、语言和邮件登录处理。 */
export function useFormPage ({ route, router, resultState, showBadRequestResult }) {
  const userStore = useUserStore()

  function showFormDenied (status) {
    let titleKey = 'formbusiness.publicform.forbiddenViewTitle'
    let subTitleKey = 'formbusiness.publicform.forbiddenViewSubTitle'
    if (status === BUSINESS_STATUS.FORM_REVIEW_DENIED) {
      titleKey = 'formbusiness.publicform.forbiddenReviewTitle'
      subTitleKey = 'formbusiness.publicform.forbiddenReviewSubTitle'
    } else if (status === BUSINESS_STATUS.FORM_VERIFY_DENIED) {
      titleKey = 'formbusiness.publicform.forbiddenVerifyTitle'
      subTitleKey = 'formbusiness.publicform.forbiddenVerifySubTitle'
    }
    Object.assign(resultState, {
      visible: true,
      variant: 'forbidden',
      status: 'warning',
      automatic: false,
      message: '',
      titleKey,
      subTitleKey
    })
  }

  // 只让当前表单发起的请求更新本页，重试时保留原页面的处理函数。
  const interceptor = service.interceptors.request.use(config => {
    config.onFormDenied ??= showFormDenied
    return config
  })
  onScopeDispose(() => service.interceptors.request.eject(interceptor))

  async function syncRouteLanguage () {
    const lang = persistRouteLanguage(
      normalizeRouteLang(route.query.lang ?? route.query.Lang ?? getLocationQueryParam('lang', 'Lang'))
    )
    if (!lang) return
    i18n.global.locale.value = lang
    if (route.query.lang == null && route.query.Lang == null) return
    const query = { ...route.query }
    delete query.lang
    delete query.Lang
    try {
      await router.replace({ path: route.path, query })
    } catch {
      // 忽略重复或取消的导航
    }
  }

  async function resolveTokenFormId (tokenValue) {
    const entryPath = route.path
    try {
      const formData = new window.FormData()
      formData.append('token', String(tokenValue))
      const res = await post(GET_FORM_NOTIFY_TOKEN_API, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        skipTokenRefresh: true,
        useServerAuthMessage: true
      })
      const data = res.data || {}
      const formId = data.formId ?? data.FormId
      if (!formId) throw new Error(i18n.global.t('common.operationFailed'))
      if (route.path !== entryPath) return ''
      resetAuthErrorState()
      userStore.resetState()
      userStore.setUserInfo({
        userId: '',
        loginNo: data.userNo ?? data.UserNo ?? '',
        userNameCn: data.userNameCn ?? data.UserNameCn ?? '',
        userNameEn: data.userNameEn ?? data.UserNameEn ?? '',
        avatar: data.avatarAddress ?? data.AvatarAddress ?? ''
      })
      // 刷新或后退时只按表单编号访问，避免再次用邮件令牌登录。
      const query = { ...route.query, formId: String(formId) }
      delete query.token
      delete query.Token
      await router.replace({ path: entryPath, query, hash: '' })
      return String(formId)
    } catch (error) {
      if (!error.silent) showBadRequestResult(error.message)
      reportError(error)
      return ''
    }
  }

  return { syncRouteLanguage, resolveTokenFormId }
}
