<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('systembasicmgmt.emailOutbox.ariaFilterLabel')">
        <el-form-item>
          <el-button :icon="Filter" @click="filterDialogVisible = true">
            {{ $t('systembasicmgmt.emailOutbox.filterQuery') }}
          </el-button>
          <el-button :icon="RefreshLeft" :title="$t('systembasicmgmt.emailOutbox.clearAll')" @click="handleClearFiltersAndSearch" />
        </el-form-item>
      </el-form>

      <el-dialog
        v-model="filterDialogVisible"
        :title="$t('systembasicmgmt.emailOutbox.filterQuery')"
        width="700px"
        destroy-on-close
        append-to-body
      >
        <el-form :model="filters" :inline="true" label-width="90px" class="dialog-form filter-dialog">
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.emailOutbox.filter.toAddress')">
              <el-input v-model="filters.toAddress"
                        style="width: 100%;"
                        :placeholder="$t('systembasicmgmt.emailOutbox.pleaseInputToAddress')"
                        clearable />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.emailOutbox.filter.status')">
              <el-select v-model="filters.status"
                         style="width: 100%;"
                         :placeholder="$t('systembasicmgmt.emailOutbox.pleaseSelectStatus')"
                         clearable>
                <el-option v-for="item in statusOptions"
                           :key="item.status"
                           :label="item.statusName"
                           :value="item.status" />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-row full-width">
            <el-form-item :label="$t('systembasicmgmt.emailOutbox.filter.subject')">
              <el-input v-model="filters.subject"
                        type="textarea"
                        :rows="2"
                        resize="none"
                        :placeholder="$t('systembasicmgmt.emailOutbox.pleaseInputSubject')" />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.emailOutbox.filter.startTime')">
              <el-date-picker
                v-model="filters.startTime"
                type="datetime"
                style="width: 100%;"
                :placeholder="$t('systembasicmgmt.emailOutbox.pleaseSelectStartTime')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DDTHH:mm:ss" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.emailOutbox.filter.endTime')">
              <el-date-picker
                v-model="filters.endTime"
                type="datetime"
                style="width: 100%;"
                :placeholder="$t('systembasicmgmt.emailOutbox.pleaseSelectEndTime')"
                format="YYYY-MM-DD HH:mm:ss"
                value-format="YYYY-MM-DDTHH:mm:ss" />
            </el-form-item>
          </div>
        </el-form>

        <template #footer>
          <div class="filter-dialog-footer">
            <el-button @click="handleClearFilters">
              {{ $t('systembasicmgmt.emailOutbox.clearAll') }}
            </el-button>
            <el-button type="primary" @click="handleSearch">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table :data="emailOutboxList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')">
          <el-table-column type="index" :label="$t('systembasicmgmt.emailOutbox.index')" width="70" align="center" fixed />
          <el-table-column prop="toAddress" :label="$t('systembasicmgmt.emailOutbox.toAddress')" align="left" min-width="160" show-overflow-tooltip />
          <el-table-column prop="ccAddress" :label="$t('systembasicmgmt.emailOutbox.ccAddress')" align="left" min-width="120" show-overflow-tooltip />
          <el-table-column prop="subject" :label="$t('systembasicmgmt.emailOutbox.subject')" align="left" min-width="200" show-overflow-tooltip />
          <el-table-column :label="$t('systembasicmgmt.emailOutbox.statusName')" align="center" min-width="100">
            <template #default="scope">
              <el-tag :type="getStatusTagType(scope.row.status)">
                {{ getStatusName(scope.row) }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="retryCount" :label="$t('systembasicmgmt.emailOutbox.retryCount')" align="center" width="110" />
          <el-table-column prop="errorMessage" :label="$t('systembasicmgmt.emailOutbox.errorMessage')" align="left" min-width="140" show-overflow-tooltip />
          <el-table-column prop="createdDate"
                           :label="$t('systembasicmgmt.emailOutbox.createdDate')"
                           align="center"
                           width="170"
                           :formatter="(row, col, val) => formatDateTime(val)" />
          <el-table-column prop="sentDate"
                           :label="$t('systembasicmgmt.emailOutbox.sentDate')"
                           align="center"
                           width="170"
                           :formatter="(row, col, val) => formatDateTime(val)" />
          <el-table-column :label="$t('systembasicmgmt.emailOutbox.operation')" width="110" fixed="right" align="center">
            <template #default="scope">
              <el-button type="primary" link @click="handleViewDetail(scope.row)">
                {{ $t('systembasicmgmt.emailOutbox.detail') }}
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

    <el-dialog
      v-model="detailDialogVisible"
      :title="$t('systembasicmgmt.emailOutbox.detailTitle')"
      width="900px"
      destroy-on-close
      append-to-body
      @close="handleDetailClose"
    >
      <div v-loading="detailLoading" class="email-detail">
        <template v-if="detail">
          <el-descriptions :column="2" border label-width="140px">
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.emailId')">
              {{ detail.emailId || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.statusName')">
              <el-tag :type="getStatusTagType(detail.status)">
                {{ getStatusName(detail) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.toAddress')">
              {{ detail.toAddress || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.ccAddress')">
              {{ detail.ccAddress || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.bccAddress')">
              {{ detail.bccAddress || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.subject')">
              {{ detail.subject || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.retryCount')">
              {{ detail.retryCount ?? '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.nextRetryDate')">
              {{ formatDateTime(detail.nextRetryDate) || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.createdDate')">
              {{ formatDateTime(detail.createdDate) || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.sentDate')">
              {{ formatDateTime(detail.sentDate) || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.errorMessage')" :span="2">
              {{ detail.errorMessage || '-' }}
            </el-descriptions-item>
            <el-descriptions-item :label="$t('systembasicmgmt.emailOutbox.attachments')" :span="2">
              <div v-if="attachmentList.length > 0" class="attachment-list">
                <div v-for="item in attachmentList" :key="item.key" class="attachment-item">
                  <span class="attachment-name">{{ item.name }}</span>
                  <el-button
                    type="primary"
                    link
                    class="attachment-download-btn"
                    :loading="downloadingKeys.has(item.key)"
                    @click="handleDownloadAttachment(item)"
                  >
                    {{ $t('systembasicmgmt.emailOutbox.download') }}
                  </el-button>
                </div>
              </div>
              <span v-else>{{ $t('systembasicmgmt.emailOutbox.noAttachments') }}</span>
            </el-descriptions-item>
          </el-descriptions>
        </template>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { ElMessage, reportError } from '@/utils/message'
import { useI18n } from 'vue-i18n'
import { post, postBlob } from '@/utils/request'
import { EMAIL_OUTBOX_API } from '@/config/api/systembasicmgmt/system-config/emailoutbox'
import { Filter, RefreshLeft } from '@element-plus/icons-vue'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

const STATUS_TAG_TYPES = {
  Pending: 'info',
  Sending: 'warning',
  Sent: 'success',
  Failed: 'danger'
}

const STATUS_FALLBACK_OPTIONS = [
  { status: 'Pending', key: 'pending' },
  { status: 'Sending', key: 'sending' },
  { status: 'Sent', key: 'success' },
  { status: 'Failed', key: 'failed' }
]

const statusOptions = ref(
  STATUS_FALLBACK_OPTIONS.map((item) => ({
    status: item.status,
    statusName: t(`systembasicmgmt.emailOutbox.status.${item.key}`)
  }))
)

const emailOutboxList = ref([])
const loading = ref(false)

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filterDialogVisible = ref(false)

const defaultFilters = () => ({
  toAddress: '',
  subject: '',
  status: null,
  startTime: '',
  endTime: ''
})

const filters = reactive(defaultFilters())

const detailDialogVisible = ref(false)
const detailLoading = ref(false)
const detail = ref(null)
const downloadingKeys = reactive(new Set())

const formatDateTime = (val) => {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const getStatusName = (row) => {
  if (row?.statusName) return row.statusName
  const item = STATUS_FALLBACK_OPTIONS.find((option) => option.status === row?.status)
  return item ? t(`systembasicmgmt.emailOutbox.status.${item.key}`) : (row?.status || '-')
}

const getStatusTagType = (status) => STATUS_TAG_TYPES[status] ?? 'info'

const getFileNameFromPath = (path) => {
  if (!path || typeof path !== 'string') return ''
  const clean = path.split('?')[0].replace(/\/+$/, '')
  const name = clean.substring(clean.lastIndexOf('/') + 1)
  try {
    return decodeURIComponent(name)
  } catch {
    return name
  }
}

const parseAttachments = (raw) => {
  if (!raw || typeof raw !== 'string') return []
  return raw
    .split(';')
    .map((item) => item.trim())
    .filter(Boolean)
    .map((path, index) => ({
      key: `${index}-${path}`,
      name: getFileNameFromPath(path) || path,
      path
    }))
}

const attachmentList = computed(() => parseAttachments(detail.value?.attachments))

const getHeaderValue = (headers, name) => {
  if (!headers) return ''
  if (typeof headers.get === 'function') return headers.get(name) || ''
  return headers[name] || headers[name.toLowerCase()] || ''
}

const parseFileNameFromDisposition = (disposition) => {
  if (!disposition) return ''
  const starMatch = disposition.match(/filename\*\s*=\s*([^;]+)/i)
  if (starMatch?.[1]) {
    let val = starMatch[1].trim().replace(/^"|"$/g, '').replace(/^UTF-8''/i, '')
    try {
      return decodeURIComponent(val)
    } catch {
      return val
    }
  }
  const match = disposition.match(/filename\s*=\s*("?)([^";]+)\1/i)
  if (match?.[2]) {
    const val = match[2].trim()
    try {
      return decodeURIComponent(val)
    } catch {
      return val
    }
  }
  return ''
}

const parseBlobResult = async (blob) => {
  try {
    const text = await blob.text()
    const json = JSON.parse(text)
    if (json && typeof json === 'object' && ('code' in json || 'success' in json || 'message' in json || 'Message' in json)) {
      return { isResult: true, message: json.message || json.Message || '' }
    }
  } catch {
    // 非 JSON 内容，按文件流处理
  }
  return { isResult: false, message: '' }
}

const triggerBlobDownload = (blob, fileName) => {
  const blobUrl = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = blobUrl
  link.download = fileName || ''
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  window.URL.revokeObjectURL(blobUrl)
}

const handleDownloadAttachment = async (item) => {
  const emailId = detail.value?.emailId
  if (!item?.path || !emailId || downloadingKeys.has(item.key)) return
  downloadingKeys.add(item.key)
  try {
    const res = await postBlob(EMAIL_OUTBOX_API.DOWNLOAD_ATTACHMENT, {
      emailId,
      attachmentPath: item.path
    })
    const blob = res?.data
    const contentType = getHeaderValue(res?.headers, 'content-type').toLowerCase()
    if (contentType.includes('application/json')) {
      const result = await parseBlobResult(blob)
      if (result.isResult) {
        ElMessage({
          message: result.message || t('systembasicmgmt.emailOutbox.downloadFailed'),
          type: 'error',
          plain: true,
          showClose: true
        })
        return
      }
    }
    const fileName = parseFileNameFromDisposition(getHeaderValue(res?.headers, 'content-disposition')) || item.name
    triggerBlobDownload(blob, fileName)
  } catch (error) {
    reportError(error, t('systembasicmgmt.emailOutbox.downloadFailed'))
  } finally {
    downloadingKeys.delete(item.key)
  }
}

const fetchStatusDrop = async () => {
  try {
    const res = await post(EMAIL_OUTBOX_API.GET_STATUS_DROP, {})

    if (Array.isArray(res.data) && res.data.length > 0) {
      statusOptions.value = res.data
    }
  } catch (error) {
    reportError(error)
  }
}

const fetchEmailOutboxPage = async () => {
  loading.value = true
  try {
    const res = await post(EMAIL_OUTBOX_API.GET_EMAIL_OUTBOX_PAGE, {
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      toAddress: filters.toAddress || '',
      subject: filters.subject || '',
      status: filters.status || null,
      startTime: filters.startTime || null,
      endTime: filters.endTime || null
    })

    emailOutboxList.value = res.data || []
    pagination.totalCount = res.totalCount || 0
  } catch (error) {
    reportError(error)
  } finally {
    loading.value = false
  }
}

const handleViewDetail = async (row) => {
  detailDialogVisible.value = true
  detailLoading.value = true
  detail.value = null
  try {
    const res = await post(EMAIL_OUTBOX_API.GET_EMAIL_OUTBOX_ENTITY, {
      emailId: row.emailId
    })

    detail.value = res.data || null
  } catch (error) {
    reportError(error)

    detailDialogVisible.value = false
  } finally {
    detailLoading.value = false
  }
}

const handleDetailClose = () => {
  detail.value = null
  detailLoading.value = false
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchEmailOutboxPage()
  }, DEBOUNCE_MS)
}

const handleSearch = () => {
  filterDialogVisible.value = false
  scheduleSearch()
}

const handleClearFilters = () => {
  Object.assign(filters, defaultFilters())
}

const handleClearFiltersAndSearch = () => {
  handleClearFilters()
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchEmailOutboxPage()
}

const handlePageChange = () => {
  fetchEmailOutboxPage()
}

onMounted(() => {
  fetchStatusDrop()
  fetchEmailOutboxPage()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.conventional-table :deep(.el-table__header .cell) {
  white-space: nowrap;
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

.email-detail {
  min-height: 120px;
}

.email-detail :deep(.el-descriptions__table) {
  width: 100%;
  table-layout: fixed;
}

.email-detail :deep(.el-descriptions__table .el-descriptions__cell) {
  word-break: break-word;
}

.attachment-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.attachment-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.attachment-name {
  word-break: break-all;
}

.attachment-download-btn {
  width: 88px;
  justify-content: flex-start;
  flex-shrink: 0;
}
</style>
