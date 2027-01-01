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
        <el-form :model="draft" label-width="90px" class="structure-filter" @submit.prevent="applyFilter">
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
          <el-form-item :label="label('employmentStatus')">
            <el-select v-model="draft.isEmployed" style="width: 100%">
              <el-option :value="1" :label="label('employed')" />
              <el-option :value="0" :label="label('resigned')" />
              <el-option value="" :label="label('all')" />
            </el-select>
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="Object.assign(draft, defaultFilters(), { isEmployed: '' })">{{ label('clearAll') }}</el-button>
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
          <section v-for="section in sections" :key="section.key" class="report-section">
            <div class="section-header">
              <h3 class="section-title">{{ section.title }}</h3>
              <el-input v-if="section.key === 'byDepartment'" v-model.trim="departmentFilter" size="small" clearable
                        :prefix-icon="Search" :placeholder="label('filterDepartment')" class="section-filter" />
            </div>
            <el-table :data="section.rows" border stripe size="small" :empty-text="$t('common.noData')"
                      :header-cell-style="{ background: '#f5f7fa' }" :height="section.key === 'byDepartment' ? 340 : undefined"
                      :max-height="section.key === 'byDepartment' ? undefined : 340">
              <el-table-column type="index" :label="label('index')" width="56" align="center" />
              <el-table-column prop="name" :label="label('name')" min-width="140" show-overflow-tooltip />
              <el-table-column prop="count" :label="label('headcount')" width="84" align="center" />
              <el-table-column :label="label('ratio')" width="88" align="center">
                <template #default="{ row }">{{ formatRatio(row.count) }}</template>
              </el-table-column>
            </el-table>
          </section>
        </div>

        <section class="report-section part-time-section">
          <div class="section-header">
            <h3 class="section-title">{{ label('partTimeUsers') }}</h3>
          </div>
          <el-table :data="partTimeUsers" border stripe size="small" :empty-text="$t('common.noData')"
                    :header-cell-style="{ background: '#f5f7fa' }" max-height="340">
            <el-table-column type="index" :label="label('index')" width="56" align="center" />
            <el-table-column prop="userNo" :label="label('userNo')" width="110" show-overflow-tooltip />
            <el-table-column prop="userName" :label="label('userName')" min-width="110" show-overflow-tooltip />
            <el-table-column prop="departmentName" :label="label('mainDepartment')" min-width="150" show-overflow-tooltip />
            <el-table-column prop="partTimeDepartmentName" :label="label('partTimeDepartment')" min-width="150" show-overflow-tooltip />
            <el-table-column prop="partTimePositionName" :label="label('partTimePosition')" min-width="120" show-overflow-tooltip />
            <el-table-column :label="label('startTime')" width="112" align="center">
              <template #default="{ row }">{{ formatDate(row.startTime) }}</template>
            </el-table-column>
            <el-table-column :label="label('endTime')" width="112" align="center">
              <template #default="{ row }">{{ formatDate(row.endTime) }}</template>
            </el-table-column>
          </el-table>
        </section>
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
import { STRUCTURE_API as api } from '@/config/api/hr/reports/structure'

const { t } = useI18n()
const label = key => t(`hr.structure.${key}`)

const defaultFilters = () => ({ site: '', departmentId: '', isEmployed: 1 })
const filters = reactive(defaultFilters())
const draft = reactive(defaultFilters())
const filterDialogVisible = ref(false)
const siteOptions = ref([])
const departmentOptions = ref([])
const loading = ref(false)
const exporting = ref(false)

const emptyReport = () => ({
  summary: {
    totalCount: 0, maleCount: 0, femaleCount: 0, unknownGenderCount: 0, partTimeCount: 0, averageTenureYears: 0
  },
  bySite: [], byDepartment: [], byPosition: [], byLabor: [], byNationality: [], byTenure: [],
  partTimeUsers: []
})
const report = ref(emptyReport())
const departmentFilter = ref('')

const summaryCards = computed(() => {
  const summary = report.value.summary
  return [
    { key: 'totalCount', label: label('totalCount'), value: summary.totalCount, className: 'summary-value--primary' },
    { key: 'maleCount', label: label('maleCount'), value: summary.maleCount, className: '' },
    { key: 'femaleCount', label: label('femaleCount'), value: summary.femaleCount, className: '' },
    { key: 'unknownGenderCount', label: label('unknownGenderCount'), value: summary.unknownGenderCount, className: 'summary-value--muted' },
    { key: 'averageTenureYears', label: label('averageTenureYears'), value: Number(summary.averageTenureYears || 0).toFixed(1), className: 'summary-value--success' },
    { key: 'partTimeCount', label: label('partTimeCount'), value: summary.partTimeCount, className: 'summary-value--warning' }
  ]
})

const sections = computed(() => {
  const keyword = departmentFilter.value.toLowerCase()
  const departments = report.value.byDepartment.filter(item =>
    !keyword || String(item.name || '').toLowerCase().includes(keyword))
  return [
    { key: 'bySite', title: label('bySite'), rows: report.value.bySite },
    { key: 'byDepartment', title: label('byDepartment'), rows: departments },
    { key: 'byPosition', title: label('byPosition'), rows: report.value.byPosition },
    { key: 'byTenure', title: label('byTenure'), rows: report.value.byTenure },
    { key: 'byNationality', title: label('byNationality'), rows: report.value.byNationality },
    { key: 'byLabor', title: label('byLabor'), rows: report.value.byLabor }
  ]
})

const partTimeUsers = computed(() => report.value.partTimeUsers)

function applyReport(data) {
  const source = data || {}
  const base = emptyReport()
  const summary = source.summary || {}
  report.value = {
    summary: { ...base.summary, ...summary },
    bySite: normalizeList(source.bySite),
    byDepartment: normalizeList(source.byDepartment),
    byPosition: normalizeList(source.byPosition),
    byLabor: normalizeList(source.byLabor),
    byNationality: normalizeList(source.byNationality),
    byTenure: normalizeList(source.byTenure),
    partTimeUsers: normalizeList(source.partTimeUsers)
  }
}

function normalizeList(value) {
  return Array.isArray(value) ? value : []
}

function buildParams() {
  return {
    site: filters.site || null,
    departmentId: filters.departmentId || null,
    isEmployed: filters.isEmployed === '' || filters.isEmployed === null || filters.isEmployed === undefined
      ? null
      : Number(filters.isEmployed)
  }
}

async function loadFilterOptions() {
  try {
    const result = await post(api.filterOptions)
    const data = result.data || {}
    siteOptions.value = normalizeList(data.sites)
    departmentOptions.value = normalizeList(data.departments)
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

function formatRatio(count) {
  const total = Number(report.value.summary.totalCount || 0)
  if (!total) return '0.00%'
  return `${(Number(count || 0) / total * 100).toFixed(2)}%`
}

function formatDate(value) {
  if (!value) return '—'
  const text = String(value)
  const match = text.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/)
  if (!match) return text
  return `${match[1]}-${match[2].padStart(2, '0')}-${match[3].padStart(2, '0')}`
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
  grid-template-columns: repeat(auto-fit, minmax(min(360px, 100%), 1fr));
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

.structure-filter {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
}

@media (max-width: 720px) {
  .structure-filter {
    grid-template-columns: minmax(0, 1fr);
  }
}

.part-time-section {
  width: 100%;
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
