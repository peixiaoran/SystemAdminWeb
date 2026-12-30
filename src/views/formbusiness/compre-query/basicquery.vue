<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.basicquery.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.basicquery.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-tooltip :content="$t('common.selectRowsToExport')" :disabled="selectedRows.length > 0" placement="top">
            <span style="display: inline-flex; margin-right: 12px;">
              <el-button
                type="primary"
                :disabled="selectedRows.length === 0"
                :loading="batchPrinting"
                @click="handleBatchPrintForm"
              >
                {{ $t('formbusiness.basicquery.batchPrint') }}
              </el-button>
            </span>
          </el-tooltip>
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.basicquery.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.basicquery.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.basicquery.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.basicquery.pleaseSelectFormGroup')"
                filterable
                clearable
                style="width: 100%;"
                @change="handleFormGroupChange"
              >
                <el-option
                  v-for="item in formGroupOptions"
                  :key="item.formGroupId"
                  :label="item.formGroupName"
                  :value="item.formGroupId"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.basicquery.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.basicquery.pleaseSelectFormType')"
                filterable
                clearable
                style="width: 100%;"
              >
                <el-option
                  v-for="item in formTypeOptions"
                  :key="item.formTypeId"
                  :label="item.formTypeName"
                  :value="item.formTypeId"
                />
              </el-select>
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.basicquery.formStatus')">
              <el-select
                v-model="searchForm.formStatus"
                :placeholder="$t('formbusiness.basicquery.pleaseSelect')"
                filterable
                clearable
                style="width: 100%;"
              >
                <el-option
                  v-for="item in formStatusOptions"
                  :key="item.formStatus"
                  :label="item.formStatusName"
                  :value="item.formStatus"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.basicquery.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.basicquery.keyword')">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.basicquery.dateRange')">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="daterange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.basicquery.startDate')"
                :end-placeholder="$t('formbusiness.basicquery.endDate')"
                value-format="YYYY-MM-DD"
                style="width: 100%;"
              />
            </el-form-item>
          </div>
        </el-form>

        <template #footer>
          <div class="filter-dialog-footer">
            <el-button @click="handleClearFilters">
              {{ $t('formbusiness.basicquery.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table
          ref="formTableRef"
          :data="formList"
          border
          stripe
          :empty-text="$t('common.noData')"
          :header-cell-style="{ background: '#f5f7fa' }"
          v-loading="loading"
          class="conventional-table"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="50" align="center" fixed :selectable="canShowPrint" />
          <el-table-column type="index" :label="$t('formbusiness.basicquery.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.basicquery.formTypeName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.basicquery.formNo')" align="center" min-width="200">
            <template #default="{ row }">
              <el-link
                v-if="row.viewPath"
                type="primary"
                underline="never"
                @click="openFormPage(row)"
              >
                {{ row.formNo || '-' }}
              </el-link>
              <span v-else>{{ row.formNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.basicquery.applicantDate')" align="center" min-width="150">
            <template #default="{ row }">
              {{ formatApplicantDate(resolveApplicantDate(row)) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.basicquery.formStatus')" align="center" min-width="160">
            <template #default="{ row }">
              <el-tag :type="getFormStatusTagType(row)" effect="dark" round>
                {{ row.formStatusName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('formbusiness.formpending.pendingReviewers')"
            align="center"
            min-width="110"
          >
            <template #default="{ row }">
              <el-popover
                v-if="canViewPendingReviewers(row)"
                trigger="hover"
                placement="top"
                :width="620"
                :show-after="150"
                :hide-after="80"
                @show="loadFormPendingReviewers(row)"
              >
                <template #reference>
                  <el-link
                    type="primary"
                    underline="never"
                    class="form-pending-reviewers-link"
                  >
                    {{ $t('common.view') }}
                  </el-link>
                </template>
                <div
                  v-loading="formPendingReviewersLoading && reviewersFormId === String(row.formId)"
                  class="form-pending-reviewers-popover"
                >
                  <el-table
                    v-if="reviewersFormId === String(row.formId) && !formPendingReviewersLoading && formPendingReviewersList.length"
                    :data="formPendingReviewersList"
                    size="small"
                    border
                    stripe
                    max-height="300"
                    :header-cell-style="{ textAlign: 'center', background: '#f5f7fa' }"
                    :cell-style="{ textAlign: 'center' }"
                  >
                    <el-table-column
                      prop="stepName"
                      :label="$t('formbusiness.formpending.stepName')"
                      min-width="170"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      prop="appointmentTypeName"
                      :label="$t('formbusiness.formpending.appointmentType')"
                      min-width="120"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    >
                      <template #default="{ row: r }">{{ r.appointmentTypeName || '-' }}</template>
                    </el-table-column>
                    <el-table-column
                      prop="reviewUserName"
                      :label="$t('formbusiness.formpending.reviewerUserName')"
                      min-width="140"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      :label="$t('formbusiness.formpending.agentUserName')"
                      min-width="130"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    >
                      <template #default="{ row: r }">{{ r.agentUserName || '-' }}</template>
                    </el-table-column>
                  </el-table>
                  <div
                    v-else-if="reviewersFormId === String(row.formId) && !formPendingReviewersLoading"
                    class="form-pending-reviewers-empty"
                  >
                    {{ formPendingReviewersError || $t('formbusiness.formpending.noFormPendingReviewers') }}
                  </div>
                </div>
              </el-popover>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column prop="applyUserName" :label="$t('formbusiness.basicquery.applyUserName')" align="center" min-width="140" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="$t('formbusiness.basicquery.applyUserDeptName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column
            :label="$t('formbusiness.basicquery.operation')"
            align="center"
            min-width="160"
            fixed="right"
          >
            <template #default="{ row }">
              <el-button
                v-if="canShowPrint(row)"
                type="primary"
                link
                :loading="printingFormIds.has(row.formId)"
                @click="handlePrintForm(row)"
              >
                {{ printingFormIds.has(row.formId) ? $t('formbusiness.basicquery.printing') : $t('formbusiness.basicquery.printPdf') }}
              </el-button>
              <span v-if="!canShowPrint(row)">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.pageIndex"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 15, 20, 50, 100]"
          :total="pagination.totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="getFormList"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, reportError } from '@/utils/message'
import { Filter } from '@element-plus/icons-vue'
import service, { post } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import { formatApplicantDate, resolveApplicantDate } from '@/utils/formApplicantDate'
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_FORMSTATUS_DROPDOWN_API,
  GET_BASIC_FORM_QUERY_PAGE_API,
  GET_FORM_PENDING_USERS_API,
  PRINT_FORM_PDF_API,
  PRINT_FORM_PDF_BATCH_API,
  EXPORT_FORM_QUERY_EXCEL_API
} from '@/config/api/formbusiness/compre-query/basicquery.js'

const { t } = useI18n()
const router = useRouter()

const DEBOUNCE_MS = 300
let searchTimer = null

const FORM_DATA_OPTIONS = { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true }
const ALLOWED_PATH_PREFIXES = ['/formbusiness/']

const isUnsetFilter = (v) => v === '' || v === undefined || v === null

const buildFormData = (params) => {
  const fd = new FormData()
  Object.entries(params).forEach(([k, v]) => fd.append(k, v ?? ''))
  return fd
}

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

// 解析下载接口 Blob 响应中的错误信息

const appliedKeyword = ref('')

const normalizeStatus = (row) => String(row?.formStatus ?? '').trim().toLowerCase()

const isUnderReview = (row) => normalizeStatus(row) === 'underreview'

const canViewPendingReviewers = (row) =>
  !!row?.formId && ['underreview', 'rejected'].includes(normalizeStatus(row))

const getFormStatusTagType = (row) => {
  const s = normalizeStatus(row)
  if (s === 'approved') return 'success'
  if (s === 'underreview') return 'warning'
  if (s === 'rejected') return 'danger'
  if (s === 'voided') return 'danger'
  return 'primary'
}

const loading = ref(false)
const formList = ref([])
const printingFormIds = ref(new Set())
const formTableRef = ref(null)
const selectedRows = ref([])
const batchPrinting = ref(false)
const exporting = ref(false)
const filterDialogVisible = ref(false)
const formPendingReviewersLoading = ref(false)
const formPendingReviewersList = ref([])
const formPendingReviewersError = ref('')
const reviewersFormId = ref('')
const reviewersCache = new Map()
let reviewersRequestSeq = 0

const formGroupOptions = ref([])
const formTypeOptions = ref([])
const formStatusOptions = ref([])

const defaultSearchForm = () => ({
  formGroupId: '',
  formTypeId: '',
  formStatus: '',
  formNo: '',
  keyword: '',
  dateRange: []
})

const searchForm = reactive(defaultSearchForm())

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const normalizeFilterValue = (value) => isUnsetFilter(value) ? '' : String(value)

const getFormGroupOptions = async () => {
  try {
    const res = await post(GET_FORMGROUP_DROPDOWN_API, {})

    formGroupOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.basicquery.getFormGroupFailed'))
  }
}

const getFormTypeOptions = async () => {
  formTypeOptions.value = []
  searchForm.formTypeId = ''
  if (isUnsetFilter(searchForm.formGroupId)) return
  try {
    const res = await post(GET_FORMTYPE_DROPDOWN_API, buildFormData({ formGroupId: String(searchForm.formGroupId) }), FORM_DATA_OPTIONS)

    formTypeOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.basicquery.getFormTypeFailed'))
  }
}

const getFormStatusOptions = async () => {
  try {
    const res = await post(GET_FORMSTATUS_DROPDOWN_API, {})

    formStatusOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.basicquery.getFormStatusFailed'))
  }
}

const getFormList = async () => {
  reviewersCache.clear()
  loading.value = true
  try {
    const [startDate, endDate] = searchForm.dateRange || []
    const params = {
      formGroupId: normalizeFilterValue(searchForm.formGroupId),
      formTypeId: normalizeFilterValue(searchForm.formTypeId),
      formStatus: normalizeFilterValue(searchForm.formStatus),
      formNo: searchForm.formNo || '',
      keyword: searchForm.keyword || '',
      startDate: startDate || null,
      endDate: endDate || null,
      pageIndex: String(pagination.pageIndex),
      pageSize: String(pagination.pageSize),
      totalCount: String(pagination.totalCount || 0)
    }
    const res = await post(GET_BASIC_FORM_QUERY_PAGE_API, params)

    formList.value = res.data || []
    pagination.totalCount = Number(res.totalCount || 0)
    selectedRows.value = []
    appliedKeyword.value = params.keyword
    return
  } catch (error) {
    formList.value = []
    reportError(error, t('formbusiness.basicquery.getBasicFormQueryFailed'))
  } finally {
    loading.value = false
  }
}

const handleFormGroupChange = () => {
  getFormTypeOptions()
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    getFormList()
  }, DEBOUNCE_MS)
}

const handleSearch = () => {
  filterDialogVisible.value = false
  scheduleSearch()
}

const handleClearFilters = async () => {
  Object.assign(searchForm, defaultSearchForm())
  await getFormTypeOptions()
}

const handleClearFiltersAndSearch = async () => {
  await handleClearFilters()
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  getFormList()
}

const normalizePath = (p) => {
  if (!p || typeof p !== 'string') return ''
  const path = p.trim().replace(/^#/, '')
  return path.startsWith('/') ? path : `/${path}`
}

const isPathSafe = (path) => {
  if (!path) return false
  if (/^[a-zA-Z][a-zA-Z0-9+\-.]*:/.test(path)) return false
  if (/[<>"'`]/.test(path)) return false
  return ALLOWED_PATH_PREFIXES.some(prefix => path.startsWith(prefix))
}

const isRouteValid = (resolved) => {
  if (!resolved?.matched?.length) return false
  return !resolved.matched.some(r => r.path === '/:pathMatch(.*)*')
}

const openPopupWindow = (href) => {
  window.open(href, '_blank')
}

const openFormPage = (row) => {
  if (!row?.viewPath) return
  const path = normalizePath(row.viewPath)
  if (!isPathSafe(path)) {
    showMessage(t('formbusiness.basicquery.getFailed'))
    return
  }
  const query = { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || ''), type: 'Verification' }
  if (appliedKeyword.value) {
    query.keyword = appliedKeyword.value
  }
  const resolved = router.resolve({ path, query })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.basicquery.getFailed'))
    return
  }
  openPopupWindow(resolved.href)
}

const loadFormPendingReviewers = async (row) => {
  if (!row?.formId) return
  const formId = String(row.formId)
  const seq = ++reviewersRequestSeq
  reviewersFormId.value = formId
  formPendingReviewersError.value = ''

  if (reviewersCache.has(formId)) {
    formPendingReviewersList.value = reviewersCache.get(formId)
    formPendingReviewersLoading.value = false
    return
  }

  formPendingReviewersList.value = []
  formPendingReviewersLoading.value = true
  try {
    const res = await post(
      GET_FORM_PENDING_USERS_API,
      buildFormData({ formId }),
      FORM_DATA_OPTIONS
    )

    if (seq !== reviewersRequestSeq) return

    const list = Array.isArray(res.data) ? res.data : []
    reviewersCache.set(formId, list)
    formPendingReviewersList.value = list
    return
  } catch (error) {
    reportError(error)

    if (seq !== reviewersRequestSeq) return
    formPendingReviewersError.value = t('formbusiness.formpending.getFormPendingReviewersFailed')
  } finally {
    if (seq === reviewersRequestSeq) {
      formPendingReviewersLoading.value = false
    }
  }
}

const canShowPrint = (row) =>
  !!row?.formId && normalizeStatus(row) === 'approved'

const handlePrintForm = async (row) => {
  if (!row?.formId || printingFormIds.value.has(row.formId)) return
  printingFormIds.value.add(row.formId)
  try {
    const blob = await service({
      url: PRINT_FORM_PDF_API,
      method: 'post',
      data: buildFormData({ formId: String(row.formId) }),
      headers: { 'Content-Type': 'multipart/form-data' },
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.basicquery.printFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.basicquery.printFailed')
      try {
        const json = JSON.parse(text)
        message = json?.message || message
      } catch {
      }
      throw new Error(message)
    }

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    const ext = blob.type && blob.type.includes('zip') ? 'zip' : 'pdf'
    link.download = `${row.formNo || 'form'}.${ext}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    reportError(error)
  } finally {
    printingFormIds.value.delete(row.formId)
  }
}

const handleSelectionChange = (selection) => {
  selectedRows.value = selection
}

const handleExportExcel = async () => {
  exporting.value = true
  try {
    const [startDate, endDate] = searchForm.dateRange || []
    const params = {
      formGroupId: normalizeFilterValue(searchForm.formGroupId),
      formTypeId: normalizeFilterValue(searchForm.formTypeId),
      formStatus: normalizeFilterValue(searchForm.formStatus),
      formNo: searchForm.formNo || '',
      keyword: searchForm.keyword || '',
      startDate: startDate || null,
      endDate: endDate || null,
      pageIndex: String(pagination.pageIndex),
      pageSize: String(pagination.pageSize),
      totalCount: String(pagination.totalCount || 0)
    }
    const blob = await service({
      url: EXPORT_FORM_QUERY_EXCEL_API,
      method: 'post',
      data: params,
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.basicquery.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.basicquery.exportFailed')
      try {
        const json = JSON.parse(text)
        message = json?.message || message
      } catch {
      }
      throw new Error(message)
    }

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `basicquery_${Date.now()}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    reportError(error)
  } finally {
    exporting.value = false
  }
}

const handleBatchPrintForm = async () => {
  if (selectedRows.value.length === 0) {
    showMessage(t('formbusiness.basicquery.pleaseSelectFormsToPrint'), 'warning')
    return
  }
  batchPrinting.value = true
  try {
    const formIds = selectedRows.value.map((row) => String(row.formId))
    const blob = await service({
      url: PRINT_FORM_PDF_BATCH_API,
      method: 'post',
      data: formIds,
      headers: { 'Content-Type': 'application/json' },
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.basicquery.batchPrintFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.basicquery.batchPrintFailed')
      try {
        const json = JSON.parse(text)
        message = json?.message || message
      } catch {
      }
      throw new Error(message)
    }

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `forms_${Date.now()}.zip`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)

    formTableRef.value?.clearSelection()
    selectedRows.value = []
  } catch (error) {
    reportError(error)
  } finally {
    batchPrinting.value = false
  }
}

onMounted(async () => {
  await getFormGroupOptions()
  await getFormTypeOptions()
  await getFormStatusOptions()
  await getFormList()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.table-container {
  min-width: 0;
}

.conventional-table :deep(.el-table) {
  min-width: 1180px;
}

.form-pending-reviewers-link {
  line-height: 1.2;
}

.form-pending-reviewers-popover {
  min-width: 200px;
  min-height: 84px;
}

.form-pending-reviewers-empty {
  padding: 24px 0;
  text-align: center;
  color: #909399;
  font-size: 13px;
}

.filter-dialog .form-row .el-form-item {
  flex: 0 0 calc(50% - 10px);
}

.filter-dialog .form-row .el-form-item:last-child {
  margin-right: 0;
}

.filter-dialog .form-row:last-of-type .el-form-item {
  flex: 0 0 auto;
  width: calc(50% - 10px);
}

.filter-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
