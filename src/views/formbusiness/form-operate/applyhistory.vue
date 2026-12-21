<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.applyhistory.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.applyhistory.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="primary"
            :icon="Document"
            :disabled="selectedRows.length === 0"
            :loading="batchPrinting"
            @click="handleBatchPrintForm"
          >
            {{ $t('formbusiness.applyhistory.batchPrint') }}
          </el-button>
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.applyhistory.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.applyhistory.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.applyhistory.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.applyhistory.pleaseSelectFormGroup')"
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
            <el-form-item :label="$t('formbusiness.applyhistory.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.applyhistory.pleaseSelectFormType')"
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
            <el-form-item :label="$t('formbusiness.applyhistory.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.applyhistory.keyword')">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.applyhistory.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.applyhistory.startDate')"
                :end-placeholder="$t('formbusiness.applyhistory.endDate')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DDTHH:mm:ss"
                style="width: 100%;"
              />
            </el-form-item>
          </div>
        </el-form>

        <template #footer>
          <div class="filter-dialog-footer">
            <el-button @click="handleClearFilters">
              {{ $t('formbusiness.applyhistory.clearAll') }}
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
          <el-table-column type="index" :label="$t('formbusiness.applyhistory.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.applyhistory.formTypeName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.applyhistory.formNo')" align="center" min-width="200">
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
          <el-table-column :label="$t('formbusiness.applyhistory.applicantDate')" align="center" min-width="150">
            <template #default="{ row }">
              {{ formatApplicantDate(resolveApplicantDate(row)) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.applyhistory.formStatus')" align="center" min-width="160">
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
          <el-table-column prop="applyUserName" :label="$t('formbusiness.applyhistory.applyUserName')" align="center" min-width="140" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="$t('formbusiness.applyhistory.applyUserDeptName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column
            :label="$t('formbusiness.applyhistory.operation')"
            align="center"
            min-width="250"
            fixed="right"
          >
            <template #default="{ row }">
              <div class="apply-history-operation-cell">
                <el-link
                  v-if="canShowWithdraw(row)"
                  class="apply-history-withdraw-link"
                  underline="never"
                  @click="handleWithdrawForm(row)"
                >
                  {{ $t('formbusiness.applyhistory.withdraw') }}
                </el-link>
                <el-link
                  v-if="canShowWithdraw(row)"
                  class="apply-history-withdraw-link"
                  underline="never"
                  @click="handleWithdrawAndVoidForm(row)"
                >
                  {{ $t('formbusiness.applyhistory.withdrawAndVoid') }}
                </el-link>
                <span v-if="!canShowWithdraw(row) && !canShowPrint(row)">—</span>
                <el-button
                  v-if="canShowPrint(row)"
                  type="primary"
                  link
                  :loading="printingFormIds.has(row.formId)"
                  @click="handlePrintForm(row)"
                >
                  {{ printingFormIds.has(row.formId) ? $t('formbusiness.applyhistory.printing') : $t('formbusiness.applyhistory.printPdf') }}
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.pageIndex"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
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
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Filter, Document } from '@element-plus/icons-vue'
import service, { post, isHandled } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import { formatApplicantDate, resolveApplicantDate } from '@/utils/formApplicantDate'
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_APPLY_HISTORY_PAGE_API,
  WITHDRAW_FORM_API,
  WITHDRAW_AND_VOID_FORM_API,
  GET_FORM_PENDING_USERS_API,
  PRINT_FORM_PDF_API,
  PRINT_FORM_PDF_BATCH_API,
  EXPORT_APPLY_HISTORY_EXCEL_API
} from '@/config/api/formbusiness/form-operate/applyhistory.js'

const { t } = useI18n()
const router = useRouter()

const FORM_DATA_OPTIONS = { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true }
const ALL_OPTION_VALUE = 0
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

/**
 * 下载类接口（responseType: 'blob'）失败时，axios 对非 2xx 状态码会直接 reject，
 * 此时 error.response.data 仍是 Blob，不读取的话只能看到 axios 泛化的
 * "Request failed with status code xxx"，看不到后端真实的失败原因（如具体校验信息）。
 */
const resolveBlobErrorMessage = async (error, fallbackKey) => {
  const data = error?.response?.data
  if (data instanceof Blob) {
    try {
      const json = JSON.parse(await data.text())
      if (json?.message) return json.message
    } catch {
    }
  }
  return error?.message || t(fallbackKey)
}

const appliedKeyword = ref('')

const normalizeStatus = (row) => String(row?.formStatus ?? '').trim().toLowerCase()

