<template>
  <div class="leave-form-page">
    <el-config-provider :locale="elementPlusLocale">
    <FormSkeleton v-if="loading && !resultState.visible" readonly />

    <el-card
      v-else-if="resultState.visible"
      class="leave-form-card result-card"
      shadow="never"
    >
      <el-result
        class="result-content"
        :class="{ 'result-content--bad-request': resultState.variant === 'badRequest' }"
        :icon="resultState.status"
        :title="resultState.variant === 'badRequest' ? resultState.detailMessage : t(resultState.titleKey)"
      >
        <template #sub-title>
          <p v-if="resultState.variant === 'badRequest'" class="documentcirculate-bad-request-desc">
            {{ t('formbusiness.documentcirculate.badRequestHint') }}
          </p>
          <span v-else class="result-subtitle-text">{{ t(resultState.subTitleKey) }}</span>
        </template>
        <template #extra>
          <div class="result-actions">
            <span class="result-back-link" @click="closeCurrentPage">[ {{ t('formbusiness.documentcirculate.backToFormPending') }} ]</span>
          </div>
        </template>
      </el-result>
    </el-card>

    <template v-else>
    <el-card class="leave-form-card" shadow="never">
      <div class="form-title-row">
        <h2 class="form-title">{{ t('formbusiness.documentcirculate.formTitle') }}</h2>
      </div>
      <el-divider style="margin: 22px 0;"></el-divider>

      <el-form ref="formRef" :model="form" label-width="100px" class="leave-form" :validate-on-rule-change="false">

        <el-row v-if="isAnyStepFieldVisible(['FormNo', 'ApplyDate'])" :gutter="16" class="basic-info-row" style="justify-content: flex-start;">
          <el-col v-if="isStepFieldVisible('FormNo')" :span="8">
            <el-form-item :label="t('formbusiness.documentcirculate.formNo')" prop="formNo">
              <KeywordHighlightField :value="form.formNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('ApplyDate')" :span="8">
            <el-form-item :label="t('formbusiness.documentcirculate.applyDate')" prop="applyDate">
              <KeywordHighlightField
                :value="form.applyDate"
                :keyword="searchKeyword"
                :placeholder="t('formbusiness.documentcirculate.pleaseSelectApplyDate')"
                :prefix-icon="Calendar"
                style="width: 100%;"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row
          v-if="isAnyStepFieldVisible(['UserNo', 'UserName', 'Department'])"
          :gutter="16"
          align="middle"
          class="basic-info-row"
        >
          <el-col v-if="isStepFieldVisible('UserNo')" :span="8">
            <el-form-item :label="t('formbusiness.documentcirculate.applicantUserNo')" prop="applicantUserNo">
              <KeywordHighlightField :value="form.applicantUserNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('UserName')" :span="8">
            <el-form-item :label="t('formbusiness.documentcirculate.applicantUserName')" prop="applicantUserName">
              <KeywordHighlightField :value="form.applicantUserName" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('Department')" :span="8">
            <el-form-item :label="t('formbusiness.documentcirculate.applicantDeptName')" prop="applicantDeptName">
              <el-tooltip :content="String(form.applicantDeptName || '')" :disabled="!form.applicantDeptName" placement="top">
                <span style="display: block; width: 100%; min-width: 0;">
                  <KeywordHighlightField :value="form.applicantDeptName" :keyword="searchKeyword" />
                </span>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider v-if="isAnyStepFieldVisible(['FormNo', 'ApplyDate', 'UserNo', 'UserName', 'Department'])"></el-divider>

        <el-row v-if="isStepFieldVisible('IssueDept')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.issueDept')" prop="issueDept">
              <el-tooltip :content="String(form.issueDept || '')" :disabled="!form.issueDept" placement="top">
                <span style="display: block; width: 100%; min-width: 0;">
                  <KeywordHighlightField :value="form.issueDept" :keyword="searchKeyword" />
                </span>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('CirculationPurpose')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.circulationPurpose')" prop="circulationPurpose">
              <KeywordHighlightField :value="form.circulationPurpose" :keyword="searchKeyword" multiline :rows="4" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('ContentSummary')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.contentSummary')" prop="contentSummary" class="content-summary-item">
              <div class="content-summary-editor is-disabled">
                <div class="content-summary-body" v-html="highlightedContentSummary"></div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('Upload') || uploadedAttachments.length > 0" :gutter="16" class="attachment-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.attachments')">
              <div class="upload-section">
                <el-table :data="uploadedAttachments" border size="small" class="attachment-table">
                  <el-table-column type="index" width="55" align="center" label="#" />
                  <el-table-column :label="t('formbusiness.documentcirculate.fileName')" min-width="150">
                    <template #default="{ row }">
                      <span
                        style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap;"
                        :title="getAttachmentName(row)"
                        v-html="highlightKeywordHtml(getAttachmentName(row), searchKeyword)"
                      ></span>
                    </template>
                  </el-table-column>
                  <el-table-column :label="t('formbusiness.documentcirculate.fileSize')" width="100" align="center">
                    <template #default="{ row }">
                      {{ formatFileSize(getAttachmentSizeKb(row)) }}
                    </template>
                  </el-table-column>
                  <el-table-column :label="t('common.operation')" width="170" align="center">
                    <template #default="{ row }">
                      <el-button
                        type="primary"
                        link
                        size="small"
                        :loading="downloadingKeys.has(getAttachmentKey(row))"
                        :disabled="downloadingKeys.has(getAttachmentKey(row))"
                        @click="handleDownload(row)"
                      >
                        {{ t('formbusiness.documentcirculate.download') }}
                      </el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider v-if="isAddReviewVisible()" class="add-review-divider"></el-divider>

        <!-- 加审人员：固定 5 行，顺序 1-5（查看页只读，无操作列） -->
        <el-row v-if="isAddReviewVisible()" :gutter="16" class="add-review-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.addReview')">
              <el-table :data="addReviewRows" border size="small" class="add-review-table">
                <el-table-column
                  prop="sortOrder"
                  :label="t('formbusiness.documentcirculate.addReviewSortOrder')"
                  width="70"
                  align="center"
                />
                <el-table-column
                  :label="t('formbusiness.documentcirculate.addReviewDepartment')"
                  min-width="180"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.deptName, searchKeyword)"></span>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="t('formbusiness.documentcirculate.addReviewUserNo')"
                  width="130"
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.userNo, searchKeyword)"></span>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="t('formbusiness.documentcirculate.addReviewUserName')"
                  width="190"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.userName, searchKeyword)"></span>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider class="approval-divider"></el-divider>

        <el-row v-if="isStepFieldVisible('Comments')" :gutter="16" class="approval-comment-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.documentcirculate.approvalComment')">
              <KeywordHighlightField :value="approvalComment" :keyword="searchKeyword" multiline :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item class="form-actions-form-item">
              <div class="form-actions-row">
                <div v-if="String(form.formStatus ?? '').trim().toLowerCase() !== 'approved'" class="workflow-view-entry">
                  <div class="workflow-view-hint">
                    <span class="workflow-view-hint-text">{{ t('formbusiness.documentcirculate.viewFullWorkflowHint') }}</span>
                  </div>
                  <el-tooltip :content="t('formbusiness.documentcirculate.viewFullWorkflow')" placement="top">
                    <span
                      class="workflow-view-icon"
                      :class="{ 'is-disabled': !form.formId }"
                      @click="openWorkflowDrawer"
                    >
                      <el-icon class="workflow-standard-icon"><Share /></el-icon>
                    </span>
                  </el-tooltip>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <ReviewLogCard :records="reviewRecordList" i18n-prefix="formbusiness.documentcirculate" />

    </template>

    <WorkflowDrawer
      v-if="!resultState.visible"
      :visible="workflowDrawerVisible"
      @update:visible="workflowDrawerVisible = $event"
      :loading="workflowDrawerLoading"
      :overview="workflowOverview"
      i18n-prefix="formbusiness.documentcirculate"
    />
    </el-config-provider>
  </div>
