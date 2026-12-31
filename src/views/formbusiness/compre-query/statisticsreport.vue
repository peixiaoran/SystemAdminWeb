<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.statisticsreport.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.statisticsreport.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.statisticsreport.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.statisticsreport.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.statisticsreport.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.statisticsreport.pleaseSelectFormGroup')"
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
            <el-form-item :label="$t('formbusiness.statisticsreport.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.statisticsreport.pleaseSelectFormType')"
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
            <el-form-item :label="$t('formbusiness.statisticsreport.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.statisticsreport.startDate')"
                :end-placeholder="$t('formbusiness.statisticsreport.endDate')"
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
              {{ $t('formbusiness.statisticsreport.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="report-content" v-loading="loading">
        <div class="summary-grid">
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.totalCount') }}</div>
            <div class="summary-value">{{ summary.totalCount }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.pendingSubmitCount') }}</div>
            <div class="summary-value summary-value--primary">{{ summary.pendingSubmitCount }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.underReviewCount') }}</div>
            <div class="summary-value summary-value--warning">{{ summary.underReviewCount }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.rejectedCount') }}</div>
            <div class="summary-value summary-value--danger">{{ summary.rejectedCount }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.approvedCount') }}</div>
            <div class="summary-value summary-value--success">{{ summary.approvedCount }}</div>
          </div>
          <div class="summary-card">
            <div class="summary-label">{{ $t('formbusiness.statisticsreport.voidedCount') }}</div>
            <div class="summary-value summary-value--muted">{{ summary.voidedCount }}</div>
          </div>
        </div>

        <div class="table-container report-table-container">
          <el-table
            :data="reportItems"
            border
            stripe
            :empty-text="$t('common.noData')"
            :header-cell-style="{ background: '#f5f7fa', whiteSpace: 'nowrap' }"
            class="conventional-table"
          >
            <el-table-column type="index" :label="$t('formbusiness.statisticsreport.index')" width="70" align="center" fixed />
            <el-table-column prop="formGroupName" :label="$t('formbusiness.statisticsreport.formGroupName')" align="center" min-width="180" show-overflow-tooltip />
            <el-table-column prop="formTypeName" :label="$t('formbusiness.statisticsreport.formTypeName')" align="center" min-width="240" show-overflow-tooltip />
            <el-table-column prop="totalCount" :label="$t('formbusiness.statisticsreport.totalCount')" align="center" min-width="120" />
            <el-table-column prop="pendingSubmitCount" :label="$t('formbusiness.statisticsreport.pendingSubmitCount')" align="center" min-width="130" />
            <el-table-column prop="underReviewCount" :label="$t('formbusiness.statisticsreport.underReviewCount')" align="center" min-width="130" />
            <el-table-column prop="rejectedCount" :label="$t('formbusiness.statisticsreport.rejectedCount')" align="center" min-width="130" />
            <el-table-column prop="approvedCount" :label="$t('formbusiness.statisticsreport.approvedCount')" align="center" min-width="130" />
            <el-table-column prop="voidedCount" :label="$t('formbusiness.statisticsreport.voidedCount')" align="center" min-width="130" />
            <el-table-column :label="$t('formbusiness.statisticsreport.approvalRate')" align="center" min-width="130">
              <template #default="{ row }">
                {{ formatRate(row.approvedCount, row.totalCount) }}
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { ElMessage, reportError } from '@/utils/message'
import { Filter } from '@element-plus/icons-vue'
import service, { post } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_STATISTICS_REPORT_API,
  EXPORT_STATISTICS_REPORT_EXCEL_API
} from '@/config/api/formbusiness/compre-query/statisticsreport.js'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

const FORM_DATA_OPTIONS = { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true }

const isUnsetFilter = (v) => v === '' || v === undefined || v === null

const buildFormData = (params) => {
  const fd = new FormData()
  Object.entries(params).forEach(([k, v]) => fd.append(k, v ?? ''))
  return fd
}

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const loading = ref(false)
const exporting = ref(false)
const filterDialogVisible = ref(false)
const reportItems = ref([])
const summary = reactive({
  totalCount: 0,
  pendingSubmitCount: 0,
  underReviewCount: 0,
  rejectedCount: 0,
  approvedCount: 0,
  voidedCount: 0
})

const formGroupOptions = ref([])
const formTypeOptions = ref([])

const defaultSearchForm = () => ({
  formGroupId: '',
  formTypeId: '',
  dateRange: []
})

const searchForm = reactive(defaultSearchForm())

const normalizeFilterValue = (value) => isUnsetFilter(value) ? '' : String(value)

const formatRate = (approved, total) => {
  const totalValue = Number(total)
  const approvedValue = Number(approved)
  if (!totalValue || !Number.isFinite(totalValue) || !Number.isFinite(approvedValue)) return '0%'
  return `${((approvedValue / totalValue) * 100).toFixed(1)}%`
}

const getFormGroupOptions = async () => {
  try {
    const res = await post(GET_FORMGROUP_DROPDOWN_API, {})

    formGroupOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.statisticsreport.getFormGroupFailed'))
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
    reportError(error, t('formbusiness.statisticsreport.getFormTypeFailed'))
  }
}

const buildParams = () => {
  const [startDate, endDate] = searchForm.dateRange || []
  return {
    formGroupId: normalizeFilterValue(searchForm.formGroupId),
    formTypeId: normalizeFilterValue(searchForm.formTypeId),
    startDate: startDate || null,
    endDate: endDate || null
  }
}

const applyReport = (data) => {
  const result = data || {}
  const resultSummary = result.summary || {}
  summary.totalCount = Number(resultSummary.totalCount || 0)
  summary.pendingSubmitCount = Number(resultSummary.pendingSubmitCount || 0)
  summary.underReviewCount = Number(resultSummary.underReviewCount || 0)
  summary.rejectedCount = Number(resultSummary.rejectedCount || 0)
  summary.approvedCount = Number(resultSummary.approvedCount || 0)
  summary.voidedCount = Number(resultSummary.voidedCount || 0)
  reportItems.value = Array.isArray(result.items) ? result.items : []
}

const getReport = async () => {
  loading.value = true
  try {
    const res = await post(GET_STATISTICS_REPORT_API, buildParams())

    applyReport(res.data)
    return
  } catch (error) {
    applyReport(null)
    reportError(error, t('formbusiness.statisticsreport.getReportFailed'))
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
    getReport()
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

const handleExportExcel = async () => {
  exporting.value = true
  try {
    const blob = await service({
      url: EXPORT_STATISTICS_REPORT_EXCEL_API,
      method: 'post',
      data: buildParams(),
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.statisticsreport.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.statisticsreport.exportFailed')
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
    link.download = `statisticsreport_${Date.now()}.xlsx`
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
  await getReport()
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

.report-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 12px 16px;
  gap: 12px;
  overflow: auto;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.summary-card {
  padding: 14px 16px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background-color: #ffffff;
}

.summary-label {
  font-size: 13px;
  color: #909399;
  line-height: 1.4;
}

.summary-value {
  margin-top: 6px;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.summary-value--primary {
  color: #409eff;
}

.summary-value--warning {
  color: #e6a23c;
}

.summary-value--danger {
  color: #f56c6c;
}

.summary-value--success {
  color: #67c23a;
}

.summary-value--muted {
  color: #909399;
}

.report-table-container {
  flex: 1;
  width: 100%;
  min-height: 240px;
  margin: 0;
}

.conventional-table :deep(.el-table) {
  min-width: 1400px;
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
