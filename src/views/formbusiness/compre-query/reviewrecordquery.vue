<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.reviewrecordquery.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.reviewrecordquery.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.reviewrecordquery.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.reviewrecordquery.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.reviewrecordquery.formGroupName')">
              <el-select
                v-model="searchForm.formGroupId"
                :placeholder="$t('formbusiness.reviewrecordquery.pleaseSelectFormGroup')"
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
            <el-form-item :label="$t('formbusiness.reviewrecordquery.formTypeName')">
              <el-select
                v-model="searchForm.formTypeId"
                :placeholder="$t('formbusiness.reviewrecordquery.pleaseSelectFormType')"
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
            <el-form-item :label="$t('formbusiness.reviewrecordquery.reviewResult')">
              <el-select
                v-model="searchForm.reviewResult"
                :placeholder="$t('formbusiness.reviewrecordquery.pleaseSelect')"
                filterable
                clearable
                style="width: 100%;"
              >
                <el-option
                  v-for="item in reviewResultOptions"
                  :key="item.code"
                  :label="item.name"
                  :value="item.code"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.reviewrecordquery.reviewType')">
              <el-select
                v-model="searchForm.reviewType"
                :placeholder="$t('formbusiness.reviewrecordquery.pleaseSelect')"
                filterable
                clearable
                style="width: 100%;"
              >
                <el-option
                  v-for="item in reviewTypeOptions"
                  :key="item.code"
                  :label="item.name"
                  :value="item.code"
                />
              </el-select>
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.reviewrecordquery.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.reviewrecordquery.keyword')">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.reviewrecordquery.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.reviewrecordquery.startDate')"
                :end-placeholder="$t('formbusiness.reviewrecordquery.endDate')"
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
              {{ $t('formbusiness.reviewrecordquery.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table
          :data="recordList"
          border
          stripe
          :empty-text="$t('common.noData')"
          :header-cell-style="{ background: '#f5f7fa', whiteSpace: 'nowrap' }"
          v-loading="loading"
          class="conventional-table"
        >
          <el-table-column type="index" :label="$t('formbusiness.reviewrecordquery.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.reviewrecordquery.formTypeName')" align="center" min-width="210" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.reviewrecordquery.formNo')" align="center" min-width="190">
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
          <el-table-column prop="stepName" :label="$t('formbusiness.reviewrecordquery.stepName')" align="left" min-width="200" show-overflow-tooltip />
          <el-table-column prop="reviewTypeName" :label="$t('formbusiness.reviewrecordquery.reviewType')" align="center" min-width="140" show-overflow-tooltip />
          <el-table-column prop="appointmentTypeName" :label="$t('formbusiness.reviewrecordquery.appointmentType')" align="center" min-width="160" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.reviewrecordquery.reviewResult')" align="center" min-width="140">
            <template #default="{ row }">
              <el-tag :type="getReviewResultTagType(row.reviewResult)" effect="dark" round>
                {{ row.reviewResultName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="originalUserName" :label="$t('formbusiness.reviewrecordquery.originalUserName')" align="center" min-width="170" show-overflow-tooltip />
          <el-table-column prop="operationUserName" :label="$t('formbusiness.reviewrecordquery.operationUserName')" align="center" min-width="170" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.reviewrecordquery.reviewDateTime')" align="center" min-width="190">
            <template #default="{ row }">
              {{ formatDateTime(row.reviewDateTime) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.reviewrecordquery.comment')" align="center" min-width="240" show-overflow-tooltip>
            <template #default="{ row }">
              {{ row.comment || '-' }}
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
          @current-change="getRecordList"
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
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_REVIEW_RESULT_DROPDOWN_API,
  GET_REVIEW_TYPE_DROPDOWN_API,
  GET_REVIEW_RECORD_PAGE_API,
  EXPORT_REVIEW_RECORD_EXCEL_API
} from '@/config/api/formbusiness/compre-query/reviewrecordquery.js'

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

const formatDateTime = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const getReviewResultTagType = (result) => {
  const s = String(result ?? '').trim().toLowerCase()
  if (s === 'approve') return 'success'
  if (s === 'reject') return 'danger'
  if (s === 'withdraw') return 'warning'
  return 'info'
}

const appliedKeyword = ref('')
const loading = ref(false)
const exporting = ref(false)
const recordList = ref([])
const filterDialogVisible = ref(false)

const formGroupOptions = ref([])
const formTypeOptions = ref([])
const reviewResultOptions = ref([])
const reviewTypeOptions = ref([])

const defaultSearchForm = () => ({
  formGroupId: '',
  formTypeId: '',
  reviewResult: '',
  reviewType: '',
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
    reportError(error, t('formbusiness.reviewrecordquery.getFormGroupFailed'))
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
    reportError(error, t('formbusiness.reviewrecordquery.getFormTypeFailed'))
  }
}

const getReviewResultOptions = async () => {
  try {
    const res = await post(GET_REVIEW_RESULT_DROPDOWN_API, {})

    reviewResultOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.reviewrecordquery.getReviewResultFailed'))
  }
}

const getReviewTypeOptions = async () => {
  try {
    const res = await post(GET_REVIEW_TYPE_DROPDOWN_API, {})

    reviewTypeOptions.value = res.data || []
    return
  } catch (error) {
    reportError(error, t('formbusiness.reviewrecordquery.getReviewTypeFailed'))
  }
}

const buildParams = () => {
  const [startDate, endDate] = searchForm.dateRange || []
  return {
    formGroupId: normalizeFilterValue(searchForm.formGroupId),
    formTypeId: normalizeFilterValue(searchForm.formTypeId),
    reviewResult: normalizeFilterValue(searchForm.reviewResult),
    reviewType: normalizeFilterValue(searchForm.reviewType),
    formNo: searchForm.formNo || '',
    keyword: searchForm.keyword || '',
    startDate: startDate || null,
    endDate: endDate || null,
    pageIndex: String(pagination.pageIndex),
    pageSize: String(pagination.pageSize),
    totalCount: String(pagination.totalCount || 0)
  }
}

const getRecordList = async () => {
  loading.value = true
  try {
    const params = buildParams()
    const res = await post(GET_REVIEW_RECORD_PAGE_API, params)

    recordList.value = res.data || []
    pagination.totalCount = Number(res.totalCount || 0)
    appliedKeyword.value = params.keyword
    return
  } catch (error) {
    recordList.value = []
    reportError(error, t('formbusiness.reviewrecordquery.getReviewRecordFailed'))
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
    getRecordList()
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
  getRecordList()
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
    showMessage(t('formbusiness.reviewrecordquery.getFailed'))
    return
  }
  const query = { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || ''), type: 'Verification' }
  if (appliedKeyword.value) {
    query.keyword = appliedKeyword.value
  }
  const resolved = router.resolve({ path, query })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.reviewrecordquery.getFailed'))
    return
  }
  window.open(resolved.href, '_blank')
}

const handleExportExcel = async () => {
  exporting.value = true
  try {
    const blob = await service({
      url: EXPORT_REVIEW_RECORD_EXCEL_API,
      method: 'post',
      data: buildParams(),
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.reviewrecordquery.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.reviewrecordquery.exportFailed')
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
    link.download = `reviewrecordquery_${Date.now()}.xlsx`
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
  await getReviewResultOptions()
  await getReviewTypeOptions()
  await getRecordList()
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
  min-width: 1950px;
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