</template>

<script setup>
import { Share } from '@element-plus/icons-vue'
import { reactive, ref, computed, onMounted } from 'vue'
import i18n from '@/i18n'
import { ElMessage, reportError } from '@/utils/message'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import { Calendar } from '@element-plus/icons-vue'
import ReviewLogCard from '../components/reviewlogcard.vue'
import FormSkeleton from '../components/formskeleton.vue'
import WorkflowDrawer from '../components/workflowdrawer.vue'
import KeywordHighlightField from '../components/keywordhighlightfield.vue'
import { post } from '@/utils/request'
import { useFormPage } from '@/composables/useFormReviewActions'
import {
  GET_DOCUMENTCIRCULATE_API,
  GET_FULL_REVIEW_FLOW_API,
} from '@/config/api/formbusiness/forms/documentcirculate'
import { MODULE_API } from '@/config/api/modulemenu/menu'
import { resolveFileUrl, downloadFileFromUrl } from '@/utils/fileUrl'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePMenuStore } from '@/stores/pmenu'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import { resolveRouteKeyword, highlightKeywordHtml, highlightHtmlContent } from '@/utils/keywordHighlight'
import '@/assets/styles/keywordHighlight.css'

const { t, locale } = i18n.global

const elementPlusLocale = computed(() => (locale.value === 'en-US' ? en : zhCn))

