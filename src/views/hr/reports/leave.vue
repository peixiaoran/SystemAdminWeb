<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" @submit.prevent>
        <el-form-item>
          <el-button :icon="Filter" @click="openFilter">{{ label('filterQuery') }}</el-button>
          <el-button @click="reset">{{ $t('common.reset') }}</el-button>
        </el-form-item>
        <div class="form-right-button excel-actions">
          <el-button type="success" :loading="exporting" :disabled="loading" @click="exportExcel">
            {{ label('exportExcel') }}
          </el-button>
        </div>
      </el-form>

      <el-dialog v-model="filterDialogVisible" :title="label('filterQuery')" width="min(700px, 94vw)"
                 append-to-body destroy-on-close>
        <el-form :model="draft" label-width="90px" class="report-filter" @submit.prevent="applyFilter">
          <el-form-item :label="label('site')">
            <el-select v-model="draft.site" clearable :placeholder="$t('common.pleaseSelect')" style="width: 100%">
              <el-option v-for="site in siteOptions" :key="site.code" :value="site.code" :label="site.name" />
            </el-select>
          </el-form-item>
          <el-form-item :label="label('department')">
            <el-tree-select v-model="draft.departmentId" :data="departmentOptions" check-strictly filterable clearable
                            :props="{ value: 'departmentId', label: 'departmentName', children: 'departmentChildList' }"
                            :placeholder="$t('common.pleaseSelect')" style="width: 100%" />
          </el-form-item>
          <el-form-item :label="label('year')">
            <el-select v-model="draft.year" style="width: 100%">
              <el-option v-for="year in yearOptions" :key="year" :value="year" :label="String(year)" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="Object.assign(draft, defaultFilters())">{{ label('clearAll') }}</el-button>
          <el-button type="primary" @click="applyFilter">{{ $t('common.confirm') }}</el-button>
        </template>
      </el-dialog>

      <div v-loading="loading" class="report-content">
        <div class="summary-grid">
          <div v-for="card in summaryCards" :key="card.key" class="summary-card">
            <div class="summary-label">{{ card.label }}</div>
            <div class="summary-value" :class="card.className">{{ card.value }}</div>
          </div>
        </div>

        <div class="report-sections">
          <section class="report-section">
            <div class="section-header">
              <h3 class="section-title">{{ label('byLeaveType') }}</h3>
            </div>
            <el-table :data="report.byLeaveType" border stripe size="small" :empty-text="$t('common.noData')"
                      :header-cell-style="{ background: '#f5f7fa' }" max-height="340">
              <el-table-column type="index" :label="label('index')" width="56" align="center" />
              <el-table-column prop="name" :label="label('leaveTypeName')" min-width="120" show-overflow-tooltip />
              <el-table-column prop="formCount" :label="label('formCount')" width="76" align="center" />
              <el-table-column :label="label('leaveHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.leaveHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('renderHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.renderHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('usedHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.usedHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('usageRate')" width="84" align="center">
                <template #default="{ row }">{{ formatRate(row.usageRate) }}</template>
              </el-table-column>
            </el-table>
          </section>

          <section class="report-section">
            <div class="section-header">
              <h3 class="section-title">{{ label('byDepartment') }}</h3>
              <el-input v-model.trim="departmentFilter" size="small" clearable
                        :prefix-icon="Search" :placeholder="label('filterDepartment')" class="section-filter" />
            </div>
            <el-table :data="departmentRows" border stripe size="small" :empty-text="$t('common.noData')"
                      :header-cell-style="{ background: '#f5f7fa' }" height="340">
              <el-table-column type="index" :label="label('index')" width="56" align="center" />
              <el-table-column prop="name" :label="label('departmentName')" min-width="120" show-overflow-tooltip />
              <el-table-column prop="formCount" :label="label('formCount')" width="76" align="center" />
              <el-table-column :label="label('leaveHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.leaveHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('renderHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.renderHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('usedHours')" width="84" align="center">
                <template #default="{ row }">{{ formatHours(row.usedHours) }}</template>
              </el-table-column>
              <el-table-column :label="label('usageRate')" width="84" align="center">
                <template #default="{ row }">{{ formatRate(row.usageRate) }}</template>
              </el-table-column>
            </el-table>
          </section>

          <section class="report-section">
            <div class="section-header">
              <h3 class="section-title">{{ label('byMonth') }}</h3>
            </div>
            <el-table :data="report.byMonth" border stripe size="small" :empty-text="$t('common.noData')"
                      :header-cell-style="{ background: '#f5f7fa' }" max-height="340">
              <el-table-column type="index" :label="label('index')" width="56" align="center" />
              <el-table-column prop="name" :label="label('monthName')" min-width="120" show-overflow-tooltip />
              <el-table-column prop="formCount" :label="label('formCount')" width="86" align="center" />
              <el-table-column :label="label('leaveHours')" width="86" align="center">
                <template #default="{ row }">{{ formatHours(row.leaveHours) }}</template>
              </el-table-column>
            </el-table>
          </section>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { Filter, Search } from '@element-plus/icons-vue'
import { reportError } from '@/utils/message'
import { post, postBlob } from '@/utils/request'
import { LEAVE_API as api } from '@/config/api/hr/reports/leave'

const { t } = useI18n()
const label = key => t(`hr.leave.${key}`)