const getFormStatusTagType = (row) => {
  const s = normalizeStatus(row)
  if (s === 'approved') return 'success'
  if (s === 'underreview') return 'warning'
  if (s === 'rejected') return 'danger'
  if (s === 'voided') return 'info'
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

const formatDateValue = (date) => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

const getDefaultDateRange = () => {
  const end = new Date()
  const start = new Date(end.getFullYear(), end.getMonth() - 1, end.getDate())
  if (start.getMonth() === end.getMonth()) {
    start.setDate(0)
  }
  return [`${formatDateValue(start)}T00:00:00`, `${formatDateValue(end)}T23:59:59`]
}

const defaultSearchForm = () => ({
  formGroupId: '',
  formTypeId: '',
  formNo: '',
  keyword: '',
  dateRange: getDefaultDateRange()
})

const searchForm = reactive(defaultSearchForm())

const pagination = reactive({
  pageIndex: 1,
  pageSize: 10,
  totalCount: 0
})

const normalizeFilterValue = (value) =>
  isUnsetFilter(value) ? String(ALL_OPTION_VALUE) : String(value)

const getFormGroupOptions = async () => {
  try {
    const res = await post(GET_FORMGROUP_DROPDOWN_API, {})
    if (res?.code === 200) {
      formGroupOptions.value = res.data || []
      return
    }
    showMessage(res?.message || t('formbusiness.applyhistory.getFormGroupFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.applyhistory.getFormGroupFailed'))
  }
}

const getFormTypeOptions = async () => {
  formTypeOptions.value = []
  searchForm.formTypeId = ''
  if (isUnsetFilter(searchForm.formGroupId)) return
  try {
    const res = await post(GET_FORMTYPE_DROPDOWN_API, buildFormData({ formGroupId: String(searchForm.formGroupId) }), FORM_DATA_OPTIONS)
    if (res?.code === 200) {
      formTypeOptions.value = res.data || []
      return
    }
    showMessage(res?.message || t('formbusiness.applyhistory.getFormTypeFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.applyhistory.getFormTypeFailed'))
  }
}

const getFormList = async () => {
  loading.value = true
  reviewersCache.clear()
  try {
    const [startDate, endDate] = searchForm.dateRange || []
    const params = {
      formGroupId: normalizeFilterValue(searchForm.formGroupId),
      formTypeId: normalizeFilterValue(searchForm.formTypeId),
      formNo: searchForm.formNo || '',
      keyword: searchForm.keyword || '',
      startDate: startDate || null,
      endDate: endDate || null,
      pageIndex: String(pagination.pageIndex),
      pageSize: String(pagination.pageSize),
      totalCount: String(pagination.totalCount || 0)
    }
    const res = await post(GET_APPLY_HISTORY_PAGE_API, params)
    if (res?.code === 200) {
      formList.value = res.data || []
      pagination.totalCount = Number(res.totalCount || 0)
      selectedRows.value = []
      appliedKeyword.value = params.keyword
      return
    }
    formList.value = []
    showMessage(res?.message || t('formbusiness.applyhistory.getApplyHistoryFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    formList.value = []
    showMessage(t('formbusiness.applyhistory.getApplyHistoryFailed'))
  } finally {
    loading.value = false
  }
}

const handleFormGroupChange = () => {
  getFormTypeOptions()
}

const handleSearch = () => {
  filterDialogVisible.value = false
  pagination.pageIndex = 1
  getFormList()
}

const handleClearFilters = async () => {
  Object.assign(searchForm, defaultSearchForm())
  await getFormTypeOptions()
}

const handleClearFiltersAndSearch = async () => {
  await handleClearFilters()
  pagination.pageIndex = 1
  await getFormList()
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
  // 不加 noopener：子页面签核完成后需要通过 window.opener 通知本页面刷新列表
  window.open(href, '_blank')
}

const openFormPage = (row) => {
  if (!row?.viewPath) return
  const path = normalizePath(row.viewPath)
  if (!isPathSafe(path)) {
    showMessage(t('formbusiness.applyhistory.getFailed'))
    return
  }
  const query = { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || ''), type: 'View' }
  if (appliedKeyword.value) {
    query.keyword = appliedKeyword.value
  }
  const resolved = router.resolve({ path, query })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.applyhistory.getFailed'))
    return
  }
  openPopupWindow(resolved.href)
}

const isSuccessCode = (code) => String(code) === '200'

// 撤回：由后端按「审批中，或已驳回但未退回申请人步骤」返回 canWithdraw，避免前端猜步骤
const canShowWithdraw = (row) => row?.canWithdraw === true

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
    if (res?.code === 200) {
      const list = Array.isArray(res.data) ? res.data : []
      reviewersCache.set(formId, list)
      formPendingReviewersList.value = list
      return
    }
    formPendingReviewersError.value = res?.message || t('formbusiness.formpending.getFormPendingReviewersFailed')
  } catch {
    if (seq !== reviewersRequestSeq) return
    formPendingReviewersError.value = t('formbusiness.formpending.getFormPendingReviewersFailed')
  } finally {
    if (seq === reviewersRequestSeq) {
      formPendingReviewersLoading.value = false
    }
  }
}