const formRef = ref(null)
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const pmenuStore = usePMenuStore()

const searchKeyword = ref('')

const loading = ref(true)

const workflowDrawerVisible = ref(false)
const workflowDrawerLoading = ref(false)
const workflowOverview = reactive({
  formId: '',
  rejectCount: 0,
  stepReviewList: []
})

const resultState = reactive({
  visible: false,
  variant: 'standard',
  detailMessage: '',
  status: 'success',
  titleKey: 'formbusiness.documentcirculate.approvalResultTitle',
  subTitleKey: 'formbusiness.documentcirculate.approvalResultSubTitle'
})

const approvalComment = ref('')
const reviewRecordList = ref([])
const stepFieldPermissionMap = ref({})
const uploadedAttachments = ref([])

/* ---------------- 加审人员（查看页只读，仅显隐受权限控制） ---------------- */

const ADD_REVIEW_MAX_ROWS = 5
// 后端加审字典存在 AddReivew 拼写，两种键都判断，避免键名不匹配时误放行
const ADD_REVIEW_FIELD_KEYS = ['AddReview', 'AddReivew']

const createAddReviewRows = () =>
  Array.from({ length: ADD_REVIEW_MAX_ROWS }, (_, idx) => ({
    sortOrder: idx + 1,
    userId: '',
    userNo: '',
    userName: '',
    deptName: ''
  }))

const addReviewRows = ref(createAddReviewRows())

// 权限键缺失时 isStepFieldVisible 默认返回 true，故用 every：任一拼写判否即隐藏
function isAddReviewVisible () {
  return ADD_REVIEW_FIELD_KEYS.every((key) => isStepFieldVisible(key))
}

/** 详情反填：按 sortOrder 归位，顺序缺失或越界则顺延填入空行 */
function applyAddReviewList (list) {
  const rows = createAddReviewRows()
  if (Array.isArray(list)) {
    for (const item of list) {
      if (!item) continue
      const userId = item.userId
      if (userId == null || String(userId) === '') continue
      const sortOrder = Number(item.sortOrder)
      const row = (Number.isInteger(sortOrder) && sortOrder >= 1 && sortOrder <= ADD_REVIEW_MAX_ROWS)
        ? rows[sortOrder - 1]
        : rows.find((r) => !r.userId)
      if (!row) continue
      row.userId = String(userId)
      row.userNo = item.userNo ?? ''
      row.userName = item.userName ?? ''
      row.deptName = item.deptName ?? ''
    }
  }
  addReviewRows.value = rows
}

const form = reactive({
  formId: '',
  formNo: '',
  formStatus: '',
  formStatusName: '',
  applyDate: '',
  applicantUserNo: '',
  applicantUserName: '',
  applicantDeptName: '',
  applicantDeptId: '',
  issueDept: '',
  circulationPurpose: '',
  contentSummary: ''
})

// 只读展示直接渲染富文本 HTML（含内联样式），关键字命中按文本节点标黄，不影响原格式
const highlightedContentSummary = computed(() => highlightHtmlContent(form.contentSummary, searchKeyword.value))

