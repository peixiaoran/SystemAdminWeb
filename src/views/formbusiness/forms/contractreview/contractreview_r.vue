<template>
  <el-config-provider :locale="locale === 'en-US' ? en : zhCn">
    <div class="leave-form-page" v-loading.fullscreen.lock="formBusy">
      <FormSkeleton v-if="loading" :readonly="readonly" />
      <el-card v-else-if="resultState.visible" class="leave-form-card result-card" shadow="never">
        <el-result :icon="resultState.status" :title="resultState.message || t(resultState.titleKey)">
          <template #sub-title>
            <p v-if="resultState.subTitleKey">{{ t(resultState.subTitleKey) }}</p>
            <p v-if="resultState.automatic">{{ t('common.automaticApprovalHint') }}</p>
          </template>
          <template #extra>
            <el-button v-if="resultState.automatic" type="primary" @click="load(form.formId)">{{ t('common.approveAgain') }}</el-button>
            <span class="result-back-link" @click="closeCurrentPage">[ {{ label('backToFormPending') }} ]</span>
            <span v-if="resultState.status === 'success'" class="result-back-link" @click="viewDetail">[ {{ label('viewFormDetail') }} ]</span>
          </template>
        </el-result>
      </el-card>

      <template v-else-if="!loadFailed">
        <el-card class="leave-form-card" shadow="never">
          <h2 class="form-title">{{ label('formTitle') }}</h2>
          <el-divider />
          <el-form ref="formRef" :model="form" :rules="rules" :validate-on-rule-change="false" :scroll-to-error="false"
            label-width="100px" class="leave-form">
            <el-row v-for="(row, index) in headerRows" :key="index" :gutter="16" class="basic-info-row">
              <template v-for="[key, prop, title] in row" :key="key">
                <el-col v-if="visible(key)" :xs="24" :sm="8">
                  <el-form-item :label="label(title)">
                    <el-tooltip v-if="key === 'Department'" :content="String(form[prop] || '')" :disabled="!form[prop]" placement="top">
                      <span class="department-tooltip-field">
                        <KeywordHighlightField :value="form[prop]" :keyword="keyword" />
                      </span>
                    </el-tooltip>
                    <KeywordHighlightField v-else :value="form[prop]" :keyword="keyword" :prefix-icon="key === 'ApplyDate' ? Calendar : null" />
                  </el-form-item>
                </el-col>
              </template>
            </el-row>
            <el-divider />

            <el-row :gutter="16">
              <template v-for="field in fields" :key="field.key">
                <el-col v-if="visible(field.key)" :xs="24" :sm="field.key === 'Requirements' ? 24 : 12">
                  <el-form-item :prop="field.prop" :label="label(field.prop)"
                    :class="{ 'requirements-item': field.key === 'Requirements', 'is-submit-required': field.required && editable(field.key) && !validating }">
                    <KeywordHighlightField v-if="!editable(field.key)" :keyword="keyword"
                      :value="field.prop === 'productionSite' ? siteName : form[field.prop]" :multiline="field.prop === 'requirements'" />
                    <el-select v-else-if="field.prop === 'productionSite'" v-model="form.productionSite" filterable clearable>
                      <el-option v-for="site in form.sites" :key="site.code" :label="site.name" :value="site.code" />
                    </el-select>
                    <el-input-number v-else-if="field.prop === 'deliveryQuantity'" v-model="form.deliveryQuantity"
                      :min="0" :max="2147483647" :precision="0" controls-position="right" />
                    <el-date-picker v-else-if="field.prop === 'deliveryDate'" v-model="form.deliveryDate"
                      type="date" format="YYYY-MM-DD" value-format="YYYY-MM-DD" />
                    <el-input v-else-if="field.prop === 'requirements'" v-model="form.requirements" type="textarea"
                      :rows="6" :placeholder="label('requirementsHint')" />
                    <el-input v-else v-model="form[field.prop]" :maxlength="field.max" clearable />
                  </el-form-item>
                </el-col>
              </template>
            </el-row>

            <el-form-item v-if="visible('Upload')" :label="label('attachments')">
              <div class="upload-section">
                <input ref="fileInput" type="file" multiple hidden @change="upload" />
                <div v-if="editable('Upload')" class="upload-actions">
                  <el-button size="small" style="height: 28px; padding: 0 12px; font-size: 13px;" type="primary" plain :loading="uploading" :disabled="uploading" @click="fileInput.click()">
                    <el-icon><Upload /></el-icon>
                    {{ label('uploadFile') }}
                  </el-button>
                </div>
                <el-table :data="form.attachment" border size="small" :empty-text="t('common.noData')">
                  <el-table-column type="index" width="55" align="center" label="#" />
                  <el-table-column :label="label('fileName')" min-width="200">
                    <template #default="{ row }">
                      <span class="attachment-name" :title="row.attachmentName" v-html="highlightKeywordHtml(row.attachmentName, keyword)"></span>
                    </template>
                  </el-table-column>
                  <el-table-column :label="label('fileSize')" width="110" align="center">
                    <template #default="{ row }">{{ formatFileSize(row.attachmentSize) }}</template>
                  </el-table-column>
                  <el-table-column :label="t('common.operation')" width="180" align="center">
                    <template #default="{ row }">
                      <el-button link type="primary" size="small" :loading="pendingFiles.has(row)"
                        @click="download(row)">{{ label('download') }}</el-button>
                      <el-button v-if="editable('Upload')" link type="danger" size="small" :loading="pendingFiles.has(row)"
                        @click="removeFile(row)">{{ label('deleteFile') }}</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-form-item>

            <el-divider v-if="visible('AddReview')" />
            <el-form-item v-if="visible('AddReview')" prop="addReview" :label="label('addReview')"
              :class="{ 'is-submit-required': editable('AddReview') && !validating }">
              <ContractReviewers :form-id="form.formId" :model-value="form.addReview" :groups="form.reviewGroups" :editable="editable('AddReview')"
                :applicant-no="form.applicantUserNo" :keyword="keyword" @update:model-value="updateReviewers" />
              <span v-if="reviewersChanged" class="hint">{{ label('reviewersUnsaved') }}</span>
            </el-form-item>

            <el-form-item v-if="!readonly && visible('Comments')" :label="label('approvalComment')">
              <el-input v-model="approvalComment" type="textarea" :rows="3" :disabled="!editable('Comments')"
                :placeholder="label('approvalCommentPlaceholder')" />
            </el-form-item>
            <el-form-item v-if="!readonly || showWorkflow" class="form-actions-form-item">
              <div class="form-actions-row">
                <div v-if="!readonly" class="form-actions-buttons">
                  <el-button v-if="visible('Save')" type="primary" round :loading="saving" :disabled="busy || !editable('Save')"
                    @click="saveDraft">{{ label('saveButton') }}</el-button>
                  <el-button v-if="visible('Submit')" type="success" round :loading="approving"
                    :disabled="busy || !editable('Submit')" @click="approve">{{ label('submitButton') }}</el-button>
                  <el-button v-if="visible('Reject') && rejectStepDropOptions.length" type="danger" round
                    :disabled="busy || !editable('Reject')" @click="onReject">{{ label('rejectButton') }}</el-button>
                </div>
                <div v-if="showWorkflow" class="workflow-view-entry">
                  <div class="workflow-view-hint">
                    <span class="workflow-view-hint-text">{{ label('viewFullWorkflowHint') }}</span>
                  </div>
                  <el-tooltip :content="label('viewFullWorkflow')" placement="top">
                    <span class="workflow-view-icon" :class="{ 'is-disabled': !form.formId }" @click="openWorkflow">
                      <el-icon class="workflow-standard-icon"><Share /></el-icon>
                    </span>
                  </el-tooltip>
                </div>
              </div>
            </el-form-item>
          </el-form>
        </el-card>
        <ReviewLogCard :records="form.reviewRecord" :i18n-prefix="prefix" :show-user-sub-row="false" />
      </template>
      <RejectDialog v-if="!readonly" v-model:visible="rejectDialogVisible" :options="rejectStepDropOptions"
        :reason-required="!form.isAddReviewStep" :i18n-prefix="prefix" @confirm="reject" />
      <WorkflowDrawer v-model:visible="drawer" :loading="flowLoading" :overview="overview" :i18n-prefix="prefix" />
    </div>
  </el-config-provider>
