<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.advancedquery.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.advancedquery.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.advancedquery.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.advancedquery.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog advanced-filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.advancedquery.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.advancedquery.pleaseSelectFormGroup')"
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
            <el-form-item :label="$t('formbusiness.advancedquery.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.advancedquery.pleaseSelectFormType')"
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
            <el-form-item :label="$t('formbusiness.advancedquery.formStatus')">
              <el-select
                v-model="searchForm.formStatus"
                :placeholder="$t('formbusiness.advancedquery.pleaseSelect')"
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
            <el-form-item :label="$t('formbusiness.advancedquery.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.advancedquery.keyword')" style="flex: 1;">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.advancedquery.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.advancedquery.startDate')"
                :end-placeholder="$t('formbusiness.advancedquery.endDate')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DDTHH:mm:ss"
                style="width: 100%;"
              />
            </el-form-item>
          </div>

          <div class="condition-section">
            <div class="condition-header">
              <span class="condition-title">{{ $t('formbusiness.advancedquery.conditionTitle') }}</span>
              <span class="condition-tip">{{ $t('formbusiness.advancedquery.conditionTip') }}</span>
              <el-button type="primary" link @click="addCondition">
                {{ $t('formbusiness.advancedquery.addCondition') }}
              </el-button>
            </div>
            <div
              v-for="(cond, index) in searchForm.conditions"
              :key="cond.key"
              class="condition-row"
            >
              <el-select v-model="cond.field" style="width: 150px;">
                <el-option
                  v-for="item in conditionFieldOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <el-select v-model="cond.operator" style="width: 110px;">
                <el-option
                  v-for="item in conditionOperatorOptions"
                  :key="item.value"
                  :label="item.label"
                  :value="item.value"
                />
              </el-select>
              <el-input
                v-model="cond.value"
                clearable
                :placeholder="$t('formbusiness.advancedquery.conditionValuePlaceholder')"
                style="flex: 1;"
              />
              <el-button
                type="danger"
                link
                @click="removeCondition(index)"
              >
                {{ $t('formbusiness.advancedquery.removeCondition') }}
              </el-button>
            </div>
            <div v-if="searchForm.conditions.length === 0" class="condition-empty">
              {{ $t('formbusiness.advancedquery.noConditions') }}
            </div>
          </div>
        </el-form>

        <template #footer>
          <div class="filter-dialog-footer">
            <el-button @click="handleClearFilters">
              {{ $t('formbusiness.advancedquery.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table
          :data="formList"
          border
          stripe
          :empty-text="$t('common.noData')"
          :header-cell-style="{ background: '#f5f7fa', whiteSpace: 'nowrap' }"
          v-loading="loading"
          class="conventional-table"
        >
          <el-table-column type="index" :label="$t('formbusiness.advancedquery.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.advancedquery.formTypeName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.advancedquery.formNo')" align="center" min-width="190">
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
          <el-table-column :label="$t('formbusiness.advancedquery.applicantDate')" align="center" min-width="150">
            <template #default="{ row }">
              {{ formatApplicantDate(resolveApplicantDate(row)) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.advancedquery.formStatus')" align="center" min-width="150">
            <template #default="{ row }">
              <el-tag :type="getFormStatusTagType(row)" effect="dark" round>
                {{ row.formStatusName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="applyUserName" :label="$t('formbusiness.advancedquery.applyUserName')" align="center" min-width="150" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="$t('formbusiness.advancedquery.applyUserDeptName')" align="center" min-width="230" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.advancedquery.operation')" align="center" min-width="120" fixed="right">
            <template #default="{ row }">
              <el-button
                v-if="canShowPrint(row)"
                type="primary"
                link
                :loading="printingFormIds.has(row.formId)"
                @click="handlePrintForm(row)"
              >
                {{ printingFormIds.has(row.formId) ? $t('formbusiness.advancedquery.printing') : $t('formbusiness.advancedquery.printPdf') }}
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
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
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
  GET_ADVANCED_QUERY_PAGE_API,
  PRINT_FORM_PDF_API,
  EXPORT_ADVANCED_QUERY_EXCEL_API
} from '@/config/api/formbusiness/compre-query/advancedquery.js'

const { t } = useI18n()
const router = useRouter()

const DEBOUNCE_MS = 300
let searchTimer = null
let conditionKeySeed = 0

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

const normalizeStatus = (row) => String(row?.formStatus ?? '').trim().toLowerCase()

const getFormStatusTagType = (row) => {
  const s = normalizeStatus(row)
  if (s === 'approved') return 'success'
  if (s === 'underreview') return 'warning'
  if (s === 'rejected') return 'danger'
  if (s === 'voided') return 'danger'
  return 'primary'
}

const createCondition = () => ({
  key: ++conditionKeySeed,
  field: 'formNo',
  operator: 'contains',
  value: ''
})

const appliedKeyword = ref('')
const loading = ref(false)
const exporting = ref(false)
const formList = ref([])
const printingFormIds = ref(new Set())
const filterDialogVisible = ref(false)

const formGroupOptions = ref([])
const formTypeOptions = ref([])
const formStatusOptions = ref([])

const conditionFieldOptions = computed(() => ([
  { value: 'formNo', label: t('formbusiness.advancedquery.fieldFormNo') },
  { value: 'applicant', label: t('formbusiness.advancedquery.fieldApplicant') },
  { value: 'department', label: t('formbusiness.advancedquery.fieldDepartment') },
  { value: 'formContent', label: t('formbusiness.advancedquery.fieldFormContent') },
  { value: 'attachment', label: t('formbusiness.advancedquery.fieldAttachment') },
  { value: 'addReviewer', label: t('formbusiness.advancedquery.fieldAddReviewer') }
]))

const conditionOperatorOptions = computed(() => ([
  { value: 'contains', label: t('formbusiness.advancedquery.opContains') },
  { value: 'equals', label: t('formbusiness.advancedquery.opEquals') }
]))

const defaultSearchForm = () => ({
  formGroupId: '',
  formTypeId: '',
  formStatus: '',
  formNo: '',
  keyword: '',
  dateRange: [],
  conditions: [createCondition()]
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
    reportError(error, t('formbusiness.advancedquery.getFormGroupFailed'))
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
    reportError(error, t('formbusiness.advancedquery.getFormTypeFailed'))
  }
}

const getFormStatusOptions = async () => {
  try {
    const res = await post(GET_FORMSTATUS_DROPDOWN_API, {})

    formStatusOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.advancedquery.getFormStatusFailed'))
  }
}

const buildConditions = () =>
  (searchForm.conditions || [])
    .filter((cond) => String(cond.value ?? '').trim() !== '')
    .map((cond) => ({
      field: cond.field,
      operator: cond.operator,
      value: String(cond.value).trim()
    }))

const buildParams = () => {
  const [startDate, endDate] = searchForm.dateRange || []
  return {
    formGroupId: normalizeFilterValue(searchForm.formGroupId),
    formTypeId: normalizeFilterValue(searchForm.formTypeId),
    formStatus: normalizeFilterValue(searchForm.formStatus),
    formNo: searchForm.formNo || '',
    keyword: searchForm.keyword || '',
    startDate: startDate || null,
    endDate: endDate || null,
    conditions: buildConditions(),
    pageIndex: String(pagination.pageIndex),
    pageSize: String(pagination.pageSize),
    totalCount: String(pagination.totalCount || 0)
  }
}

const getFormList = async () => {
  loading.value = true
  try {
    const params = buildParams()
    const res = await post(GET_ADVANCED_QUERY_PAGE_API, params)

    formList.value = res.data || []
    pagination.totalCount = Number(res.totalCount || 0)
    appliedKeyword.value = params.keyword
    return
  } catch (error) {
    formList.value = []
    reportError(error, t('formbusiness.advancedquery.getAdvancedQueryFailed'))
  } finally {
    loading.value = false
  }
}

const handleFormGroupChange = () => {
  getFormTypeOptions()
}

const addCondition = () => {
  searchForm.conditions.push(createCondition())
}

const removeCondition = (index) => {
  searchForm.conditions.splice(index, 1)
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

const openFormPage = (row) => {
  if (!row?.viewPath) return
  const path = normalizePath(row.viewPath)
  if (!isPathSafe(path)) {
    showMessage(t('formbusiness.advancedquery.getFailed'))
    return
  }
  const query = { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || ''), type: 'Verification' }
  if (appliedKeyword.value) {
    query.keyword = appliedKeyword.value
  }
  const resolved = router.resolve({ path, query })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.advancedquery.getFailed'))
    return
  }
  window.open(resolved.href, '_blank')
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
      throw new Error(t('formbusiness.advancedquery.printFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.advancedquery.printFailed')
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

const handleExportExcel = async () => {
  exporting.value = true
  try {
    const blob = await service({
      url: EXPORT_ADVANCED_QUERY_EXCEL_API,
      method: 'post',
      data: buildParams(),
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.advancedquery.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.advancedquery.exportFailed')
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
    link.download = `advancedquery_${Date.now()}.xlsx`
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
  min-width: 1380px;
}

.advanced-filter-dialog {
  max-height: 60vh;
  overflow-y: auto;
}

.filter-dialog .form-row .el-form-item {
  flex: 0 0 calc(50% - 10px);
}

.filter-dialog .form-row .el-form-item:last-child {
  margin-right: 0;
}

.condition-section {
  padding: 12px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  background-color: #fafafa;
}

.condition-header {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 10px;
}

.condition-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.condition-tip {
  flex: 1;
  font-size: 12px;
  color: #909399;
}

.condition-row {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 8px;
}

.condition-row:last-child {
  margin-bottom: 0;
}

.condition-empty {
  padding: 8px 0;
  text-align: center;
  color: #909399;
  font-size: 13px;
}

.filter-dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