async function fetchFullReviewFlow () {
  const formId = String(form.formId || '')
  if (!formId) return
  workflowDrawerLoading.value = true
  try {
    const formData = new window.FormData()
    formData.append('formId', formId)
    formData.append('ReviewUserId', String(userStore.userId || ''))
    const res = await post(GET_FULL_REVIEW_FLOW_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })

    const data = res.data || {}
    workflowOverview.formId = data.formId || ''
    workflowOverview.rejectCount = Number(data.rejectCount) || 0
    workflowOverview.stepReviewList = Array.isArray(data.stepReviewList)
      ? data.stepReviewList
      : (Array.isArray(data.stepReviewFlowList) ? data.stepReviewFlowList : [])
  } catch (error) {
    workflowDrawerVisible.value = false

    reportError(error, t('formbusiness.documentcirculate.workflowLoadFailed'))
  } finally {
    workflowDrawerLoading.value = false
  }
}

function openWorkflowDrawer () {
  if (!form.formId) {
    ElMessage.warning(t('formbusiness.documentcirculate.workflowNeedFormId'))
    return
  }
  workflowDrawerVisible.value = true
  fetchFullReviewFlow()
}

function normalizeFieldKey (fieldKey) {
  return String(fieldKey ?? '').replace(/\s+/g, '')
}

function normalizePermissionFlag (val, defaultValue = true) {
  if (val === undefined || val === null || val === '') return defaultValue
  return Number(val) === 1
}

function applyStepFieldPermissions (list) {
  const map = {}
  if (Array.isArray(list)) {
    for (const item of list) {
      const fieldKey = item?.fieldName ?? item?.FieldName ?? item?.fieldKey ?? item?.FieldKey
      if (!fieldKey) continue
      const isVisible = normalizePermissionFlag(item.isVisible ?? item.IsVisible, true)
      const key = normalizeFieldKey(fieldKey)
      const prev = map[key]
      // 同一 fieldKey 在权限列表中出现多次时，取更严格（更受限）的一条，避免被后一条静默覆盖
      map[key] = { isVisible: prev ? (prev.isVisible && isVisible) : isVisible, isEditable: false }
    }
  }
  stepFieldPermissionMap.value = map
}

function isStepFieldVisible (fieldKey) {
  const perm = stepFieldPermissionMap.value[normalizeFieldKey(fieldKey)]
  if (!perm) return true
  return perm.isVisible
}

function isAnyStepFieldVisible (fieldKeys) {
  return fieldKeys.some(key => isStepFieldVisible(key))
}