</template>

<script setup>
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox } from 'element-plus'
import { Calendar, Share, Upload } from '@element-plus/icons-vue'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import i18n from '@/i18n'
import { post } from '@/utils/request'
import { ElMessage, reportError } from '@/utils/message'
import { resolveFileUrl, downloadFileFromUrl } from '@/utils/fileUrl'
import { resolveRouteKeyword, highlightKeywordHtml } from '@/utils/keywordHighlight'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import { useFormReviewActions, useFormMailEntry, scrollToInvalidField } from '@/composables/useFormReviewActions'
import { usePMenuStore } from '@/stores/pmenu'
import { MODULE_API } from '@/config/api/modulemenu/menu'
import { UPLOAD_API_TIMEOUT } from '@/config/api/base'
import {
  INIT_CONTRACTREVIEW_API, GET_CONTRACTREVIEW_API, SAVE_CONTRACTREVIEW_API, UPDATE_FORM_ADD_REVIEW_API, DELETE_FORM_ADD_REVIEW_API,
  UPLOAD_FILE_API, DELETE_FILE_API, GET_FULL_REVIEW_FLOW_API
} from '@/config/api/formbusiness/forms/contractreview'
import ReviewLogCard from '../components/reviewlogcard.vue'
import FormSkeleton from '../components/formskeleton.vue'
import WorkflowDrawer from '../components/workflowdrawer.vue'
import RejectDialog from '../components/rejectdialog.vue'
import KeywordHighlightField from '../components/keywordhighlightfield.vue'
import ContractReviewers from './contractreviewers.vue'
import '@/assets/styles/keywordHighlight.css'

