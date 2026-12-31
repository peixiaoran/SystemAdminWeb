<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('custmat.numbertrend.ariaFilterLabel')">
        <el-form-item :label="$t('custmat.numbertrend.partNumber')">
          <el-input v-model="filters.partNumber"
                    style="width: 170px"
                    clearable
                    :placeholder="$t('custmat.numbertrend.pleaseInputPartNumber')" />
        </el-form-item>
        <el-form-item class="form-button-group">
          <el-button type="primary" @click="handleSearch" plain>
            {{ $t('common.search') }}
          </el-button>
          <el-button @click="handleReset">
            {{ $t('common.reset') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table :data="numberTrendList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('custmat.numbertrend.index')" width="70" align="center" fixed />
          <el-table-column prop="partNumber" :label="$t('custmat.numbertrend.partNumber')" align="center" min-width="140" />
          <el-table-column prop="partName" :label="$t('custmat.numbertrend.partName')" align="center" min-width="160" />
          <el-table-column :label="$t('custmat.numbertrend.operation')" width="120" fixed="right" align="center">
            <template #default="scope">
              <el-button size="small" type="primary" @click="handleViewTrend(scope.row)">
                {{ $t('custmat.numbertrend.viewTrend') }}
              </el-button>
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
                       @current-change="handlePageChange" />
      </div>
    </el-card>

    <number-trend-chart-dialog v-model="trendDialogVisible" :part-number="trendPartNumber" />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted } from 'vue'
import { reportError } from '@/utils/message'
import { useI18n } from 'vue-i18n'
import { post } from '@/utils/request'
import NumberTrendChartDialog from './components/numbertrendchartdialog.vue'
import { GET_SALES_NUMBER_PAGE_API } from '@/config/api/custmat/rolling-forecast/numbertrend'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

const numberTrendList = ref([])
const loading = ref(false)
const trendDialogVisible = ref(false)
const trendPartNumber = ref('')

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filters = reactive({
  partNumber: ''
})


const buildQueryParams = () => ({
  partNumber: filters.partNumber,
  pageIndex: pagination.pageIndex,
  pageSize: pagination.pageSize,
  totalCount: pagination.totalCount
})

const fetchNumberTrendList = async () => {
  loading.value = true
  try {
    const res = await post(GET_SALES_NUMBER_PAGE_API.GET_SALES_NUMBER_PAGE, buildQueryParams())

    numberTrendList.value = res.data || []
    pagination.totalCount = res.totalCount || 0
  } catch (error) {
    numberTrendList.value = []

    reportError(error, t('custmat.numbertrend.getFailed'))
    numberTrendList.value = []
  } finally {
    loading.value = false
  }
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchNumberTrendList()
  }, DEBOUNCE_MS)
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  Object.assign(filters, {
    partNumber: ''
  })
  handleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchNumberTrendList()
}

const handlePageChange = () => {
  fetchNumberTrendList()
}

/** 弹框查看料号版本趋势图 */
const handleViewTrend = (row) => {
  if (!row?.partNumber) return
  trendPartNumber.value = row.partNumber
  trendDialogVisible.value = true
}

onMounted(() => {
  fetchNumberTrendList()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';
</style>
