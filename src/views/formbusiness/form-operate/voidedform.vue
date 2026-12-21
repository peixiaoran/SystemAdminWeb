<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.voidedform.ariaFilterLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.voidedform.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.voidedform.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.voidedform.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.voidedform.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.voidedform.pleaseSelectFormGroup')"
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
            <el-form-item :label="$t('formbusiness.voidedform.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.voidedform.pleaseSelectFormType')"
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
            <el-form-item :label="$t('formbusiness.voidedform.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.voidedform.keyword')">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.voidedform.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.voidedform.startDate')"
                :end-placeholder="$t('formbusiness.voidedform.endDate')"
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
              {{ $t('formbusiness.voidedform.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table
          :data="formVoidedList"
          border
          stripe
          :header-cell-style="{ background: '#f5f7fa' }"
          v-loading="loading"
          class="conventional-table"
          :empty-text="$t('common.noData')"
        >
          <el-table-column type="index" :label="$t('formbusiness.voidedform.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.voidedform.formTypeName')" align="center" min-width="180" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.voidedform.formNo')" align="center" min-width="160">
            <template #default="{ row }">
              <el-link
                v-if="row.viewPath"
                type="primary"
                underline="never"
                @click="openFormPage(row, 'viewPath')"
              >
                {{ row.formNo || '-' }}
              </el-link>
              <span v-else>{{ row.formNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.voidedform.formStatus')" align="center" min-width="160">
            <template #default="{ row }">
              <el-tag type="danger" effect="dark" round>
                {{ row.formStatusName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.voidedform.applicantDate')" align="center" min-width="170">
            <template #default="{ row }">
              {{ formatApplicantDate(resolveApplicantDate(row)) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.voidedform.voidedDate')" align="center" min-width="170">
            <template #default="{ row }">
              {{ formatVoidedDate(row.voidedDate) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('common.operation')" min-width="200" fixed="right" align="center">
            <template #default="{ row }">
              <div class="voided-form-operation-cell">
                <el-button
                  type="primary"
                  link
                  :loading="printingFormIds.has(row.formId)"
                  @click="handlePrintForm(row)"
                >
                  {{ printingFormIds.has(row.formId) ? $t('formbusiness.voidedform.printing') : $t('formbusiness.voidedform.printPdf') }}
                </el-button>
                <el-button
                  type="danger"
                  size="small"
                  :loading="deletingFormId === row.formId"
                  :disabled="deleteLoading"
                  @click="handleDeleteForm(row)"
                >
                  {{ $t('formbusiness.voidedform.delete') }}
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
          @current-change="getFormVoidedList"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Filter } from '@element-plus/icons-vue'
import service, { post } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import { formatApplicantDate, resolveApplicantDate } from '@/utils/formApplicantDate'
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_FORM_VOIDED_PAGE_API,
  DELETE_FORM_API,
  PRINT_FORM_PDF_API,
  EXPORT_VOIDED_FORM_EXCEL_API
} from '@/config/api/formbusiness/form-operate/voidedform.js'

const { t } = useI18n()
const router = useRouter()

const FORM_DATA_OPTIONS = { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true }
const ALL_OPTION_VALUE = 0
const ALLOWED_PATH_PREFIXES = ['/formbusiness/']

const isUnsetFilter = (v) => v === '' || v === undefined || v === null

const FORM_URLENCODED_CONFIG = {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
}

const buildFormData = (params) => {
  const fd = new FormData()
  Object.entries(params).forEach(([k, v]) => fd.append(k, v ?? ''))
  return fd
}

const buildFormParams = (params) => {
  const formParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    formParams.append(key, value ?? '')
  })
  return formParams
}

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const resolveBlobErrorMessage = async (error, fallbackKey) => {
  const data = error?.response?.data
  if (data instanceof Blob) {
    try {
      const json = JSON.parse(await data.text())
      if (json?.message) return json.message
    } catch {
      // 非 JSON 响应，回退到通用错误文案
    }
  }
  return error?.message || t(fallbackKey)
}

const formatVoidedDate = (dateStr) => {
  if (!dateStr) return '-'
  try {
    const date = new Date(dateStr)
    return date.toLocaleDateString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    })
  } catch {
    return dateStr || '-'
  }
}

const loading = ref(false)
const formVoidedList = ref([])
const filterDialogVisible = ref(false)
const exporting = ref(false)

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
    showMessage(res?.message || t('formbusiness.voidedform.getFormGroupFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.voidedform.getFormGroupFailed'))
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
    showMessage(res?.message || t('formbusiness.voidedform.getFormTypeFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.voidedform.getFormTypeFailed'))
  }
}

const getFormVoidedList = async () => {
  loading.value = true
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
    const res = await post(GET_FORM_VOIDED_PAGE_API, params)
    if (res?.code === 200) {
      formVoidedList.value = res.data || []
      pagination.totalCount = Number(res.totalCount || 0)
      return
    }
    formVoidedList.value = []
    showMessage(res?.message || t('formbusiness.voidedform.getVoidedFormsFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    formVoidedList.value = []
    showMessage(t('formbusiness.voidedform.getVoidedFormsFailed'))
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
  getFormVoidedList()
}

const handleClearFilters = async () => {
  Object.assign(searchForm, defaultSearchForm())
  await getFormTypeOptions()
}

const handleClearFiltersAndSearch = async () => {
  await handleClearFilters()
  pagination.pageIndex = 1
  await getFormVoidedList()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  getFormVoidedList()
}

const deleteLoading = ref(false)
const deletingFormId = ref(null)
const printingFormIds = ref(new Set())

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
      throw new Error(t('formbusiness.voidedform.printFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.voidedform.printFailed')
      try {
        const json = JSON.parse(text)
        message = json?.message || message
      } catch {
        // 非 JSON 响应，使用默认失败文案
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
    showMessage(await resolveBlobErrorMessage(error, 'formbusiness.voidedform.printFailed'))
  } finally {
    printingFormIds.value.delete(row.formId)
  }
}

const handleExportExcel = async () => {
  exporting.value = true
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
    const blob = await service({
      url: EXPORT_VOIDED_FORM_EXCEL_API,
      method: 'post',
      data: params,
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.voidedform.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.voidedform.exportFailed')
      try {
        const json = JSON.parse(text)
        message = json?.message || message
      } catch {
        // 非 JSON 响应，使用默认失败文案
      }
      throw new Error(message)
    }

    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `voidedform_${Date.now()}.xlsx`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
  } catch (error) {
    showMessage(await resolveBlobErrorMessage(error, 'formbusiness.voidedform.exportFailed'))
  } finally {
    exporting.value = false
  }
}

const handleDeleteForm = async (row) => {
  const formId = row?.formId
  if (!formId) {
    showMessage(t('formbusiness.voidedform.deleteFailed'))
    return
  }
  try {
    await ElMessageBox.confirm(
      t('formbusiness.voidedform.deleteConfirm'),
      t('common.tip'),
      { type: 'warning' }
    )
  } catch {
    return
  }
  deleteLoading.value = true
  deletingFormId.value = formId
  try {
    const res = await post(
      DELETE_FORM_API,
      buildFormParams({ formId: String(formId) }),
      FORM_URLENCODED_CONFIG
    )
    if (res?.code === 200 && res.data === true) {
      showMessage(t('formbusiness.voidedform.deleteSuccess'), 'success')
      // 删掉当前页最后一条时回退一页，避免停在空白页
      if (formVoidedList.value.length === 1 && pagination.pageIndex > 1) {
        pagination.pageIndex -= 1
      }
      await getFormVoidedList()
      return
    }
    showMessage(res?.message || t('formbusiness.voidedform.deleteFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.voidedform.deleteFailed'))
  } finally {
    deleteLoading.value = false
    deletingFormId.value = null
  }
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

const openFormPage = (row, pathKey) => {
  if (!row?.[pathKey]) return
  const path = normalizePath(row[pathKey])
  if (!isPathSafe(path)) {
    showMessage(t('formbusiness.voidedform.getFailed'))
    return
  }
  const resolved = router.resolve({
    path,
    query: { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || '') }
  })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.voidedform.getFailed'))
    return
  }
  openPopupWindow(resolved.href, 'form_view')
}

onMounted(async () => {
  await getFormGroupOptions()
  await getFormTypeOptions()
  await getFormVoidedList()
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

.voided-form-operation-cell {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 12px;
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