const props = defineProps({ readonly: Boolean })
const { t, locale } = i18n.global
const prefix = 'formbusiness.contractreview'
const label = (key, args = {}) => t(prefix + '.' + key, args)
const route = useRoute()
const router = useRouter()
const pmenuStore = usePMenuStore()
const keyword = computed(() => resolveRouteKeyword(route))
const formRef = ref(null)
const form = reactive({ attachment: [], addReview: [], reviewGroups: [], reviewRecord: [], sites: [] })
const loading = ref(true)
const loadFailed = ref(false)
const saving = ref(false)
const validating = ref(false)
const reviewersChanged = ref(false)
const reviewersSaving = ref(false)
let reviewersSaveQueue = Promise.resolve()
let reviewersVersion = 0
const approvalComment = ref('')
const resultState = reactive({ visible: false, status: 'success', automatic: false })
const workflowReady = computed(() => !!form.ruleId && !!form.currentStepId)
const showWorkflow = computed(() => workflowReady.value && form.formStatus !== 'Approved')
const draft = computed(() => form.formStatus === 'PendingSubmit')
const siteName = computed(() => form.sites.find(s => s.code === form.productionSite)?.name || form.productionSite)
const headerRows = [
  [['FormNo', 'formNo', 'formNo'], ['ApplyDate', 'applicantDate', 'applyDate']],
  [['UserNo', 'applicantUserNo', 'applicantUserNo'], ['UserName', 'applicantUserName', 'applicantUserName'],
    ['Department', 'applicantDeptName', 'applicantDeptName']]
]
const fields = [
  { key: 'ProductionSite', prop: 'productionSite', required: true },
  { key: 'ContractName', prop: 'contractName', required: true, max: 250 },
  { key: 'OrderNo', prop: 'orderNo', required: true, max: 100 },
  { key: 'CustomerName', prop: 'customerName', required: true, max: 250 },
  { key: 'ProjectName', prop: 'projectName', required: true, max: 250 },
  { key: 'Specification', prop: 'specification', max: 250 },
  { key: 'DeliveryQuantity', prop: 'deliveryQuantity' },
  { key: 'DeliveryDate', prop: 'deliveryDate' },
  { key: 'Requirements', prop: 'requirements', required: true }
]