const canViewPendingReviewers = (row) =>
  !!row?.formId && ['underreview', 'rejected'].includes(normalizeStatus(row))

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
      throw new Error(t('formbusiness.applyhistory.printFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.applyhistory.printFailed')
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
    showMessage(await resolveBlobErrorMessage(error, 'formbusiness.applyhistory.printFailed'))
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
      formNo: '',
      startDate: startDate || null,
      endDate: endDate || null,
      pageIndex: String(pagination.pageIndex),
      pageSize: String(pagination.pageSize),
      totalCount: String(pagination.totalCount || 0)
    }
    const blob = await service({
      url: EXPORT_APPLY_HISTORY_EXCEL_API,
      method: 'post',
      data: params,
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.applyhistory.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.applyhistory.exportFailed')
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
    link.download = `applyhistory_${Date.now()}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    showMessage(await resolveBlobErrorMessage(error, 'formbusiness.applyhistory.exportFailed'))
  } finally {
    exporting.value = false
  }
}

const handleBatchPrintForm = async () => {
  if (selectedRows.value.length === 0) {
    showMessage(t('formbusiness.applyhistory.pleaseSelectFormsToPrint'), 'warning')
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
      throw new Error(t('formbusiness.applyhistory.batchPrintFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.applyhistory.batchPrintFailed')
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
    showMessage(await resolveBlobErrorMessage(error, 'formbusiness.applyhistory.batchPrintFailed'))
  } finally {
    batchPrinting.value = false
  }
}

const handleWithdrawForm = async (row) => {
  if (!row?.formId) return
  try {
    await ElMessageBox.confirm(
      t('formbusiness.applyhistory.withdrawConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  loading.value = true
  try {
    const res = await post(
      WITHDRAW_FORM_API,
      buildFormData({ formId: String(row.formId) }),
      FORM_DATA_OPTIONS
    )
    if (isHandled(res)) {
      // 错误已由 request.js 提示，无需再按成功处理
    } else if (isSuccessCode(res?.code)) {
      const successMsg = res?.message || res?.data || t('formbusiness.applyhistory.withdrawSuccess')
      showMessage(typeof successMsg === 'string' ? successMsg : t('formbusiness.applyhistory.withdrawSuccess'), 'success')
      await getFormList()
    } else {
      showMessage(res?.message || t('formbusiness.applyhistory.withdrawFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
    }
  } catch {
    showMessage(t('formbusiness.applyhistory.withdrawFailed'))
  } finally {
    loading.value = false
  }
}

const handleWithdrawAndVoidForm = async (row) => {
  if (!row?.formId) return
  try {
    await ElMessageBox.confirm(
      t('formbusiness.applyhistory.withdrawAndVoidConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  loading.value = true
  try {
    const res = await post(
      WITHDRAW_AND_VOID_FORM_API,
      buildFormData({ formId: String(row.formId) }),
      FORM_DATA_OPTIONS
    )
    if (isHandled(res)) {
      // 错误已由 request.js 提示，无需再按成功处理
    } else if (isSuccessCode(res?.code)) {
      const successMsg = res?.message || res?.data || t('formbusiness.applyhistory.withdrawAndVoidSuccess')
      showMessage(typeof successMsg === 'string' ? successMsg : t('formbusiness.applyhistory.withdrawAndVoidSuccess'), 'success')
      await getFormList()
    } else {
      showMessage(res?.message || t('formbusiness.applyhistory.withdrawAndVoidFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
    }
  } catch {
    showMessage(t('formbusiness.applyhistory.withdrawAndVoidFailed'))
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  await getFormGroupOptions()
  await getFormTypeOptions()
  await getFormList()
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.table-container {
  min-width: 0;
}

.conventional-table :deep(.el-table) {
  min-width: 1280px;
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

.apply-history-operation-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
}

.apply-history-operation-cell :deep(.apply-history-withdraw-link) {
  color: #e67e22;
}

.apply-history-operation-cell :deep(.apply-history-withdraw-link:hover) {
  color: #f39c4a;
}

.filter-dialog .form-row .el-form-item {
  flex: 0 0 calc(50% - 10px);
}

.filter-dialog .form-row .el-form-item:last-child {
  margin-right: 0;
}

.filter-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}

</style>