function showBadRequestResult (message) {
  const msg = typeof message === 'string' ? message.trim() : ''
  resultState.variant = 'badRequest'
  resultState.detailMessage = msg || t('formbusiness.documentcirculate.badRequestFallbackMessage')
  resultState.visible = true
  resultState.status = 'error'
  resultState.titleKey = ''
  resultState.subTitleKey = ''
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

function notifyOpenerRefreshFormPending () {
  try {
    if (!window.opener || window.opener.closed) return
    window.opener.postMessage({ type: 'FORM_PENDING_REFRESH' }, window.location.origin)
  } catch {
    /* opener 跨域或不可用时忽略 */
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

function bindFormData (data) {
  Object.assign(form, {
    formId: data.formId != null ? String(data.formId) : '',
    formNo: data.formNo || '',
    formStatus: data.formStatus || '',
    formStatusName: data.formStatusName || '',
    applyDate: data.applicantDate || '',
    applicantUserNo: data.applicantUserNo || '',
    applicantUserName: data.applicantUserName || '',
    applicantDeptName: data.applicantDeptName || '',
    issueDept: data.issueDept || '',
    circulationPurpose: data.circulationPurpose || '',
    contentSummary: data.contentSummary || ''
  })

  const attachmentList = data.attachment
  if (Array.isArray(attachmentList)) {
    uploadedAttachments.value = attachmentList.filter(Boolean)
  }

  const reviewRecords = data.reviewRecord
  if (Array.isArray(reviewRecords)) {
    reviewRecordList.value = [...reviewRecords].sort((a, b) => {
      const ta = a.reviewDateTime ? new Date(a.reviewDateTime).getTime() : 0
      const tb = b.reviewDateTime ? new Date(b.reviewDateTime).getTime() : 0
      return ta - tb
    })
  }

  applyStepFieldPermissions(
    data.stepFieldPermission ??
      data.stepFieldPermissionList ??
      data.StepFieldPermissionList ??
      data.StepFieldPermission
  )

  applyAddReviewList(data.addReview)
}

async function getDocumentCirculateDetail (formId) {
  try {
    const res = await post(
      GET_DOCUMENTCIRCULATE_API,
      new URLSearchParams({ formId: String(formId || ''), type: String(route.query.type || 'View') }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
      }
    )

    bindFormData(res.data || {})
  } catch (error) {
    if (!error.silent) showBadRequestResult(error.message)
    reportError(error)
  }
}

function formatFileSize (sizeKB) {
  if (!sizeKB && sizeKB !== 0) return '-'
  const size = Number(sizeKB)
  if (size < 1024) return `${size} KB`
  return `${(size / 1024).toFixed(2)} MB`
}

function getAttachmentName (row) {
  return row?.attachmentName ?? row?.fileName ?? ''
}

function getAttachmentPath (row) {
  return row?.attachmentPath ?? row?.filePath ?? ''
}

function getAttachmentSizeKb (row) {
  return row?.attachmentSize ?? row?.fileSize
}

const downloadingKeys = reactive(new Set())

function getAttachmentKey (row) {
  return String(row?.attachmentId ?? row?.fileId ?? '') || String(getAttachmentPath(row) ?? '')
}

async function handleDownload (file) {
  const url = resolveFileUrl(getAttachmentPath(file))
  if (!url) return
  const key = getAttachmentKey(file)
  if (downloadingKeys.has(key)) return
  downloadingKeys.add(key)
  try {
    await downloadFileFromUrl(url, getAttachmentName(file))
  } finally {
    downloadingKeys.delete(key)
  }
}

const { syncRouteLanguage, resolveTokenFormId } = useFormPage({
  route,
  router,
  resultState,
  showBadRequestResult
})

onMounted(async () => {
  try {
    await syncRouteLanguage()
    loading.value = true
    searchKeyword.value = resolveRouteKeyword(route)

    const routeToken = route.query.token || route.query.Token || getLocationQueryParam('token', 'Token')
    if (routeToken) {
      const tokenFormId = await resolveTokenFormId(String(routeToken))
      if (tokenFormId) {
        form.formId = tokenFormId
        await getDocumentCirculateDetail(tokenFormId)
      }
      return
    }

    const routeFormId = route.query.formId || route.params?.formId
    if (routeFormId) {
      form.formId = String(routeFormId)
      await getDocumentCirculateDetail(form.formId)
    }
  } catch (error) {
    reportError(error, t('formbusiness.messages.loadError'))
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.leave-form-page {
  position: relative;
  padding: 16px;
  height: 100%;
  overflow-y: scroll;
  box-sizing: border-box;
}

/* 骨架屏：内边距、标签列宽、控件高度与真实表单一一对应 */
.review-log-card.leave-form-card {
  margin-top: 10px;
}

.leave-form-card {
  max-width: 1000px;
  margin: 0 auto;
  border: 1.5px solid #c0c4cc;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  background: #ffffff;
  overflow: visible;
}

.leave-form-card :deep(.el-card__body) {
  overflow: visible;
}

.result-card {
  min-height: calc(100vh - 32px);
  border: none;
  box-shadow: none;
}

/* 结果内容只做水平居中：body 撑满卡片宽度，垂直方向仍从卡片顶部开始 */
.result-card :deep(.el-card__body) {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
}

.result-content {
  width: 100%;
}

/* 说明文字统一限宽，长句换行后仍保持居中 */
.result-content :deep(.el-result__subtitle) {
  max-width: 640px;
}

.result-subtitle-text {
  display: block;
  font-size: 15px;
  line-height: 1.7;
  color: var(--el-text-color-regular);
}

/* 操作区：按钮与文字链使用固定间距，避免两个链接挤在一起 */
.result-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px 40px;
}

.result-back-link {
  color: var(--el-color-primary);
  cursor: pointer;
  font-size: 14px;
  letter-spacing: 0.5px;
  transition: opacity 0.2s ease;
}

.result-back-link:hover {
  opacity: 0.75;
}

.result-content--bad-request :deep(.el-result__title) {
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  color: #303133;
  word-break: break-word;
  white-space: pre-wrap;
}

.result-content--bad-request :deep(.el-result__subtitle) {
  margin-top: 14px;
}

.documentcirculate-bad-request-desc {
  max-width: 520px;
  margin: 0 auto;
  text-align: center;
  font-size: 13px;
  line-height: 1.6;
  color: #909399;
}

.form-title-row {
  text-align: center;
  margin-bottom: 24px;
}

.form-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.leave-form {
  padding: 0 20px;
}

.leave-form :deep(.el-input__wrapper),
.leave-form :deep(.el-select .el-input__wrapper),
.leave-form :deep(.el-date-editor) {
  border-color: #c0c4cc;
}

.leave-form :deep(.el-form-item) {
  align-items: center;
}

.leave-form :deep(.el-form-item__label) {
  text-align: left;
  white-space: normal;
  word-break: break-word;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  line-height: 1.2;
}

.basic-info-row .el-form-item {
  margin-bottom: 0;
}

.basic-info-row + .basic-info-row {
  margin-top: 18px;
}

.content-summary-item :deep(.el-form-item__content) {
  align-items: flex-start;
}

.content-summary-editor {
  width: 100%;
  border: 1px solid #c0c4cc;
  border-radius: 4px;
  overflow: hidden;
}

.content-summary-editor.is-disabled {
  background: var(--el-disabled-bg-color, #f5f7fa);
  border-color: var(--el-disabled-border-color, #e4e7ed);
  color: var(--el-disabled-text-color, #a8abb2);
  cursor: not-allowed;
}

.content-summary-editor.is-disabled .content-summary-toolbar,
.content-summary-editor.is-disabled .content-summary-body {
  cursor: not-allowed;
  pointer-events: none;
}

.content-summary-body {
  padding: 10px 12px;
  min-height: 180px;
  max-height: 420px;
  overflow-y: auto;
  outline: none;
  font-size: 14px;
  line-height: 1.6;
  color: #303133;
}

.content-summary-editor.is-disabled .content-summary-body {
  color: var(--el-disabled-text-color, #a8abb2);
}

.content-summary-editor.is-disabled .content-summary-body :deep(mark) {
  color: inherit;
}

.content-summary-body :deep(p) {
  margin: 0 0 8px;
}

.content-summary-body :deep(ul),
.content-summary-body :deep(ol) {
  padding-left: 20px;
  margin: 0 0 8px;
}

.content-summary-body :deep(blockquote) {
  margin: 0 0 8px;
  padding-left: 12px;
  border-left: 3px solid #dcdfe6;
  color: #909399;
}

.content-summary-body :deep(table) {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0 0 8px;
}

.content-summary-body :deep(th),
.content-summary-body :deep(td) {
  min-width: 60px;
  border: 1px solid #dcdfe6;
  padding: 6px 8px;
  vertical-align: top;
}

.content-summary-body :deep(th) {
  background: #f5f7fa;
  font-weight: 600;
  text-align: left;
}

.content-summary-body :deep(pre) {
  background: #282c34;
  color: #f5f5f5;
  padding: 10px 12px;
  border-radius: 4px;
  overflow-x: auto;
  margin: 0 0 8px;
}

.content-summary-body :deep(hr) {
  border: none;
  border-top: 1px solid #dcdfe6;
  margin: 12px 0;
}

.approval-comment-row :deep(.el-form-item) {
  align-items: flex-start;
}

.approval-divider {
  margin: 6px 0 24px;
}

.add-review-table {
  width: 100%;
}

.attachment-row :deep(.el-form-item__label),
.approval-comment-row :deep(.el-form-item__label) {
  min-height: 32px;
}

.upload-section {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
}

.attachment-table {
  width: 100%;
}

.approval-comment-row {
  margin-top: 12px;
}

.approval-comment-row .el-form-item {
  margin-bottom: 6px;
}

.form-actions-form-item {
  margin-top: 24px;
}

.form-actions-form-item :deep(.el-form-item__content) {
  width: 100%;
}

.form-actions-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  gap: 12px;
  flex-wrap: wrap;
}

.workflow-view-entry {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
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

</style>