const permissions = computed(() => new Map((form.stepFieldPermission || []).map(p => [p.fieldKey, p])))
const visible = key => !form.currentStepId || permissions.value.get(key)?.isVisible === 1
const editable = key => !props.readonly && visible(key) && (!form.currentStepId || permissions.value.get(key)?.isDisabled === 0)

const rules = computed(() => {
  if (!validating.value) return {}
  const result = {}
  for (const field of fields) {
    if (!field.required || !editable(field.key)) continue
    const message = field.prop === 'productionSite' ? label('siteRequired') : label('required', { field: label(field.prop) })
    result[field.prop] = [{ required: true, whitespace: true, message }]
  }
  if (editable('AddReview')) {
    result.addReview = [{
      required: true,
      validator: (_, rows, done) => {
        const missing = form.reviewGroups.find(group => !rows.some(row =>
          row.sortOrder >= group.firstOrder && row.sortOrder < group.firstOrder + group.capacity))
        done(missing ? new Error(label('groupRequired', { group: label(missing.key) })) : undefined)
      }
    }]
  }
  return result
})

function updateReviewers (rows) {
  const previousRows = form.addReview
  form.addReview = rows
  reviewersChanged.value = true
  if (validating.value) formRef.value.validateField('addReview').catch(() => {})
  const version = ++reviewersVersion
  const formId = String(form.formId)
  const data = rows.map(({ userId, sortOrder }) => ({ formId, userId: String(userId), sortOrder }))
  const removed = previousRows.find(row => !rows.some(item => item.sortOrder === row.sortOrder))
  reviewersSaving.value = true
  reviewersSaveQueue = reviewersSaveQueue.then(async () => {
    if (data.length) {
      await post(UPDATE_FORM_ADD_REVIEW_API, data, { silentForbiddenError: false })
    } else if (removed) {
      const params = new FormData()
      params.append('formId', formId)
      params.append('userId', String(removed.userId))
      params.append('sortOrder', String(removed.sortOrder))
      await post(DELETE_FORM_ADD_REVIEW_API, params, { silentForbiddenError: false })
    }
    if (version === reviewersVersion) reviewersChanged.value = false
  }).catch(error => {
    reportError(error)
  }).finally(() => {
    if (version === reviewersVersion) reviewersSaving.value = false
  })
}

function showResult (status, titleKey, subTitleKey, message = '') {
  Object.assign(resultState, { visible: true, status, titleKey, subTitleKey, message, automatic: false })
  if (status === 'success') notifyOpenerRefreshFormPending()
}

function showForbiddenResult () {
  const key = props.readonly ? 'forbiddenView' : 'forbiddenReview'
  showResult('warning', 'formbusiness.publicform.' + key + 'Title', 'formbusiness.publicform.' + key + 'SubTitle')
}

function showBadRequestResult (message) {
  showResult('warning', '', prefix + '.badRequestHint', message || label('badRequestFallbackMessage'))
}

const {
  approving, rejecting, rejectDialogVisible, rejectStepDropOptions, submitApproval,
  fetchRejectStepDrop, onReject, handleRejectConfirm
} = useFormReviewActions({
  getFormId: () => form.formId,
  getStepId: () => form.currentStepId,
  approvalComment, resultState, i18nPrefix: prefix, showResult, showForbiddenResult, showBadRequestResult,
  showFormActionNotice: (message, type) => ElMessage({ message, type })
})
const { syncRouteLanguage, resolveTokenFormId } = useFormMailEntry({ route, router, showForbiddenResult, showBadRequestResult })
const uploading = ref(false)
const pendingFiles = reactive(new Set())
const formBusy = computed(() => saving.value || approving.value || rejecting.value || reviewersSaving.value)
const busy = computed(() => formBusy.value || uploading.value || pendingFiles.size > 0)