const fallbackYear = ref(new Date().getFullYear())
const defaultFilters = () => ({ site: '', departmentId: '', year: fallbackYear.value })
const filters = reactive(defaultFilters())
const draft = reactive(defaultFilters())
const filterDialogVisible = ref(false)
const siteOptions = ref([])
const departmentOptions = ref([])
const yearOptions = ref([])
const loading = ref(false)
const exporting = ref(false)
const departmentFilter = ref('')

const emptyReport = () => ({
  summary: {
    approvedFormCount: 0, totalLeaveHours: 0, leaveUserCount: 0, totalRenderHours: 0, totalUsedHours: 0, usageRate: 0
  },
  byLeaveType: [], byDepartment: [], byMonth: []
})
const report = ref(emptyReport())

const summaryCards = computed(() => {
  const summary = report.value.summary
  return [
    { key: 'approvedFormCount', label: label('summaryApprovedForms'), value: summary.approvedFormCount, className: 'summary-value--primary' },
    { key: 'totalLeaveHours', label: label('summaryTotalLeaveHours'), value: formatHours(summary.totalLeaveHours), className: '' },
    { key: 'leaveUserCount', label: label('summaryLeaveUsers'), value: summary.leaveUserCount, className: 'summary-value--success' },
    { key: 'totalRenderHours', label: label('summaryTotalRender'), value: formatHours(summary.totalRenderHours), className: '' },
    { key: 'totalUsedHours', label: label('summaryTotalUsed'), value: formatHours(summary.totalUsedHours), className: 'summary-value--muted' },
    { key: 'usageRate', label: label('summaryUsageRate'), value: formatRate(summary.usageRate), className: 'summary-value--warning' }
  ]
})

const departmentRows = computed(() => {
  const keyword = departmentFilter.value.toLowerCase()
  return report.value.byDepartment.filter(item =>
    !keyword || String(item.name || '').toLowerCase().includes(keyword))
})

function applyReport(data) {
  const source = data || {}
  const base = emptyReport()
  report.value = {
    summary: { ...base.summary, ...(source.summary || {}) },
    byLeaveType: normalizeList(source.byLeaveType),
    byDepartment: normalizeList(source.byDepartment),
    byMonth: normalizeList(source.byMonth)
  }
}

function normalizeList(value) {
  return Array.isArray(value) ? value : []
}

function buildParams() {
  return {
    site: filters.site || null,
    departmentId: filters.departmentId || null,
    year: filters.year || null
  }
}

async function loadFilterOptions() {
  try {
    const result = await post(api.filterOptions)
    const data = result.data || {}
    siteOptions.value = normalizeList(data.sites)
    departmentOptions.value = normalizeList(data.departments)
    yearOptions.value = normalizeList(data.years)
    const defaultYear = Number(data.defaultYear)
    if (defaultYear && yearOptions.value.includes(defaultYear)) {
      fallbackYear.value = defaultYear
      filters.year = defaultYear
      draft.year = defaultYear
    } else if (yearOptions.value.length && !yearOptions.value.includes(filters.year)) {
      fallbackYear.value = yearOptions.value[0]
      filters.year = yearOptions.value[0]
      draft.year = yearOptions.value[0]
    }
  } catch (error) {
    reportError(error)
  }
}

async function loadReport() {
  loading.value = true
  try {
    const result = await post(api.report, buildParams())
    applyReport(result.data)
  } catch (error) {
    applyReport(null)
    reportError(error)
  } finally {
    loading.value = false
  }
}

function openFilter() {
  Object.assign(draft, filters)
  filterDialogVisible.value = true
}

function applyFilter() {
  Object.assign(filters, draft)
  filterDialogVisible.value = false
  loadReport()
}

function reset() {
  Object.assign(filters, defaultFilters())
  loadReport()
}

async function exportExcel() {
  if (exporting.value) return
  exporting.value = true
  try {
    const response = await postBlob(api.export, buildParams(), { timeout: 120000 })
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = label('exportName') + '.xlsx'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (error) {
    reportError(error)
  } finally {
    exporting.value = false
  }
}

function formatHours(value) {
  const num = Number(value || 0)
  if (!Number.isFinite(num)) return '0'
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

function formatRate(value) {
  return `${(Number(value || 0) * 100).toFixed(2)}%`
}

onMounted(async () => {
  await loadFilterOptions()
  await loadReport()
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.report-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  padding: 8px 16px 16px;
  gap: 12px;
  overflow-x: hidden;
  overflow-y: auto;
  box-sizing: border-box;
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
  gap: 12px;
}

.summary-card {
  box-sizing: border-box;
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

.summary-value--success {
  color: #67c23a;
}

.summary-value--muted {
  color: #909399;
}

.report-sections {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(560px, 100%), 1fr));
  gap: 12px;
}

.report-section {
  box-sizing: border-box;
  min-width: 0;
  padding: 12px 14px;
  border: 1px solid #ebeef5;
  border-radius: 6px;
  background-color: #ffffff;
}

.report-section :deep(.el-scrollbar__bar.is-vertical) {
  opacity: 1;
  width: 8px;
}

.report-section :deep(.el-scrollbar__thumb) {
  background-color: #c0c4cc;
  opacity: 1;
}

.excel-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

.excel-actions .el-button {
  margin-left: 0;
}

.report-filter {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
}

@media (max-width: 720px) {
  .report-filter {
    grid-template-columns: minmax(0, 1fr);
  }
}

.section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px 12px;
  margin-bottom: 10px;
}

.section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.section-filter {
  width: 180px;
}
</style>
