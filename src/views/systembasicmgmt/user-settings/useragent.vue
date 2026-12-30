<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('systembasicmgmt.userAgent.ariaFilterLabel')">
        <el-form-item :label="$t('systembasicmgmt.userAgent.userNo')">
          <el-input v-model="filters.userNo"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.userAgent.pleaseEnterUserNo')"
                    clearable />
        </el-form-item>
        <el-form-item :label="$t('systembasicmgmt.userAgent.userName')">
          <el-input v-model="filters.userName"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.userAgent.pleaseEnterUserName')"
                    clearable />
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
        <el-table :data="userList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('systembasicmgmt.userAgent.index')" width="70" align="center" fixed />
          <el-table-column prop="userNo" :label="$t('systembasicmgmt.userAgent.userNo')" align="left" min-width="120" />
          <el-table-column prop="userName" :label="$t('systembasicmgmt.userAgent.userName')" align="left" min-width="180" />
          <el-table-column prop="departmentName" :label="$t('systembasicmgmt.userAgent.department')" align="left" min-width="320" show-overflow-tooltip />
          <el-table-column prop="positionName" :label="$t('systembasicmgmt.userAgent.position')" align="left" min-width="120" />
          <el-table-column :label="$t('systembasicmgmt.userAgent.isReview')" align="center" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.isReview === '1' ? 'primary' : 'info'">
                {{ scope.row.isReview === '1' ? $t('common.yes') : $t('common.no') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('systembasicmgmt.userAgent.isAgent')" align="center" width="100">
            <template #default="scope">
              <el-tag :type="scope.row.isAgent === '1' ? 'primary' : 'info'">
                {{ scope.row.isAgent === '1' ? $t('common.yes') : $t('common.no') }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('systembasicmgmt.userAgent.operation')" min-width="320" fixed="right" align="center">
            <template #default="scope">
              <el-button size="small" type="success" @click="handleAddAgentForUser(scope.row)" plain>
                {{ $t('systembasicmgmt.userAgent.addAgent') }}
              </el-button>
              <el-button size="small" type="primary" @click="handleViewProactiveAgent(scope.row)" plain>
                {{ $t('systembasicmgmt.userAgent.viewAgentList') }}
              </el-button>
              <el-button size="small" type="info" @click="handleViewAgent(scope.row)" plain>
                {{ $t('systembasicmgmt.userAgent.viewProactiveAgent') }}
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

    <el-dialog v-model="agentDialogVisible"
               :title="agentDialogTitle"
               width="65%"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               class="agent-dialog"
               @closed="handleAgentDialogClosed">
      <div class="dialog-table-wrapper">
        <el-table :data="agentList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="agentLoading"
                  height="370"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('systembasicmgmt.userAgent.index')" width="70" align="center" />
          <el-table-column prop="agentUserNo" :label="$t('systembasicmgmt.userAgent.agentUserNo')" align="left" min-width="110" />
          <el-table-column prop="agentUserName" :label="$t('systembasicmgmt.userAgent.agentUser')" align="left" min-width="200" />
          <el-table-column prop="startTime"
                           :label="$t('systembasicmgmt.userAgent.startTime')"
                           align="center"
                           min-width="160"
                           :formatter="(row, col, val) => formatDateTime(val)" />
          <el-table-column prop="endTime"
                           :label="$t('systembasicmgmt.userAgent.endTime')"
                           align="center"
                           min-width="160"
                           :formatter="(row, col, val) => formatDateTime(val)" />
          <el-table-column :label="$t('common.operation')" align="center" width="120">
            <template #default="scope">
              <el-button size="small" type="danger" @click="handleDeleteAgent(scope.$index)">
                {{ $t('common.delete') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <el-button @click="agentDialogVisible = false">{{ $t('common.close') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="userSelectDialogVisible"
               :title="`${$t('systembasicmgmt.userAgent.addAgent')} - ${currentUserInfo.userName || ''}`"
               width="min(calc(100% - 32px), max(70%, 900px))"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               class="personnel-select-dialog user-select-dialog"
               @closed="handleUserSelectDialogClosed">
      <div class="user-select-body">
        <el-form ref="agentTimeFormRef"
                 :model="agentTimeRange"
                 :rules="agentTimeFormRules"
                 class="agent-time-form"
                 role="form"
                 :aria-label="$t('systembasicmgmt.userAgent.ariaAgentTimeLabel')">
          <div class="agent-time-form-row">
            <el-form-item :label="$t('systembasicmgmt.userAgent.startTime')" prop="startTime">
              <el-date-picker v-model="agentTimeRange.startTime"
                              type="datetime"
                              style="width: 100%"
                              :placeholder="$t('systembasicmgmt.userAgent.pleaseSelectStartTime')"
                              :disabled-date="(date) => agentTimeRange.endTime && date > new Date(agentTimeRange.endTime)"
                              @change="handleStartTimeChange"
                              format="YYYY-MM-DD HH:mm:ss"
                              value-format="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.userAgent.endTime')" prop="endTime">
              <el-date-picker v-model="agentTimeRange.endTime"
                              type="datetime"
                              style="width: 100%"
                              :placeholder="$t('systembasicmgmt.userAgent.pleaseSelectEndTime')"
                              :disabled-date="(date) => agentTimeRange.startTime && date < new Date(agentTimeRange.startTime)"
                              @change="handleEndTimeChange"
                              format="YYYY-MM-DD HH:mm:ss"
                              value-format="YYYY-MM-DD HH:mm:ss" />
            </el-form-item>
          </div>
        </el-form>

        <el-divider style="margin: 0" />

        <el-form :inline="true"
                 :model="userSelectFilters"
                 class="personnel-select-filters compact-user-filters conventional-filter-form"
                 role="search"
                 :aria-label="$t('systembasicmgmt.userAgent.ariaUserSelectLabel')">
          <el-form-item :label="$t('systembasicmgmt.userAgent.userNo')">
            <el-input v-model="userSelectFilters.userNo"
                      style="width: 220px"
                      :placeholder="$t('systembasicmgmt.userAgent.pleaseInputUserNo')"
                      clearable />
          </el-form-item>
          <el-form-item :label="$t('systembasicmgmt.userAgent.userName')">
            <el-input v-model="userSelectFilters.userName"
                      style="width: 220px"
                      :placeholder="$t('systembasicmgmt.userAgent.pleaseInputUserName')"
                      clearable />
          </el-form-item>
          <el-form-item class="form-button-group">
            <el-button type="primary" @click="handleUserSelectSearch">{{ $t('common.search') }}</el-button>
            <el-button @click="handleUserSelectReset">{{ $t('common.reset') }}</el-button>
          </el-form-item>
        </el-form>

        <div class="user-select-table-wrap">
          <el-table :data="userSelectList"
                    border
                    stripe
                    :header-cell-style="{ background: '#f5f7fa' }"
                    v-loading="userSelectLoading"
                    class="conventional-table dialog-select-table"
                    height="100%"
                    @row-click="handleUserSelectRowClick"
                    :empty-text="$t('common.noData')"
                    >
            <el-table-column width="50" align="center">
              <template #default="scope">
                <el-radio :model-value="selectedUserId"
                          :value="String(scope.row.userId)"
                          @click.stop="handleUserSelectRowClick(scope.row)">
                  <span></span>
                </el-radio>
              </template>
            </el-table-column>
            <el-table-column prop="userNo" :label="$t('systembasicmgmt.userAgent.userNo')" align="center" min-width="80" />
            <el-table-column prop="userName" :label="$t('systembasicmgmt.userAgent.userName')" align="left" min-width="120" />
            <el-table-column prop="departmentName" :label="$t('systembasicmgmt.userAgent.department')" align="left" min-width="320" show-overflow-tooltip />
            <el-table-column prop="positionName" :label="$t('systembasicmgmt.userAgent.position')" align="left" min-width="150" show-overflow-tooltip />
            <el-table-column :label="$t('systembasicmgmt.userAgent.isReview')" align="center" width="110">
              <template #default="scope">
                <el-tag :type="Number(scope.row.isReview) === 1 ? 'primary' : 'info'">
                  {{ Number(scope.row.isReview) === 1 ? $t('common.yes') : $t('common.no') }}
                </el-tag>
              </template>
            </el-table-column>
          </el-table>
        </div>

      </div>

      <template #footer>
        <div class="dialog-footer-row">
          <div class="dialog-footer-pagination">
            <el-pagination v-model:current-page="userSelectPagination.pageIndex"
                           v-model:page-size="userSelectPagination.pageSize"
                           :page-sizes="[10, 15, 20, 50]"
                           layout="total, sizes, prev, pager, next, jumper"
                           :total="userSelectPagination.totalCount"
                           @size-change="handleUserSelectSizeChange"
                           @current-change="handleUserSelectPageChange" />
          </div>
          <div class="dialog-footer-actions">
            <el-button @click="userSelectDialogVisible = false">{{ $t('common.cancel') }}</el-button>
            <el-button type="primary"
                       @click="handleConfirmUserSelect"
                       :disabled="!selectedUserId || userSelectLoading || !hasValidAgentTimeRange()"
                       :loading="confirmLoading">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="proactiveAgentDialogVisible"
               :title="proactiveAgentDialogTitle"
               width="65%"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               class="proactive-agent-dialog"
               @closed="handleProactiveAgentDialogClosed">
      <div class="dialog-table-wrapper">
        <el-table :data="proactiveAgentList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="proactiveAgentLoading"
                  height="370"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('systembasicmgmt.userAgent.index')" width="70" align="center" />
          <el-table-column prop="substituteUserNo" :label="$t('systembasicmgmt.userAgent.substituteUserNo')" align="left" min-width="110" />
          <el-table-column prop="substituteUserName" :label="$t('systembasicmgmt.userAgent.substituteUserName')" align="left" min-width="200" />
          <el-table-column prop="startTime"
                           :label="$t('systembasicmgmt.userAgent.startTime')"
                           align="center"
                           min-width="160"
                           :formatter="(row, col, val) => formatDateTime(val)" />
          <el-table-column prop="endTime"
                           :label="$t('systembasicmgmt.userAgent.endTime')"
                           align="center"
                           min-width="160"
                           :formatter="(row, col, val) => formatDateTime(val)" />
        </el-table>
      </div>
      <template #footer>
        <el-button @click="proactiveAgentDialogVisible = false">{{ $t('common.close') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessageBox } from 'element-plus'
import { ElMessage, reportError } from '@/utils/message'
import { useI18n } from 'vue-i18n'
import { post } from '@/utils/request'
import {
  GET_USER_PAGES_API,
  GET_USER_AGENT_API,
  GET_USER_AGENT_INSERT_API,
  GET_USER_AGENT_DELETE_API,
  GET_USER_VIEW_API
} from '@/config/api/systembasicmgmt/user-settings/useragent'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null
let userSelectSearchTimer = null
let userSelectTimeTimer = null

const userList = ref([])
const loading = ref(false)

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filters = reactive({
  userNo: '',
  userName: ''
})

const agentDialogVisible = ref(false)
const agentDialogTitle = ref('')
const agentList = ref([])
const agentLoading = ref(false)
const currentUserId = ref('')
const currentUserInfo = ref({})

const userSelectDialogVisible = ref(false)
const userSelectLoading = ref(false)
const userSelectList = ref([])
const selectedUserId = ref('')
const agentTimeFormRef = ref(null)
const confirmLoading = ref(false)

const agentTimeRange = reactive({
  startTime: '',
  endTime: ''
})

const agentTimeFormRules = {
  startTime: [
    { required: true, message: () => t('systembasicmgmt.userAgent.pleaseSelectStartTime'), trigger: 'change' }
  ],
  endTime: [
    { required: true, message: () => t('systembasicmgmt.userAgent.pleaseSelectEndTime'), trigger: 'change' }
  ]
}

const userSelectFilters = reactive({
  userNo: '',
  userName: ''
})

const userSelectPagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const proactiveAgentDialogVisible = ref(false)
const proactiveAgentDialogTitle = ref('')
const proactiveAgentList = ref([])
const proactiveAgentLoading = ref(false)

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const formatDateTime = (val) => {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

/** 统一提交 DateTime：优先保留本地字符串，仅规范为 ISO 本地时间格式 */
const toDateTimePayload = (val) => {
  if (!val) return null
  if (typeof val === 'string') {
    const normalized = val.trim().replace(' ', 'T')
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(normalized)) {
      return `${normalized}:00`
    }
    if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(normalized)) {
      return normalized
    }
  }

  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

const clearAgentTimeValidate = () => {
  try {
    agentTimeFormRef.value?.clearValidate()
  } catch {
    // 对话框尚未渲染完成时忽略
  }
}

const fetchUserPages = async () => {
  loading.value = true
  try {
    const res = await post(GET_USER_PAGES_API.GET_USER_PAGES, {
      userNo: filters.userNo,
      userName: filters.userName,
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      totalCount: pagination.totalCount
    })

    userList.value = (res.data || []).map((row) => {
      const review = row.isReview ?? row.isApproval ?? row.IsApproval
      return { ...row, isReview: review === '1' || review === 1 ? '1' : '0' }
    })
    pagination.totalCount = res.totalCount || 0
  } finally {
    loading.value = false
  }
}

const fetchUserAgentList = async (substituteUserId) => {
  agentLoading.value = true
  try {
    const formData = new FormData()
    formData.append('substituteUserId', substituteUserId)
    const res = await post(GET_USER_AGENT_API.GET_USER_AGENT, formData)

    agentList.value = res.data || []
  } catch (error) {
    agentList.value = []
    reportError(error, t('systembasicmgmt.userAgent.getFailed'))
  } finally {
    agentLoading.value = false
  }
}

let userSelectRequestId = 0
let selectionToValidate = ''

const hasValidAgentTimeRange = () => {
  if (!agentTimeRange.startTime || !agentTimeRange.endTime) return false
  const start = new Date(agentTimeRange.startTime).getTime()
  const end = new Date(agentTimeRange.endTime).getTime()
  return Number.isFinite(start) && Number.isFinite(end) && start < end
}

const fetchUserSelectList = async (validateSelection = false) => {
  const requestId = ++userSelectRequestId
  validateSelection = validateSelection || !!selectionToValidate
  const selectedId = selectedUserId.value || selectionToValidate
  const payload = {
    substituteUserId: currentUserId.value,
    userNo: userSelectFilters.userNo,
    userName: userSelectFilters.userName,
    pageIndex: userSelectPagination.pageIndex,
    pageSize: userSelectPagination.pageSize
  }
  const period = hasValidAgentTimeRange()
    ? {
      startTime: toDateTimePayload(agentTimeRange.startTime),
      endTime: toDateTimePayload(agentTimeRange.endTime)
    }
    : {}
  if (validateSelection) {
    selectionToValidate = selectedId
    selectedUserId.value = ''
    userSelectList.value = []
  }
  userSelectLoading.value = true
  try {
    const res = await post(GET_USER_VIEW_API.GET_USER_VIEW, { ...payload, ...period })
    if (requestId !== userSelectRequestId) return
    if (validateSelection && selectedId) {
      const selected = await post(GET_USER_VIEW_API.GET_USER_VIEW, {
        ...payload, ...period, userId: selectedId, pageIndex: 1, pageSize: 1
      })
      if (requestId !== userSelectRequestId) return
      selectedUserId.value = selected.data?.some(row => String(row.userId) === String(selectedId)) ? selectedId : ''
      selectionToValidate = ''
    }
    userSelectList.value = res.data || []
    userSelectPagination.totalCount = res.totalCount || 0
  } catch (error) {
    if (requestId !== userSelectRequestId) return
    userSelectList.value = []
    userSelectPagination.totalCount = 0
    if (validateSelection) {
      selectedUserId.value = ''
      selectionToValidate = ''
    }
    reportError(error, t('systembasicmgmt.userAgent.getFailed'))
  } finally {
    if (requestId === userSelectRequestId) userSelectLoading.value = false
  }
}

const fetchProactiveAgentList = async (userId) => {
  proactiveAgentLoading.value = true
  try {
    const res = await post(GET_USER_AGENT_API.GET_USER_PRO_AGENT, { userId })

    proactiveAgentList.value = res.data || []
  } catch (error) {
    proactiveAgentList.value = []
    reportError(error, t('systembasicmgmt.userAgent.getFailed'))
  } finally {
    proactiveAgentLoading.value = false
  }
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchUserPages()
  }, DEBOUNCE_MS)
}

const scheduleUserSelectSearch = () => {
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  userSelectLoading.value = true
  userSelectSearchTimer = setTimeout(() => {
    userSelectPagination.pageIndex = 1
    fetchUserSelectList()
  }, DEBOUNCE_MS)
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  filters.userNo = ''
  filters.userName = ''
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchUserPages()
}

const handlePageChange = () => {
  fetchUserPages()
}

const handleViewAgent = async (row) => {
  currentUserId.value = row.userId
  agentDialogTitle.value = `${t('systembasicmgmt.userAgent.agentDetails')} - ${row.userName || ''}`
  agentDialogVisible.value = true
  await fetchUserAgentList(row.userId)
}

const handleViewProactiveAgent = async (row) => {
  proactiveAgentDialogTitle.value = `${t('systembasicmgmt.userAgent.proactiveAgentDetails')} - ${row.userName || ''}`
  proactiveAgentDialogVisible.value = true
  await fetchProactiveAgentList(row.userId)
}

const handleAddAgentForUser = async (row) => {
  ++userSelectRequestId
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  if (userSelectTimeTimer) clearTimeout(userSelectTimeTimer)
  selectionToValidate = ''
  currentUserId.value = row.userId
  currentUserInfo.value = row
  selectedUserId.value = ''
  Object.assign(agentTimeRange, { startTime: '', endTime: '' })
  Object.assign(userSelectFilters, { userNo: '', userName: '' })
  userSelectPagination.pageIndex = 1

  userSelectDialogVisible.value = true

  await nextTick()
  // 打开对话框后清除时间校验状态，避免保留上一次的必填错误提示
  clearAgentTimeValidate()
  await fetchUserSelectList()
}

const handleAgentDialogClosed = () => {
  agentList.value = []
  currentUserId.value = ''
  agentDialogTitle.value = ''
}

const handleProactiveAgentDialogClosed = () => {
  proactiveAgentList.value = []
  proactiveAgentDialogTitle.value = ''
}

const handleUserSelectDialogClosed = () => {
  ++userSelectRequestId
  selectionToValidate = ''
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  if (userSelectTimeTimer) clearTimeout(userSelectTimeTimer)
  userSelectList.value = []
  userSelectPagination.totalCount = 0
  userSelectLoading.value = false
  currentUserInfo.value = {}
  currentUserId.value = ''
  selectedUserId.value = ''
  Object.assign(agentTimeRange, { startTime: '', endTime: '' })
  Object.assign(userSelectFilters, { userNo: '', userName: '' })
  clearAgentTimeValidate()
}

const handleDeleteAgent = async (index) => {
  const agent = agentList.value[index]
  try {
    await ElMessageBox.confirm(
      t('systembasicmgmt.userAgent.confirmDeleteAgent', { name: agent.agentUserName }),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }

  const res = await post(GET_USER_AGENT_DELETE_API.GET_USER_AGENT_DELETE, {
    substituteUserId: agent.substituteUserId,
    agentUserId: agent.agentUserId,
    startTime: agent.startTime,
    endTime: agent.endTime
  })

  showMessage(res.message, 'success')
  await fetchUserAgentList(currentUserId.value)
  agentDialogVisible.value = false
  await fetchUserPages()
}

const handleUserSelectSearch = () => scheduleUserSelectSearch()

const handleUserSelectReset = () => {
  Object.assign(userSelectFilters, { userNo: '', userName: '' })
  scheduleUserSelectSearch()
}

const handleUserSelectSizeChange = () => {
  userSelectPagination.pageIndex = 1
  fetchUserSelectList()
}

const handleUserSelectPageChange = () => {
  fetchUserSelectList()
}

/** 新增代理只能指定一个用户，点击某行即选中该用户 */
const handleUserSelectRowClick = (row) => {
  selectedUserId.value = row?.userId ? String(row.userId) : ''
}

const refreshAgentTimeRange = () => {
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  if (userSelectTimeTimer) clearTimeout(userSelectTimeTimer)
  userSelectPagination.pageIndex = 1
  userSelectLoading.value = true
  userSelectTimeTimer = setTimeout(() => {
    userSelectTimeTimer = null
    fetchUserSelectList(true)
  }, DEBOUNCE_MS)
}

const handleStartTimeChange = (value) => {
  if (value && agentTimeRange.endTime && new Date(value) >= new Date(agentTimeRange.endTime)) {
    showMessage(t('systembasicmgmt.userAgent.startTimeCannotLaterThanEndTime'), 'warning')
    agentTimeRange.startTime = ''
  }
  return refreshAgentTimeRange()
}

const handleEndTimeChange = (value) => {
  if (value && agentTimeRange.startTime && new Date(value) <= new Date(agentTimeRange.startTime)) {
    showMessage(t('systembasicmgmt.userAgent.endTimeCannotEarlierThanStartTime'), 'warning')
    agentTimeRange.endTime = ''
  }
  return refreshAgentTimeRange()
}

const handleConfirmUserSelect = async () => {
  if (userSelectLoading.value || !hasValidAgentTimeRange()) return
  if (!selectedUserId.value) {
    showMessage(t('systembasicmgmt.userAgent.pleaseSelectUser'), 'warning')
    return
  }

  const valid = await agentTimeFormRef.value?.validate().catch(() => false)
  if (!valid) return

  confirmLoading.value = true
  try {
    const startTime = toDateTimePayload(agentTimeRange.startTime)
    const endTime = toDateTimePayload(agentTimeRange.endTime)

    await post(GET_USER_AGENT_INSERT_API.GET_USER_AGENT_INSERT, {
      agentUserId: selectedUserId.value,
      substituteUserId: currentUserId.value,
      startTime,
      endTime
    })

    showMessage(t('common.saveSuccess'), 'success')
    userSelectDialogVisible.value = false

    selectedUserId.value = ''
    Object.assign(agentTimeRange, { startTime: '', endTime: '' })

    await fetchUserAgentList(currentUserId.value)
    currentUserInfo.value = {}
    await fetchUserPages()
  } finally {
    confirmLoading.value = false
  }
}

onMounted(async () => {
  await fetchUserPages()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  if (userSelectTimeTimer) clearTimeout(userSelectTimeTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.dialog-table-wrapper {
  height: 380px;
  padding-top: 20px;
}

:deep(.user-select-dialog .el-dialog) {
  height: 550px;
  overflow: hidden;
}

:deep(.user-select-dialog .el-dialog__body) {
  height: calc(550px - 120px);
  overflow: auto;
  padding: 0 20px 20px 20px;
}

:deep(.user-select-dialog .el-dialog__header) {
  padding-bottom: 15px;
}

.user-select-body {
  height: 510px;
  display: flex;
  flex-direction: column;
}

.user-select-table-wrap {
  flex: 1;
  min-height: 0;
  margin-bottom: 16px;
}

.user-select-table-wrap .el-table {
  height: 100%;
}

.dialog-footer-row {
  padding-top: 0;
}

.agent-time-form {
  padding: 12px 16px 16px 0;
}

.agent-time-form-row {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  max-width: 660px;
  align-items: center;
  gap: 24px;
  margin-bottom: 0;
}

.agent-time-form-row .el-form-item {
  min-width: 0;
  margin-bottom: 0;
}

.agent-time-form-row :deep(.el-form-item__content) {
  min-width: 0;
}

@media (max-width: 600px) {
  .agent-time-form-row .el-form-item {
    flex-direction: column;
    align-items: stretch;
  }

  .agent-time-form-row :deep(.el-form-item__label) {
    justify-content: flex-start;
    padding-right: 0;
  }
}

.conventional-table :deep(.el-checkbox) {
  height: auto;
}
</style>