async function load (id) {
  loading.value = true
  loadFailed.value = false
  resultState.visible = false
  approvalComment.value = ''
  reviewersChanged.value = false
  validating.value = false
  rejectStepDropOptions.value = []
  try {
    if (!id && (props.readonly || !route.query.formTypeId)) return showBadRequestResult(t('common.operationFailed'))
    const params = new FormData()
    if (id) {
      params.append('formId', String(id))
      params.append('type', props.readonly ? String(route.query.type || 'View') : 'Review')
    } else {
      params.append('formTypeId', String(route.query.formTypeId))
    }
    const res = await post(id ? GET_CONTRACTREVIEW_API : INIT_CONTRACTREVIEW_API, params, {
      headers: { 'Content-Type': 'multipart/form-data' }, silentForbiddenError: false, silentErrorCodes: [400, 403]
    })
    if (!res.data?.formId) return showBadRequestResult(t('common.operationFailed'))
    Object.assign(form, res.data)
    form.reviewRecord.sort((a, b) => new Date(a.reviewDateTime) - new Date(b.reviewDateTime))
    if (!id) await router.replace({ path: route.path, query: { ...route.query, formId: form.formId } })
    if (workflowReady.value && !props.readonly && visible('Reject')) await fetchRejectStepDrop()
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    else if (error.code === 400) showBadRequestResult(error.message)
    else loadFailed.value = true
    reportError(error)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await syncRouteLanguage()
  const token = route.query.token || route.query.Token || getLocationQueryParam('token', 'Token')
  const id = token ? await resolveTokenFormId(String(token)) : route.query.formId || route.params.formId
  if (token && !id) {
    loadFailed.value = true
    loading.value = false
    return
  }
  await load(id)
})

async function save () {
  await reviewersSaveQueue
  const data = { formId: form.formId, currentStepId: form.currentStepId ?? null }
  for (const { key, prop } of fields) {
    if (editable(key)) data[prop] = form[prop] === '' ? null : form[prop] ?? null
  }
  if (editable('AddReview') && reviewersChanged.value) {
    data.addReview = form.addReview.map(({ userId, sortOrder }) => ({ userId, sortOrder }))
  }
  const res = await post(SAVE_CONTRACTREVIEW_API, data, { silentForbiddenError: false })
  reviewersChanged.value = false
  return res
}

async function saveDraft () {
  saving.value = true
  try {
    const res = await save()
    validating.value = false
    formRef.value?.clearValidate()
    ElMessage.success(res.message || t('messages.saveSuccess'))
    notifyOpenerRefreshFormPending()
    if (!workflowReady.value) {
      const comment = approvalComment.value
      await load(form.formId)
      approvalComment.value = comment
    }
  } catch (error) {
    reportError(error)
  } finally {
    saving.value = false
  }
}

async function validate () {
  validating.value = true
  await nextTick()
  return formRef.value.validate().catch(async () => {
    await scrollToInvalidField(formRef.value)
    return false
  })
}

async function approve () {
  if (!workflowReady.value) return ElMessage.warning(label('workflowUnavailable'))
  if (!(await validate())) return
  try {
    const confirmKey = draft.value ? 'sendConfirm' : 'submitConfirm'
    await ElMessageBox.confirm(label(confirmKey + 'Message'), label(confirmKey + 'Title'), {
      confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning'
    })
  } catch {
    return
  }
  await submitApproval(async () => {
    if (editable('Save')) await save()
    return true
  })
}

