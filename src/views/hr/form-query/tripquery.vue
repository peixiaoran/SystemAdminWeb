<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" @submit.prevent>
        <el-form-item>
          <el-button :icon="Filter" @click="openFilter">{{ label('filterQuery') }}</el-button>
          <el-button @click="reset">{{ $t('common.reset') }}</el-button>
        </el-form-item>
        <el-form-item class="form-right-button">
          <el-button type="success" :loading="exporting" :disabled="loading" @click="exportExcel">
            {{ label('exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog v-model="filterDialogVisible" :title="label('filterQuery')" width="900px" destroy-on-close append-to-body>
        <el-form :model="draft" :inline="true" label-width="110px" class="dialog-form filter-dialog" @submit.prevent="applyFilter">
          <div class="form-row">
            <el-form-item :label="label('formNo')">
              <el-input v-model.trim="draft.formNo" clearable style="width: 100%;" @keyup.enter="applyFilter" />
            </el-form-item>
            <el-form-item :label="label('applicant')">
              <el-input v-model.trim="draft.applicant" clearable :placeholder="label('applicantPlaceholder')" style="width: 100%;" @keyup.enter="applyFilter" />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="label('department')">
              <el-tree-select v-model="draft.departmentId" :data="departmentOptions" check-strictly filterable clearable
                              :props="{ value: 'departmentId', label: 'departmentName', children: 'departmentChildList' }"
                              :placeholder="$t('common.pleaseSelect')" style="width: 100%" />
            </el-form-item>
            <el-form-item :label="label('formStatus')">
              <el-select v-model="draft.formStatus" filterable clearable :placeholder="$t('common.pleaseSelect')" style="width: 100%;">
                <el-option v-for="item in formStatusOptions" :key="item.code" :value="item.code" :label="item.name" />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="label('departureSite')">
              <el-select v-model="draft.departureSite" filterable clearable :placeholder="$t('common.pleaseSelect')" style="width: 100%;">
                <el-option v-for="item in siteOptions" :key="item.code" :value="item.code" :label="item.name" />
              </el-select>
            </el-form-item>
            <el-form-item :label="label('destinationSite')">
              <el-select v-model="draft.destinationSite" filterable clearable :placeholder="$t('common.pleaseSelect')" style="width: 100%;">
                <el-option v-for="item in siteOptions" :key="item.code" :value="item.code" :label="item.name" />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="label('applicantDate')">
              <el-date-picker v-model="draft.dateRange" type="daterange" range-separator="-"
                              :start-placeholder="label('dateRangeStart')" :end-placeholder="label('dateRangeEnd')"
                              value-format="YYYY-MM-DD" style="width: 100%;" />
            </el-form-item>
          </div>
        </el-form>
        <template #footer>
          <div class="filter-dialog-footer">
            <el-button @click="clearDraft">{{ label('clearAll') }}</el-button>
            <el-button type="primary" @click="applyFilter">{{ $t('common.confirm') }}</el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table v-loading="loading" :data="rows" border stripe class="conventional-table"
                  :header-cell-style="{ background: '#f5f7fa' }" :empty-text="$t('common.noData')">
          <el-table-column type="index" :label="label('index')" width="70" align="center" fixed />
          <el-table-column :label="label('formNo')" align="center" min-width="190" fixed>
            <template #default="{ row }">
              <el-link v-if="row.viewPath" type="primary" underline="never" @click="openFormPage(row)">
                {{ row.formNo || '-' }}
              </el-link>
              <span v-else>{{ row.formNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="applicantUserNo" :label="label('userNo')" align="center" min-width="120" show-overflow-tooltip />
          <el-table-column prop="applicantUserName" :label="label('userName')" align="center" min-width="120" show-overflow-tooltip />
          <el-table-column prop="departmentName" :label="label('department')" align="center" min-width="190" show-overflow-tooltip />
          <el-table-column :label="label('departureSite')" align="center" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">{{ row.departureSiteName || row.departureSite || '-' }}</template>
          </el-table-column>
          <el-table-column :label="label('destinationSite')" align="center" min-width="150" show-overflow-tooltip>
            <template #default="{ row }">{{ row.destinationSiteName || row.destinationSite || '-' }}</template>
          </el-table-column>
          <el-table-column prop="tripReason" :label="label('tripReason')" align="center" min-width="240" show-overflow-tooltip />
          <el-table-column :label="label('startDate')" align="center" min-width="120">
            <template #default="{ row }">{{ formatDate(row.startDate) }}</template>
          </el-table-column>
          <el-table-column :label="label('endDate')" align="center" min-width="120">
            <template #default="{ row }">{{ formatDate(row.endDate) }}</template>
          </el-table-column>
          <el-table-column :label="label('tripDays')" align="center" width="100">
            <template #default="{ row }">{{ formatNumber(row.days) }}</template>
          </el-table-column>
          <el-table-column :label="label('applicantDate')" align="center" min-width="120">
            <template #default="{ row }">{{ formatDate(row.applicantDate) }}</template>
          </el-table-column>
          <el-table-column :label="label('formStatus')" align="center" min-width="120">
            <template #default="{ row }">
              <el-tag :type="getFormStatusTagType(row)" effect="dark" round>{{ row.formStatusName || '-' }}</el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination v-model:current-page="pagination.pageIndex"
                       v-model:page-size="pagination.pageSize"
                       :page-sizes="[10, 15, 20, 50, 100]"
                       layout="total, sizes, prev, pager, next, jumper"
                       :total="pagination.totalCount"
                       @size-change="handleSizeChange"
                       @current-change="loadRows" />
      </div>
    </el-card>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { Filter } from '@element-plus/icons-vue'
import { ElMessage, reportError } from '@/utils/message'
import { post, postBlob } from '@/utils/request'
import { TRIP_QUERY_API as api } from '@/config/api/hr/form-query/tripquery'

const { t } = useI18n()
const router = useRouter()
const label = key => t(`hr.formQuery.${key}`)

const defaultFilters = () => ({
  formNo: '',
  applicant: '',
  departmentId: '',
  formStatus: '',
  departureSite: '',
  destinationSite: '',
  dateRange: []
})
const filters = reactive(defaultFilters())
const draft = reactive(defaultFilters())
const filterDialogVisible = ref(false)
const departmentOptions = ref([])
const formStatusOptions = ref([])
const siteOptions = ref([])
const rows = ref([])
const loading = ref(false)
const exporting = ref(false)
const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

function buildParams() {
  const [startDate, endDate] = filters.dateRange || []
  return {
    formNo: filters.formNo?.trim() || null,
    applicant: filters.applicant?.trim() || null,
    departmentId: filters.departmentId || null,
    formStatus: filters.formStatus || null,
    departureSite: filters.departureSite || null,
    destinationSite: filters.destinationSite || null,
    startDate: startDate || null,
    endDate: endDate || null
  }
}

async function loadFilterOptions() {
  try {
    const res = await post(api.filterOptions)
    const data = res.data || {}
    departmentOptions.value = Array.isArray(data.departments) ? data.departments : []
    formStatusOptions.value = Array.isArray(data.formStatuses) ? data.formStatuses : []
    siteOptions.value = Array.isArray(data.sites) ? data.sites : []
  } catch (error) {
    reportError(error)
  }
}

async function loadRows() {
  loading.value = true
  try {
    const res = await post(api.page, {
      ...buildParams(),
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize
    })
    rows.value = Array.isArray(res.data) ? res.data : []
    pagination.totalCount = Number(res.totalCount || 0)
  } catch (error) {
    rows.value = []
    pagination.totalCount = 0
    reportError(error)
  } finally {
    loading.value = false
  }
}

function openFilter() {
  Object.assign(draft, { ...filters, dateRange: [...(filters.dateRange || [])] })
  filterDialogVisible.value = true
}

function clearDraft() {
  Object.assign(draft, defaultFilters())
}

function applyFilter() {
  Object.assign(filters, { ...draft, dateRange: [...(draft.dateRange || [])] })
  filterDialogVisible.value = false
  pagination.pageIndex = 1
  loadRows()
}

function reset() {
  Object.assign(filters, defaultFilters())
  pagination.pageIndex = 1
  loadRows()
}

function handleSizeChange() {
  pagination.pageIndex = 1
  loadRows()
}

async function exportExcel() {
  if (exporting.value) return
  exporting.value = true
  try {
    const response = await postBlob(api.export, buildParams(), { timeout: 120000 })
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = `${label('exportTripName')}.xlsx`
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (error) {
    reportError(error)
  } finally {
    exporting.value = false
  }
}

function openFormPage(row) {
  const rawPath = row?.viewPath
  if (!row?.formId || !rawPath) return
  const trimmed = String(rawPath).trim().replace(/^#/, '')
  const path = trimmed.startsWith('/') ? trimmed : `/${trimmed}`
  if (!path.startsWith('/formbusiness/')) {
    ElMessage.error(label('openFormFailed'))
    return
  }
  const resolved = router.resolve({
    path,
    query: { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || ''), type: 'Verification' }
  })
  if (!resolved?.matched?.length || resolved.matched.some(item => item.path === '/:pathMatch(.*)*')) {
    ElMessage.error(label('openFormFailed'))
    return
  }
  window.open(resolved.href, '_blank')
}

function formatDate(value) {
  if (!value) return '-'
  const text = String(value).trim()
  const match = text.match(/^(\d{4})-(\d{2})-(\d{2})/)
  return match ? `${match[1]}-${match[2]}-${match[3]}` : text
}

function formatNumber(value) {
  if (value === undefined || value === null || value === '') return '-'
  const num = Number(value)
  if (!Number.isFinite(num)) return String(value)
  return Number.isInteger(num) ? String(num) : num.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}

function getFormStatusTagType(row) {
  const status = String(row?.formStatus ?? '').trim().toLowerCase()
  if (status === 'approved') return 'success'
  if (status === 'underreview') return 'warning'
  if (status === 'rejected') return 'danger'
  if (status === 'voided') return 'info'
  return 'primary'
}

onMounted(async () => {
  await loadFilterOptions()
  await loadRows()
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.table-container {
  min-width: 0;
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
