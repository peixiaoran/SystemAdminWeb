<template>
  <el-dialog v-model="visible"
             :title="$t('custmat.forecastdetailnumbertrendchart.pageTitle')"
             width="min(1400px, 94vw)"
             top="5vh"
             append-to-body
             draggable
             destroy-on-close
             :close-on-click-modal="false"
             :lock-scroll="true"
             @open="handleOpen"
             @opened="handleOpened"
             @closed="handleClosed">
    <div class="trend-chart-toolbar">
      <span v-if="partNumber" class="trend-chart-meta">
        {{ $t('custmat.forecastdetailnumbertrend.partNumber') }}：{{ partNumber }}
      </span>
      <el-select v-model="selectedVersionIds"
                 multiple
                 collapse-tags
                 collapse-tags-tooltip
                 :placeholder="$t('custmat.forecastdetailnumbertrendchart.pleaseSelectVersion')"
                 style="width: 320px"
                 @change="fetchChartData">
        <el-option v-for="item in versionOptions"
                   :key="item.versionId"
                   :label="item.versionCode"
                   :value="item.versionId" />
      </el-select>
    </div>

    <div class="trend-chart-content" v-loading="loading">
      <el-card class="trend-chart-part-info" shadow="never">
        <template #header>
          <span class="trend-chart-section-title">{{ $t('custmat.forecastdetailnumbertrendchart.partInfoTitle') }}</span>
        </template>
        <el-descriptions v-if="partInfo" :column="4" border size="small">
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailPartNumber')">{{ partInfo.partNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailPartName')">{{ partInfo.partName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailSpecification')">{{ partInfo.specification }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailPartType')">{{ partInfo.partTypeName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailCategory')">{{ partInfo.categoryName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailModel')">{{ partInfo.model }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailDrawingNumber')">{{ partInfo.drawingNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailVersion')">{{ partInfo.version }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailUnit')">{{ partInfo.unit }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailSourceType')">{{ partInfo.sourceTypeName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailManufacturer')">{{ partInfo.manufacturer }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailManufacturerPartNumber')">{{ partInfo.manufacturerPartNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailLotControl')">
            {{ partInfo.lotControl ? $t('custmat.forecastdetailnumbertrendchart.lotControlYes') : $t('custmat.forecastdetailnumbertrendchart.lotControlNo') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailStatus')">
            {{ partInfo.status ? $t('custmat.forecastdetailnumbertrendchart.statusEnabled') : $t('custmat.forecastdetailnumbertrendchart.statusDisabled') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.forecastdetailnumbertrendchart.detailRemark')" :span="3">{{ partInfo.remark }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <div class="trend-chart-section">
        <div class="trend-chart-section-title">{{ $t('custmat.forecastdetailnumbertrendchart.barChartTitle') }}</div>
        <div ref="barChartRef" class="trend-chart-canvas"></div>
      </div>

      <div class="trend-chart-section">
        <div class="trend-chart-section-title">{{ $t('custmat.forecastdetailnumbertrendchart.areaChartTitle') }}</div>
        <div ref="areaChartRef" class="trend-chart-canvas"></div>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, computed, nextTick, onMounted, onBeforeUnmount } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import echarts from '@/utils/echarts'
import {
  GET_FORECAST_VERSION_DROP_API,
  GET_NUMBER_TREND_API
} from '@/config/api/custmat/forecast-detail/numbertrend'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  partNumber: { type: String, default: '' }
})
const emit = defineEmits(['update:modelValue'])

const { t } = useI18n()

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value)
})

const loading = ref(false)
const versionOptions = ref([])
const selectedVersionIds = ref([])
const partInfo = ref(null)
const chartRows = ref([])

const barChartRef = ref(null)
const areaChartRef = ref(null)
let barChartInstance = null
let areaChartInstance = null
let requestSeq = 0

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const renderBarChart = (rows) => {
  if (!barChartInstance) return

  barChartInstance.setOption({
    tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
    legend: {
      bottom: 0,
      data: [
        t('custmat.forecastdetailnumbertrendchart.dayQty'),
        t('custmat.forecastdetailnumbertrendchart.weekQty'),
        t('custmat.forecastdetailnumbertrendchart.totalQty')
      ]
    },
    grid: { left: 40, right: 20, top: 30, bottom: 40, containLabel: true },
    xAxis: { type: 'category', data: rows.map((row) => row.versionCode) },
    yAxis: { type: 'value' },
    series: [
      {
        name: t('custmat.forecastdetailnumbertrendchart.dayQty'),
        type: 'bar',
        data: rows.map((row) => Number(row.dayQty) || 0)
      },
      {
        name: t('custmat.forecastdetailnumbertrendchart.weekQty'),
        type: 'bar',
        data: rows.map((row) => Number(row.weekQty) || 0)
      },
      {
        name: t('custmat.forecastdetailnumbertrendchart.totalQty'),
        type: 'bar',
        data: rows.map((row) => Number(row.totalQty) || 0)
      }
    ]
  }, true)
}