async function reject (payload) {
  if (!(await validate())) return
  if (!form.isAddReviewStep && !payload.rejectReason.trim()) return ElMessage.warning(label('rejectReasonRequired'))
  saving.value = true
  try {
    if (editable('Save')) await save()
    await handleRejectConfirm(payload)
  } catch (error) {
    reportError(error)
  } finally {
    saving.value = false
  }
}

const fileInput = ref(null)
async function upload (event) {
  const files = Array.from(event.target.files)
  event.target.value = ''
  if (!files.length || uploading.value || !editable('Upload')) return
  uploading.value = true
  try {
    const params = new FormData()
    params.append('formId', form.formId)
    for (const file of files) params.append('files', file, file.name)
    const res = await post(UPLOAD_FILE_API, params, {
      headers: { 'Content-Type': 'multipart/form-data' }, timeout: UPLOAD_API_TIMEOUT, skipDedupe: true
    })
    form.attachment.push(...(res.data || []))
    ElMessage.success(res.message || label('uploadSuccess'))
  } catch (error) {
    reportError(error, label('uploadFailed'))
  } finally {
    uploading.value = false
  }
}

function formatFileSize (sizeKB) {
  if (!sizeKB && sizeKB !== 0) return '-'
  const size = Number(sizeKB)
  return size < 1024 ? `${size} KB` : `${(size / 1024).toFixed(2)} MB`
}

async function removeFile (row) {
  if (pendingFiles.has(row) || !editable('Upload')) return
  pendingFiles.add(row)
  try {
    const params = new FormData()
    params.append('attachmentId', row.attachmentId)
    params.append('attachmentPath', row.attachmentPath)
    await post(DELETE_FILE_API, params, { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true })
    form.attachment = form.attachment.filter(file => file.attachmentId !== row.attachmentId)
  } catch (error) {
    reportError(error, label('deleteFailed'))
  } finally {
    pendingFiles.delete(row)
  }
}

async function download (row) {
  if (pendingFiles.has(row)) return
  pendingFiles.add(row)
  try {
    await downloadFileFromUrl(resolveFileUrl(row.attachmentPath), row.attachmentName)
  } catch (error) {
    reportError(error)
  } finally {
    pendingFiles.delete(row)
  }
}

const drawer = ref(false)
const flowLoading = ref(false)
const overview = ref({ stepReviewList: [], rejectCount: 0 })
async function openWorkflow () {
  drawer.value = true
  flowLoading.value = true
  try {
    const params = new FormData()
    params.append('formId', form.formId)
    const { data } = await post(GET_FULL_REVIEW_FLOW_API, params, { headers: { 'Content-Type': 'multipart/form-data' } })
    overview.value = { ...data, stepReviewList: data.stepReviewList || data.stepReviewFlowList || [] }
  } catch (error) {
    drawer.value = false
    reportError(error, label('workflowLoadFailed'))
  } finally {
    flowLoading.value = false
  }
}

function viewDetail () {
  router.replace({ path: '/formbusiness/forms/contractreview/contractreview_v', query: { formId: form.formId } })
}

function notifyOpenerRefreshFormPending () {
  try {
    if (!window.opener || window.opener.closed) return
    window.opener.postMessage({ type: 'FORM_PENDING_REFRESH' }, window.location.origin)
  } catch {
    /* opener 跨域或不可用时忽略 */
  }
}

const FORM_PENDING_ROUTE_PATH = '/formbusiness/form-operate/formpending'
const FORMBUSINESS_MODULE_PATH = 'formbusiness'

function isPopupWindow () {
  try {
    return !!(window.opener && !window.opener.closed)
  } catch {
    return !!window.opener
  }
}

