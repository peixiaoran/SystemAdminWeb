<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.handoverrecordquery.filterAriaLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('formbusiness.handoverrecordquery.filterQuery') }}
          </el-button>
          <el-button @click="handleClearFiltersAndSearch">{{ $t('common.reset') }}</el-button>
        </el-form-item>

        <el-form-item class="form-right-button">
          <el-button
            type="success"
            :loading="exporting"
            @click="handleExportExcel"
          >
            {{ $t('formbusiness.handoverrecordquery.exportExcel') }}
          </el-button>
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('formbusiness.handoverrecordquery.filterQuery')"
        width="900px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="searchForm" :inline="true" label-width="120px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.handoverrecordquery.sourceUserKeyword')">
              <el-input
                v-model="searchForm.sourceUserKeyword"
                clearable
                :placeholder="$t('formbusiness.handoverrecordquery.userKeywordPlaceholder')"
                style="width: 100%;"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.handoverrecordquery.targetUserKeyword')">
              <el-input
                v-model="searchForm.targetUserKeyword"
                clearable
                :placeholder="$t('formbusiness.handoverrecordquery.userKeywordPlaceholder')"
                style="width: 100%;"
              />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.handoverrecordquery.operationUserKeyword')">
              <el-input
                v-model="searchForm.operationUserKeyword"
                clearable
                :placeholder="$t('formbusiness.handoverrecordquery.userKeywordPlaceholder')"
                style="width: 100%;"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.handoverrecordquery.formNo')">
              <el-input v-model="searchForm.formNo" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.handoverrecordquery.keyword')" style="flex: 1;">
              <el-input v-model="searchForm.keyword" clearable style="width: 100%;" />
            </el-form-item>
          </div>

          <div class="form-row">
            <el-form-item :label="$t('formbusiness.handoverrecordquery.dateRange')" style="flex: 1;">
              <el-date-picker
                v-model="searchForm.dateRange"
                type="datetimerange"
                range-separator="-"
                :start-placeholder="$t('formbusiness.handoverrecordquery.startDate')"
                :end-placeholder="$t('formbusiness.handoverrecordquery.endDate')"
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
              {{ $t('formbusiness.handoverrecordquery.clearAll') }}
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
          <el-table-column type="index" :label="$t('formbusiness.handoverrecordquery.index')" width="70" align="center" fixed />
          <el-table-column :label="$t('formbusiness.handoverrecordquery.handoverDate')" align="center" min-width="190">
            <template #default="{ row }">
              {{ formatDateTime(row.handoverDate) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.handoverrecordquery.kindName')" align="center" min-width="170">
            <template #default="{ row }">
              {{ row.kindName || row.kind || '-' }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.handoverrecordquery.sourceUser')" align="center" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatUser(row.sourceUserNo, row.sourceUserName) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.handoverrecordquery.targetUser')" align="center" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatUser(row.targetUserNo, row.targetUserName) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.handoverrecordquery.operationUser')" align="center" min-width="190" show-overflow-tooltip>
            <template #default="{ row }">
              {{ formatUser(row.operationUserNo, row.operationUserName) }}
            </template>
          </el-table-column>
          <el-table-column prop="formTypeName" :label="$t('formbusiness.handoverrecordquery.formTypeName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column prop="formNo" :label="$t('formbusiness.handoverrecordquery.formNo')" align="center" min-width="190" show-overflow-tooltip />
          <el-table-column prop="applyUserName" :label="$t('formbusiness.handoverrecordquery.applyUserName')" align="center" min-width="150" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="$t('formbusiness.handoverrecordquery.applyUserDeptName')" align="center" min-width="240" show-overflow-tooltip />
          <el-table-column prop="stepName" :label="$t('formbusiness.handoverrecordquery.stepName')" align="center" min-width="200" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.handoverrecordquery.reviewMode')" align="center" min-width="130">
            <template #default="{ row }">
              {{ row.reviewModeName || row.reviewMode || '-' }}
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
import { ElMessage, reportError } from '@/utils/message'
import { Filter } from '@element-plus/icons-vue'
import service, { post } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import {
  GET_HANDOVER_RECORD_PAGE_API,
  EXPORT_HANDOVER_RECORD_EXCEL_API
} from '@/config/api/formbusiness/compre-query/handoverrecordquery.js'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

const formatDateTime = (value) => {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`
}

const formatUser = (userNo, userName) => [userNo, userName].filter(Boolean).join(' / ') || '-'

const loading = ref(false)
const exporting = ref(false)
const recordList = ref([])
const filterDialogVisible = ref(false)

const defaultSearchForm = () => ({
  sourceUserKeyword: '',
  targetUserKeyword: '',
  operationUserKeyword: '',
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

const buildParams = () => {
  const [startDate, endDate] = searchForm.dateRange || []
  return {
    sourceUserKeyword: searchForm.sourceUserKeyword || '',
    targetUserKeyword: searchForm.targetUserKeyword || '',
    operationUserKeyword: searchForm.operationUserKeyword || '',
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
    const res = await post(GET_HANDOVER_RECORD_PAGE_API, buildParams())

    recordList.value = res.data || []
    pagination.totalCount = Number(res.totalCount || 0)
    return
  } catch (error) {
    recordList.value = []
    reportError(error, t('formbusiness.handoverrecordquery.getHandoverRecordFailed'))
  } finally {
    loading.value = false
  }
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

const handleClearFilters = () => {
  Object.assign(searchForm, defaultSearchForm())
}

const handleClearFiltersAndSearch = () => {
  handleClearFilters()
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  getRecordList()
}

const handleExportExcel = async () => {
  exporting.value = true
  try {
    const blob = await service({
      url: EXPORT_HANDOVER_RECORD_EXCEL_API,
      method: 'post',
      data: buildParams(),
      responseType: 'blob'
    })

    if (!(blob instanceof Blob) || blob.size === 0) {
      throw new Error(t('formbusiness.handoverrecordquery.exportFailed'))
    }

    if (blob.type && blob.type.includes('application/json')) {
      const text = await blob.text()
      let message = t('formbusiness.handoverrecordquery.exportFailed')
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
    link.download = `handoverrecordquery_${Date.now()}.xlsx`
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
  min-width: 2150px;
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