const renderAreaChart = (rows) => {
  if (!areaChartInstance) return

  areaChartInstance.setOption({
    tooltip: { trigger: 'axis' },
    grid: { left: 40, right: 20, top: 30, bottom: 30, containLabel: true },
    xAxis: { type: 'category', data: rows.map((row) => row.versionCode), boundaryGap: false },
    yAxis: { type: 'value' },
    series: [
      {
        name: t('custmat.forecastdetailnumbertrendchart.totalQty'),
        type: 'line',
        areaStyle: {},
        smooth: true,
        data: rows.map((row) => Number(row.totalQty) || 0)
      }
    ]
  }, true)
}

const fetchChartData = async () => {
  if (!props.partNumber) {
    showMessage(t('custmat.forecastdetailnumbertrendchart.missingPartNumber'), 'warning')
    return
  }
  if (!selectedVersionIds.value.length) {
    chartRows.value = []
    renderBarChart([])
    renderAreaChart([])
    return
  }

  const seq = ++requestSeq
  loading.value = true
  try {
    const res = await post(GET_NUMBER_TREND_API.GET_NUMBER_TREND, {
      partNumber: props.partNumber,
      versionIds: selectedVersionIds.value.map(String)
    })
    if (seq !== requestSeq) return

    partInfo.value = res.data?.partInfo || null
    chartRows.value = Array.isArray(res.data?.versions) ? res.data.versions : []
    renderBarChart(chartRows.value)
    renderAreaChart(chartRows.value)
    await nextTick()
    handleResize()
  } catch (error) {
    if (seq !== requestSeq) return
    reportError(error, t('custmat.forecastdetailnumbertrendchart.getFailed'))
  } finally {
    if (seq === requestSeq) loading.value = false
  }
}

const fetchVersionOptions = async () => {
  const seq = requestSeq
  try {
    const res = await post(GET_FORECAST_VERSION_DROP_API.GET_FORECAST_VERSION_DROP, {})
    if (seq !== requestSeq) return

    versionOptions.value = Array.isArray(res.data) ? res.data : []
    selectedVersionIds.value = versionOptions.value.slice(0, 5).map((item) => item.versionId)
    await fetchChartData()
  } catch (error) {
    if (seq !== requestSeq) return
    reportError(error, t('custmat.forecastdetailnumbertrendchart.getVersionFailed'))
  }
}

const handleResize = () => {
  barChartInstance?.resize()
  areaChartInstance?.resize()
}

const handleOpen = () => {
  requestSeq += 1
  partInfo.value = null
  chartRows.value = []
  versionOptions.value = []
  selectedVersionIds.value = []
  fetchVersionOptions()
}

const handleOpened = async () => {
  await nextTick()
  if (!barChartRef.value || !areaChartRef.value) return

  barChartInstance = echarts.init(barChartRef.value)
  areaChartInstance = echarts.init(areaChartRef.value)
  renderBarChart(chartRows.value)
  renderAreaChart(chartRows.value)
  handleResize()
}

const handleClosed = () => {
  requestSeq += 1
  loading.value = false
  barChartInstance?.dispose()
  areaChartInstance?.dispose()
  barChartInstance = null
  areaChartInstance = null
  partInfo.value = null
  chartRows.value = []
  versionOptions.value = []
  selectedVersionIds.value = []
}

onMounted(() => {
  window.addEventListener('resize', handleResize)
})

onBeforeUnmount(() => {
  window.removeEventListener('resize', handleResize)
  barChartInstance?.dispose()
  areaChartInstance?.dispose()
  barChartInstance = null
  areaChartInstance = null
})
</script>

<style scoped>
.trend-chart-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}

.trend-chart-meta {
  color: #606266;
  font-size: 14px;
}

.trend-chart-content {
  max-height: 72vh;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.trend-chart-part-info {
  flex-shrink: 0;
}

.trend-chart-part-info :deep(.el-card__header) {
  padding: 10px 16px;
}

.trend-chart-part-info :deep(.el-card__body) {
  padding: 12px 16px;
}

.trend-chart-section {
  flex-shrink: 0;
  height: 320px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 12px;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
}

.trend-chart-section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  flex-shrink: 0;
  margin-bottom: 8px;
}

.trend-chart-canvas {
  flex: 1;
  min-height: 0;
  width: 100%;
}
</style>