async function ensureFormbusinessModuleSelected () {
  if (
    pmenuStore.currentModuleId &&
    pmenuStore.currentModulePath === FORMBUSINESS_MODULE_PATH
  ) {
    return true
  }
  try {
    const res = await post(MODULE_API.GET_MODULES)

    const list = Array.isArray(res.data) ? res.data : []
    const matched = list.find((m) => {
      const seg = String(m?.path || '').split('/').filter(Boolean)[0]
      return seg === FORMBUSINESS_MODULE_PATH
    })
    if (!matched) return false
    const nameCn =
      matched.moduleNameCn || matched.ModuleNameCn || matched.moduleNameCh || matched.ModuleNameCh ||
      matched.moduleName || matched.ModuleName || ''
    const nameEn =
      matched.moduleNameEn || matched.ModuleNameEn || matched.moduleName || matched.ModuleName || ''
    pmenuStore.setCurrentPMenu(
      String(matched.moduleId || ''),
      nameCn || nameEn || FORMBUSINESS_MODULE_PATH,
      FORMBUSINESS_MODULE_PATH,
      nameCn,
      nameEn
    )
    return !!matched.moduleId
  } catch (error) {
    reportError(error)

    return false
  }
}

async function closeCurrentPage () {
  if (isPopupWindow()) {
    notifyOpenerRefreshFormPending()
    window.close()
    return
  }
  const ok = await ensureFormbusinessModuleSelected()
  if (ok) {
    router.push(FORM_PENDING_ROUTE_PATH)
  } else {
    router.push('/module-select')
  }
}
</script>

<style scoped>
@import '@/assets/styles/formbusiness-form.css';

.leave-form-page {
  height: 100%;
  overflow-y: auto;
  padding: 16px;
  box-sizing: border-box;
}

.leave-form-card {
  max-width: 1000px;
  margin: 0 auto;
  border: 1.5px solid #c0c4cc;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
}

.result-card {
  border: none;
  box-shadow: none;
}

.form-title {
  text-align: center;
  font-size: 20px;
  margin: 0;
  color: #303133;
}

.leave-form {
  padding: 0 20px;
}

.leave-form :deep(.el-form-item) {
  align-items: center;
}

.leave-form :deep(.el-form-item__label) {
  height: auto;
  padding-right: 6px;
  text-align: left;
  white-space: normal;
  text-wrap: balance;
  align-items: center;
  justify-content: flex-start;
  line-height: 1.3;
}

.leave-form .requirements-item :deep(.el-form-item__label) {
  padding-right: 12px;
  overflow-wrap: anywhere;
}

.leave-form :deep(.el-input-number),
.leave-form :deep(.el-date-editor),
.leave-form :deep(.el-select) {
  width: 100%;
}

.basic-info-row .el-form-item {
  margin-bottom: 0;
}

.basic-info-row + .basic-info-row { margin-top: 18px; }

.upload-section { width: 100%; }
.upload-actions { margin-bottom: 10px; }

.attachment-name {
  display: inline-block;
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  vertical-align: middle;
}

.hint {
  margin-top: 6px;
  color: var(--el-text-color-secondary);
  font-size: 12px;
  line-height: 1.5;
}

.form-actions-form-item { margin-top: 24px; }

.result-back-link {
  display: inline-block;
  margin: 0 8px;
  color: var(--el-color-primary);
  cursor: pointer;
}

.result-back-link:hover {
  text-decoration: underline;
}

.department-tooltip-field {
  display: block;
  width: 100%;
  min-width: 0;
}

.form-actions-row,
.form-actions-buttons {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px;
}

.form-actions-row { width: 100%; justify-content: space-between; }
.form-actions-buttons .el-button { width: 80px; }
.workflow-view-entry {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
  margin-left: auto;
}

.workflow-view-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.workflow-view-hint-text {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
  letter-spacing: 0.3px;
}

.workflow-view-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.workflow-view-icon .workflow-standard-icon {
  font-size: 22px;
  width: 22px;
  height: 22px;
  display: block;
}

.workflow-view-icon.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}

@media (max-width: 767px) {
  .leave-form-page { padding: 8px; }
  .leave-form { padding: 0; }
  .basic-info-row { row-gap: 12px; }
  .leave-form :deep(.el-form-item) { display: block; }
  .leave-form :deep(.el-form-item__label) { width: 100% !important; margin-bottom: 6px; }
}
</style>
