<template>
  <el-dialog v-model="visible"
             :title="$t('custmat.numbertrendchart.pageTitle')"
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
        {{ $t('custmat.numbertrend.partNumber') }}：{{ partNumber }}
      </span>
      <el-select v-model="selectedVersionIds"
                 multiple
                 collapse-tags
                 collapse-tags-tooltip
                 :placeholder="$t('custmat.numbertrendchart.pleaseSelectVersion')"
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
          <span class="trend-chart-section-title">{{ $t('custmat.numbertrendchart.partInfoTitle') }}</span>
        </template>
        <el-descriptions v-if="partInfo" :column="4" border size="small">
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailPartNumber')">{{ partInfo.partNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailPartName')">{{ partInfo.partName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailSpecification')">{{ partInfo.specification }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailPartType')">{{ partInfo.partTypeName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailCategory')">{{ partInfo.categoryName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailModel')">{{ partInfo.model }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailDrawingNumber')">{{ partInfo.drawingNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailVersion')">{{ partInfo.version }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailUnit')">{{ partInfo.unit }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailSourceType')">{{ partInfo.sourceTypeName }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailManufacturer')">{{ partInfo.manufacturer }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailManufacturerPartNumber')">{{ partInfo.manufacturerPartNumber }}</el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailLotControl')">
            {{ partInfo.lotControl ? $t('custmat.numbertrendchart.lotControlYes') : $t('custmat.numbertrendchart.lotControlNo') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailStatus')">
            {{ partInfo.status ? $t('custmat.numbertrendchart.statusEnabled') : $t('custmat.numbertrendchart.statusDisabled') }}
          </el-descriptions-item>
          <el-descriptions-item :label="$t('custmat.numbertrendchart.detailRemark')" :span="3">{{ partInfo.remark }}</el-descriptions-item>
        </el-descriptions>
      </el-card>

      <div class="trend-chart-section">
        <div class="trend-chart-section-title">{{ $t('custmat.numbertrendchart.barChartTitle') }}</div>
        <div ref="barChartRef" class="trend-chart-canvas"></div>
      </div>

      <div class="trend-chart-section">
        <div class="trend-chart-section-title">{{ $t('custmat.numbertrendchart.areaChartTitle') }}</div>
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
} from '@/config/api/custmat/rolling-forecast/numbertrend'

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
        t('custmat.numbertrendchart.dayQty'),
        t('custmat.numbertrendchart.weekQty'),
        t('custmat.numbertrendchart.totalQty')
      ]
    },
    grid: { left: 40, right: 20, top: 30, bottom: 40, containLabel: true },
    xAxis: { type: 'category', data: rows.map((row) => row.versionCode) },
    yAxis: { type: 'value' },
    series: [
      {
        name: t('custmat.numbertrendchart.dayQty'),
        type: 'bar',
        data: rows.map((row) => Number(row.dayQty) || 0)
      },
      {
        name: t('custmat.numbertrendchart.weekQty'),
        type: 'bar',
        data: rows.map((row) => Number(row.weekQty) || 0)
      },
      {
        name: t('custmat.numbertrendchart.totalQty'),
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
        name: t('custmat.numbertrendchart.totalQty'),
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
    showMessage(t('custmat.numbertrendchart.missingPartNumber'), 'warning')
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
    reportError(error, t('custmat.numbertrendchart.getFailed'))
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
    selectedVersionIds.value = versionOptions.value.slice(0, 7).map((item) => item.versionId)
    await fetchChartData()
  } catch (error) {
    if (seq !== requestSeq) return
    reportError(error, t('custmat.numbertrendchart.getVersionFailed'))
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
