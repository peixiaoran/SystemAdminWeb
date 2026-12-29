<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" @submit.prevent="searchRecords">
        <el-form-item :label="t('formbusiness.workflowhandover.sourceUserNo')">
          <el-input v-model="filters.sourceUserNo" style="width: 220px" clearable
                    :placeholder="t('formbusiness.workflowhandover.sourceUserNoPlaceholder')" @keyup.enter="searchRecords" />
        </el-form-item>
        <el-form-item :label="t('formbusiness.workflowhandover.targetUserNo')">
          <el-input v-model="filters.targetUserNo" style="width: 220px" clearable
                    :placeholder="t('formbusiness.workflowhandover.targetUserNoPlaceholder')" @keyup.enter="searchRecords" />
        </el-form-item>
        <el-form-item class="form-button-group">
          <el-button type="primary" plain @click="searchRecords">{{ t('common.search') }}</el-button>
          <el-button plain @click="resetRecords">{{ t('common.reset') }}</el-button>
        </el-form-item>
        <el-form-item class="form-right-button">
          <el-button type="primary" @click="openHandover">{{ t('formbusiness.workflowhandover.handoverButton') }}</el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table :data="records" v-loading="recordsLoading" border stripe class="conventional-table"
                  :header-cell-style="{ background: '#f5f7fa' }" :empty-text="t('common.noData')">
          <el-table-column type="index" :index="recordIndex" :label="t('formbusiness.workflowhandover.index')" width="70" align="center" />
          <el-table-column :label="t('formbusiness.workflowhandover.sourceUser')" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">{{ userDisplay(row.sourceUserNo, row.sourceUserName) }}</template>
          </el-table-column>
          <el-table-column :label="t('formbusiness.workflowhandover.targetUser')" min-width="200" show-overflow-tooltip>
            <template #default="{ row }">{{ userDisplay(row.targetUserNo, row.targetUserName) }}</template>
          </el-table-column>
          <el-table-column prop="affectedCount" :label="t('formbusiness.workflowhandover.affectedCount')" width="150" align="center" />
          <el-table-column :label="t('formbusiness.workflowhandover.operator')" min-width="180" show-overflow-tooltip>
            <template #default="{ row }">{{ userDisplay(row.operationUserNo, row.operationUserName) }}</template>
          </el-table-column>
          <el-table-column prop="handoverDate" :label="t('formbusiness.workflowhandover.handoverTime')" min-width="180" align="center">
            <template #default="{ row }">{{ formatDateTime(row.handoverDate) }}</template>
          </el-table-column>
          <el-table-column :label="t('common.operation')" width="140" align="center" fixed="right">
            <template #default="{ row }">
              <el-button size="small" type="primary" plain @click="openDetail(row)">{{ t('formbusiness.workflowhandover.viewDetail') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination v-model:current-page="recordPage.pageIndex" v-model:page-size="recordPage.pageSize" :total="recordPage.totalCount"
                       :page-sizes="[10, 15, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
                       @size-change="handleRecordSizeChange" @current-change="fetchRecords" />
      </div>
    </el-card>

    <el-dialog v-model="handoverVisible" :title="t('formbusiness.workflowhandover.pending')" width="min(1100px, 94vw)"
               class="handover-dialog" append-to-body :modal="true" :lock-scroll="true" draggable
               :close-on-click-modal="false" :close-on-press-escape="!saving" :show-close="!saving" @closed="resetHandover">
      <section class="handover-panel">
        <div class="handover-people">
          <div class="person-column">
            <el-popover trigger="hover" placement="bottom-start" :width="380" :disabled="!source"
                        :show-after="100" :hide-after="100" popper-class="handover-relation-popper">
              <template #reference>
                <button type="button" class="person-selector" :class="{ 'is-selected': source }" :disabled="saving" @click="openPicker('source')">
                  <span class="person-icon"><el-icon><User /></el-icon></span>
                  <span class="person-content">
                    <span class="person-label">{{ t('formbusiness.workflowhandover.source') }}</span>
                    <span class="person-name" :class="{ 'is-placeholder': !source }">{{ source ? userName(source) || source.userNo : t('common.pleaseSelect') }}</span>
                    <span v-if="source" class="person-detail" :title="personDetail(source)">{{ personDetail(source) }}</span>
                  </span>
                  <el-icon class="person-chevron"><ArrowRight /></el-icon>
                </button>
              </template>
              <div class="relation-panel" v-loading="relationsLoading">
                <div class="relation-row">
                  <span class="relation-label">{{ t('formbusiness.workflowhandover.agentRelation') }}</span>
                  <span class="relation-values">
                    <span v-for="(item, index) in sourceRelations.agents" :key="`agent-${index}`" class="relation-item">{{ agentRelationText(item) }}</span>
                    <span v-if="!sourceRelations.agents.length" class="relation-empty">{{ t('formbusiness.workflowhandover.none') }}</span>
                  </span>
                </div>
                <div class="relation-row">
                  <span class="relation-label">{{ t('formbusiness.workflowhandover.partTimeRelation') }}</span>
                  <span class="relation-values">
                    <span v-for="(item, index) in sourceRelations.partTimes" :key="`part-time-${index}`" class="relation-item">{{ partTimeRelationText(item) }}</span>
                    <span v-if="!sourceRelations.partTimes.length" class="relation-empty">{{ t('formbusiness.workflowhandover.none') }}</span>
                  </span>
                </div>
              </div>
            </el-popover>
          </div>
          <span class="transfer-arrow" aria-hidden="true"><el-icon><Right /></el-icon></span>
          <div class="person-column">
            <button type="button" class="person-selector target-selector" :class="{ 'is-selected': target }"
                    :disabled="saving" @click="openPicker('target')">
              <span class="person-icon"><el-icon><UserFilled /></el-icon></span>
              <span class="person-content">
                <span class="person-label">{{ t('formbusiness.workflowhandover.target') }}</span>
                <span class="person-name" :class="{ 'is-placeholder': !target }">{{ target ? userName(target) || target.userNo : t('common.pleaseSelect') }}</span>
                <span v-if="target" class="person-detail" :title="personDetail(target)">{{ personDetail(target) }}</span>
              </span>
              <el-icon class="person-chevron"><ArrowRight /></el-icon>
            </button>
          </div>
        </div>
        <div class="handover-actions">
          <el-button type="primary" :disabled="!canExecute" :loading="saving" @click="execute">
            {{ t('formbusiness.workflowhandover.execute') }}
          </el-button>
        </div>
      </section>

      <div class="results-heading">
        <div class="results-title">
          <h3>{{ t('formbusiness.workflowhandover.affectedTasks') }}</h3>
          <span v-if="hasPreview" class="results-count">{{ t('formbusiness.workflowhandover.items', { count: previewPage.totalCount }) }}</span>
        </div>
      </div>
      <div class="table-container handover-table-wrap">
        <el-table ref="previewTableRef" :data="hasPreview ? previewRows : []" v-loading="previewLoading" height="320" class="conventional-table handover-table"
                  :row-key="previewRowKey" @selection-change="handlePreviewSelection"
                  :header-cell-style="{ background: 'var(--el-fill-color-light)' }">
          <el-table-column type="selection" width="48" align="center" :reserve-selection="true" />
          <el-table-column prop="formNo" :label="t('formbusiness.workflowhandover.formNo')" min-width="180" show-overflow-tooltip />
          <el-table-column prop="formTypeName" :label="t('formbusiness.workflowhandover.formType')" min-width="160" show-overflow-tooltip />
          <el-table-column prop="applyUserName" :label="t('formbusiness.workflowhandover.applyUserName')" min-width="130" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="t('formbusiness.workflowhandover.applyUserDeptName')" min-width="200" show-overflow-tooltip />
          <el-table-column prop="stepName" :label="t('formbusiness.workflowhandover.step')" min-width="180" show-overflow-tooltip />
          <el-table-column :label="t('formbusiness.workflowhandover.mode')" width="140" align="center">
            <template #default="{ row }"><el-tag size="small" type="info" effect="plain">{{ modeLabel(row.reviewMode) }}</el-tag></template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="72" :description="hasPreview ? t('common.noData') : t('formbusiness.workflowhandover.emptyBeforePreview')" />
          </template>
        </el-table>
      </div>
      <div class="pagination-wrapper results-footer">
        <el-pagination v-model:current-page="previewPage.pageIndex" v-model:page-size="previewPage.pageSize" :total="previewPage.totalCount"
                       :page-sizes="[10, 15, 20, 30, 50]" layout="total, sizes, prev, pager, next"
                       :disabled="saving || previewLoading || !hasPreview" @current-change="fetchPreview" @size-change="preview" />
      </div>
    </el-dialog>

    <el-dialog v-model="pickerVisible" :title="t(`formbusiness.workflowhandover.${pickerRole}`)" width="min(1200px, 94vw)" class="personnel-select-dialog handover-picker" append-to-body :lock-scroll="true" draggable :close-on-click-modal="false" @closed="closePicker">
      <el-form :inline="true" :model="pickerSearch" class="personnel-select-filters conventional-filter-form picker-filters" @submit.prevent="searchUsers">
        <el-form-item :label="t('formbusiness.workflowhandover.userNo')"><el-input v-model="pickerSearch.userNo" :placeholder="t('formbusiness.workflowhandover.userNo')" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item :label="t('formbusiness.workflowhandover.userName')"><el-input v-model="pickerSearch.userName" :placeholder="t('formbusiness.workflowhandover.userName')" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchUsers">{{ t('common.search') }}</el-button>
          <el-button @click="resetSearch">{{ t('common.reset') }}</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="users" v-loading="usersLoading" border stripe height="480" class="dialog-select-table" highlight-current-row :header-cell-style="{ background: 'var(--el-fill-color-light)' }" row-key="userId" @row-click="selectPending">
        <el-table-column width="48" align="center">
          <template #default="{ row }"><el-radio :model-value="String(pendingUser?.userId || '')" :value="String(row.userId)" :aria-label="userLabel(row)" @click.stop="selectPending(row)"><span></span></el-radio></template>
        </el-table-column>
        <el-table-column prop="userNo" :label="t('formbusiness.workflowhandover.userNo')" min-width="140" />
        <el-table-column :label="t('formbusiness.workflowhandover.userName')" min-width="180">
          <template #default="{ row }">{{ userName(row) }}</template>
        </el-table-column>
        <el-table-column prop="departmentName" :label="t('formbusiness.workflowhandover.department')" min-width="150" />
        <el-table-column prop="positionName" :label="t('formbusiness.workflowhandover.position')" min-width="110" />
      </el-table>
      <template #footer>
        <div class="picker-footer">
          <el-pagination v-model:current-page="userPage.pageIndex" v-model:page-size="userPage.pageSize" :total="userPage.totalCount"
                         :page-sizes="[10, 15, 20, 30, 50]" layout="total, sizes, prev, pager, next" @current-change="fetchUsers" @size-change="searchUsers" />
          <div class="picker-actions"><el-button @click="pickerVisible = false">{{ t('common.cancel') }}</el-button><el-button type="primary" :disabled="!pendingUser" @click="confirmPicker">{{ t('common.confirm') }}</el-button></div>
        </div>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" :title="t('formbusiness.workflowhandover.detailTitle')" width="min(1100px, 94vw)" append-to-body :close-on-click-modal="false" @closed="resetDetail">
      <div v-if="detailRecord" class="detail-summary">
        <div class="detail-pair">
          <div class="detail-person">
            <span class="detail-label">{{ t('formbusiness.workflowhandover.sourceUser') }}</span>
            <span class="detail-value">{{ userDisplay(detailRecord.sourceUserNo, detailRecord.sourceUserName) }}</span>
          </div>
          <el-icon class="detail-arrow"><Right /></el-icon>
          <div class="detail-person">
            <span class="detail-label">{{ t('formbusiness.workflowhandover.targetUser') }}</span>
            <span class="detail-value">{{ userDisplay(detailRecord.targetUserNo, detailRecord.targetUserName) }}</span>
          </div>
        </div>
        <div class="detail-meta">
          <span>{{ t('formbusiness.workflowhandover.affectedCount') }} {{ detailRecord.affectedCount }}</span>
          <span>{{ t('formbusiness.workflowhandover.operator') }} {{ userDisplay(detailRecord.operationUserNo, detailRecord.operationUserName) }}</span>
          <span>{{ formatDateTime(detailRecord.handoverDate) }}</span>
        </div>
      </div>
      <div class="table-container detail-table-wrap">
        <el-table :data="detailRows" v-loading="detailLoading" border stripe class="conventional-table"
                  :header-cell-style="{ background: 'var(--el-fill-color-light)' }">
          <el-table-column v-if="detailRecord?.kind === 'Pending'" prop="formNo" :label="t('formbusiness.workflowhandover.formNo')" min-width="180" show-overflow-tooltip />
          <el-table-column prop="formTypeName" :label="t('formbusiness.workflowhandover.formType')" min-width="160" show-overflow-tooltip />
          <el-table-column v-if="detailRecord?.kind === 'Pending'" prop="applyUserName" :label="t('formbusiness.workflowhandover.applyUserName')" min-width="130" show-overflow-tooltip />
          <el-table-column v-if="detailRecord?.kind === 'Pending'" prop="applyUserDeptName" :label="t('formbusiness.workflowhandover.applyUserDeptName')" min-width="200" show-overflow-tooltip />
          <el-table-column prop="stepName" :label="t('formbusiness.workflowhandover.step')" min-width="180" show-overflow-tooltip />
          <el-table-column :label="t('formbusiness.workflowhandover.mode')" width="140" align="center">
            <template #default="{ row }"><el-tag size="small" type="info" effect="plain">{{ modeLabel(row.reviewMode) }}</el-tag></template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="72" :description="t('common.noData')" />
          </template>
        </el-table>
      </div>
      <div class="pagination-wrapper detail-footer">
        <el-pagination v-model:current-page="detailPage.pageIndex" v-model:page-size="detailPage.pageSize" :total="detailPage.totalCount"
                       :page-sizes="[10, 15, 20, 30, 50]" layout="total, sizes, prev, pager, next" :disabled="detailLoading"
                       @current-change="fetchDetail" @size-change="handleDetailSizeChange" />
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessageBox } from 'element-plus'
import { ArrowRight, Right, User, UserFilled } from '@element-plus/icons-vue'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { WORKFLOW_HANDOVER_API } from '@/config/api/formbusiness/form-workflow/workflowhandover'

const { t, locale } = useI18n()

const DEBOUNCE_MS = 300
let recordSearchTimer = null
let userSearchTimer = null

// 交接记录列表
const filters = reactive({ sourceUserNo: '', targetUserNo: '' })
const records = ref([])
const recordsLoading = ref(false)
const recordPage = reactive({ pageIndex: 1, pageSize: 20, totalCount: 0 })
let recordRequest = 0

const formatDateTime = val => {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}
const formatDate = val => {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const userDisplay = (userNo, name) => [userNo, name].filter(Boolean).join(' / ')
const recordIndex = index => (recordPage.pageIndex - 1) * recordPage.pageSize + index + 1

const fetchRecords = async () => {
  const request = ++recordRequest
  recordsLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.RECORDS, {
      sourceUserNo: filters.sourceUserNo, targetUserNo: filters.targetUserNo,
      pageIndex: recordPage.pageIndex, pageSize: recordPage.pageSize
    })
    if (request !== recordRequest) return
    records.value = res.data || []
    recordPage.totalCount = res.totalCount || 0
  } catch (error) {
    if (request !== recordRequest) return
    records.value = []
    recordPage.totalCount = 0
    reportError(error)
  } finally {
    if (request === recordRequest) recordsLoading.value = false
  }
}
const searchRecords = () => {
  if (recordSearchTimer) clearTimeout(recordSearchTimer)
  recordsLoading.value = true
  recordSearchTimer = setTimeout(() => {
    recordPage.pageIndex = 1
    fetchRecords()
  }, DEBOUNCE_MS)
}
const resetRecords = () => {
  filters.sourceUserNo = ''
  filters.targetUserNo = ''
  return searchRecords()
}
const handleRecordSizeChange = () => { recordPage.pageIndex = 1; return fetchRecords() }

// A 页面：当前待审交接
const handoverVisible = ref(false)
const source = ref(null)
const target = ref(null)
const saving = ref(false)
const previewRows = ref([])
const previewLoading = ref(false)
const previewKey = ref('')
const previewTableRef = ref(null)
const selectedPreviewRows = ref([])
const previewPage = reactive({ pageIndex: 1, pageSize: 20, totalCount: 0 })
const signature = () => JSON.stringify([source.value?.userId])
const hasPreview = computed(() => previewKey.value === signature())
const canExecute = computed(() => !saving.value && !previewLoading.value && hasPreview.value &&
  !!source.value && !!target.value && source.value.userId !== target.value.userId && selectedPreviewRows.value.length > 0)
const previewRowKey = row => `${row.formId ?? 0}:${row.stepId}`
const handlePreviewSelection = rows => { selectedPreviewRows.value = rows }
let previewRequest = 0
const userName = user => locale.value === 'zh-CN' ? user.userNameCn : user.userNameEn
const userLabel = user => [user.userNo, userName(user)].filter(Boolean).join(' / ')
const personDetail = user => [user.userNo, user.departmentName, user.positionName].filter(Boolean).join(' · ')
const modeLabel = mode => ['Review', 'OrReview', 'AndReview'].includes(mode) ? t(`formbusiness.workflowhandover.${mode}`) : mode
const warning = message => ElMessage({ type: 'warning', message, plain: true })

const invalidatePreview = () => {
  previewRequest++
  previewKey.value = ''
  previewLoading.value = false
  previewRows.value = []
  previewPage.totalCount = 0
  previewPage.pageIndex = 1
  selectedPreviewRows.value = []
  previewTableRef.value?.clearSelection()
}
const validateUsers = () => {
  if (!source.value || !target.value || source.value.userId === target.value.userId) {
    warning(t('formbusiness.workflowhandover.chooseUsers'))
    return false
  }
  return true
}
const fetchPreview = async () => {
  if (!source.value || saving.value) return
  const request = ++previewRequest
  const key = signature()
  previewKey.value = ''
  previewLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.PREVIEW, { sourceUserId: source.value.userId, pageIndex: previewPage.pageIndex, pageSize: previewPage.pageSize })

    if (request !== previewRequest || key !== signature()) return

    previewRows.value = res.data || []
    previewPage.totalCount = res.totalCount || 0
    previewKey.value = key
  } catch (error) {
    reportError(error)
  } finally {
    if (request === previewRequest) previewLoading.value = false
  }
}
const preview = () => { previewPage.pageIndex = 1; return fetchPreview() }
const refreshPreview = () => {
  invalidatePreview()
  if (!source.value) return
  previewPage.pageIndex = 1
  return fetchPreview()
}
const execute = async () => {
  if (!canExecute.value || !validateUsers()) return
  const key = signature()
  const selected = selectedPreviewRows.value
  if (!selected.length) return
  const command = {
    sourceUserId: source.value.userId, targetUserId: target.value.userId,
    expectedCount: previewPage.totalCount,
    items: selected.map(row => ({ formId: String(row.formId ?? '0'), stepId: String(row.stepId) }))
  }
  try {
    await ElMessageBox.confirm(t('formbusiness.workflowhandover.confirm', { count: selected.length, source: userLabel(source.value), target: userLabel(target.value) }), t('common.tip'), { type: 'warning' })
  } catch { return }
  if (key !== signature() || !canExecute.value) return
  saving.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.EXECUTE, command)

    ElMessage({ type: 'success', message: t('formbusiness.workflowhandover.success', { count: res.data }), plain: true })
    saving.value = false
    handoverVisible.value = false
    recordPage.pageIndex = 1
    await fetchRecords()
  } catch (error) {
    if (error.code === 409) {
      saving.value = false
      refreshPreview()
    }
    reportError(error)
  } finally { saving.value = false }
}

// 被交接人代理和兼任关系
const relationsLoading = ref(false)
const sourceRelations = reactive({ agents: [], partTimes: [] })
let relationRequest = 0
const fetchRelations = async userId => {
  const request = ++relationRequest
  relationsLoading.value = true
  sourceRelations.agents = []
  sourceRelations.partTimes = []
  try {
    const res = await post(WORKFLOW_HANDOVER_API.USER_RELATIONS, { userId })
    if (request !== relationRequest) return
    sourceRelations.agents = res.data?.agents || []
    sourceRelations.partTimes = res.data?.partTimes || []
  } catch (error) {
    if (request !== relationRequest) return
    reportError(error)
  } finally {
    if (request === relationRequest) relationsLoading.value = false
  }
}
const relationPeriod = item => `${formatDate(item.startTime)} ~ ${formatDate(item.endTime)}`
const agentRelationText = item => {
  const user = [item.userNo, item.userName].filter(Boolean).join(' ')
  const text = item.direction === 'Passive'
    ? t('formbusiness.workflowhandover.agentPassive', { user })
    : t('formbusiness.workflowhandover.agentProactive', { user })
  return `${text}（${relationPeriod(item)}）`
}
const partTimeRelationText = item => `${[item.departmentName, item.positionName].filter(Boolean).join(' · ')}（${relationPeriod(item)}）`

const openHandover = () => {
  resetHandover()
  handoverVisible.value = true
}
const resetHandover = () => {
  saving.value = false
  source.value = null
  target.value = null
  invalidatePreview()
  relationRequest++
  relationsLoading.value = false
  sourceRelations.agents = []
  sourceRelations.partTimes = []
  pickerVisible.value = false
  closePicker()
}

// B 页面：人员选择
const pickerVisible = ref(false)
const pickerRole = ref('source')
const pendingUser = ref(null)
const users = ref([])
const usersLoading = ref(false)
const pickerSearch = reactive({ userNo: '', userName: '' })
const userPage = reactive({ pageIndex: 1, pageSize: 30, totalCount: 0 })
let userRequest = 0
const closePicker = () => { userRequest++; usersLoading.value = false; users.value = []; pendingUser.value = null }
const fetchUsers = async () => {
  const request = ++userRequest
  usersLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.USERS, {
      ...pickerSearch, pageIndex: userPage.pageIndex, pageSize: userPage.pageSize,
      onlyAvailable: pickerRole.value === 'target', excludeUserId: (pickerRole.value === 'source' ? target.value?.userId : source.value?.userId) || null
    })

    if (request !== userRequest) return
    users.value = res.data || []; userPage.totalCount = res.totalCount || 0
  } catch (error) {
    reportError(error)
  } finally { if (request === userRequest) usersLoading.value = false }
}
const openPicker = role => {
  if (saving.value) return
  pickerRole.value = role
  pendingUser.value = role === 'source' ? source.value : target.value
  pickerSearch.userNo = ''; pickerSearch.userName = ''; userPage.pageIndex = 1; userPage.totalCount = 0; users.value = []
  pickerVisible.value = true
  return fetchUsers()
}
const searchUsers = () => {
  if (userSearchTimer) clearTimeout(userSearchTimer)
  usersLoading.value = true
  userSearchTimer = setTimeout(() => {
    userPage.pageIndex = 1
    fetchUsers()
  }, DEBOUNCE_MS)
}
const resetSearch = () => { pickerSearch.userNo = ''; pickerSearch.userName = ''; return searchUsers() }
const selectPending = user => { pendingUser.value = { ...user, userId: String(user.userId) } }
const confirmPicker = () => {
  if (!pendingUser.value) return
  const other = pickerRole.value === 'source' ? target.value : source.value
  if (other?.userId === pendingUser.value.userId) { warning(t('formbusiness.workflowhandover.chooseUsers')); return }
  if (pickerRole.value === 'source') {
    source.value = { ...pendingUser.value }
    fetchRelations(source.value.userId)
  } else {
    target.value = { ...pendingUser.value }
  }
  pickerVisible.value = false
  if (pickerRole.value === 'source') return refreshPreview()
}

// 记录详情
const detailVisible = ref(false)
const detailRecord = ref(null)
const detailRows = ref([])
const detailLoading = ref(false)
const detailPage = reactive({ pageIndex: 1, pageSize: 20, totalCount: 0 })
let detailRequest = 0
const fetchDetail = async () => {
  if (!detailRecord.value) return
  const request = ++detailRequest
  detailLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.RECORD_DETAILS, {
      handoverRecordId: detailRecord.value.handoverRecordId,
      pageIndex: detailPage.pageIndex, pageSize: detailPage.pageSize
    })
    if (request !== detailRequest) return
    detailRows.value = res.data || []
    detailPage.totalCount = res.totalCount || 0
  } catch (error) {
    if (request !== detailRequest) return
    detailRows.value = []
    detailPage.totalCount = 0
    reportError(error)
  } finally {
    if (request === detailRequest) detailLoading.value = false
  }
}
const openDetail = row => {
  resetDetail()
  detailRecord.value = row
  detailVisible.value = true
  return fetchDetail()
}
const resetDetail = () => {
  detailRequest++
  detailLoading.value = false
  detailRecord.value = null
  detailRows.value = []
  detailPage.totalCount = 0
  detailPage.pageIndex = 1
}
const handleDetailSizeChange = () => { detailPage.pageIndex = 1; return fetchDetail() }

onMounted(() => fetchRecords())
onUnmounted(() => {
  if (recordSearchTimer) clearTimeout(recordSearchTimer)
  if (userSearchTimer) clearTimeout(userSearchTimer)
  recordRequest++; previewRequest++; userRequest++; relationRequest++; detailRequest++
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.handover-panel {
  padding: 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-extra-light);
}
.handover-people {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
  align-items: stretch;
  gap: 16px;
}
.person-column { display: flex; flex-direction: column; min-width: 0; }
.person-selector {
  display: flex;
  align-items: center;
  flex: 1;
  gap: 12px;
  width: 100%;
  min-width: 0;
  min-height: 74px;
  padding: 11px 15px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: var(--el-bg-color);
  box-sizing: border-box;
  color: var(--el-text-color-primary);
  font: inherit;
  text-align: left;
  cursor: pointer;
  transition: border-color .18s, background-color .18s;
}
.person-selector:hover:not(:disabled) { border-color: var(--el-color-primary-light-5); }
.person-selector:focus-visible { outline: 2px solid var(--el-color-primary-light-5); outline-offset: 3px; }
.person-selector:disabled { cursor: not-allowed; opacity: .65; }
.target-selector.is-selected { border-color: var(--el-color-primary-light-5); }
.person-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 18px;
}
.target-selector .person-icon { background: var(--el-color-primary-light-9); color: var(--el-color-primary); }
.person-content { display: flex; flex: 1; flex-direction: column; min-width: 0; gap: 3px; line-height: 1.3; }
.person-label { color: var(--el-text-color-secondary); font-size: 12px; }
.person-name { font-size: 15px; font-weight: 600; }
.person-name.is-placeholder { color: var(--el-text-color-placeholder); font-weight: 400; }
.person-name, .person-detail { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.person-detail { color: var(--el-text-color-secondary); font-size: 12px; }
.person-chevron { flex-shrink: 0; color: var(--el-text-color-placeholder); font-size: 13px; }
.transfer-arrow {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  align-self: center;
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 16px;
}
.relation-panel {
  display: flex;
  flex-direction: column;
  gap: 8px;
  font-size: 12px;
  line-height: 1.6;
  text-align: left;
}
.relation-row { display: flex; gap: 8px; line-height: 1.6; }
.relation-label { flex-shrink: 0; color: var(--el-text-color-secondary); }
.relation-values { display: flex; flex-wrap: wrap; gap: 4px 12px; min-width: 0; }
.relation-item { color: var(--el-text-color-regular); word-break: break-word; }
.relation-empty { color: var(--el-text-color-placeholder); }
.handover-actions { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 14px; }
.handover-actions :deep(.el-button + .el-button) { margin-left: 0; }
.results-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 16px 0; }
.results-title { display: flex; align-items: center; gap: 9px; }
.results-title h3 { margin: 0; font-size: 14px; font-weight: 600; }
.results-count { padding: 2px 8px; border-radius: 4px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 12px; }
.handover-table-wrap { min-width: 0; height: 320px; flex: none; overflow: hidden; }
.handover-table :deep(th.el-table__cell) { height: 42px; font-weight: 500; }
.handover-table :deep(.el-table__empty-block) { min-height: 200px; }
.results-footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; width: 100%; }
.results-footer :deep(.el-pagination) { margin-left: auto; flex-shrink: 0; justify-content: flex-end; }
.picker-filters { gap: 12px; padding: 0 0 18px; }
.picker-filters :deep(.el-input) { width: 190px; }
.picker-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.picker-actions { display: flex; flex-shrink: 0; }
.picker-footer :deep(.el-pagination) { max-width: 100%; overflow-x: auto; }

.detail-summary {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 20px;
  margin-bottom: 16px;
  padding: 12px 16px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-extra-light);
}
.detail-pair { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; min-width: 0; }
.detail-person { display: flex; flex-direction: column; gap: 2px; min-width: 0; }
.detail-label { color: var(--el-text-color-secondary); font-size: 12px; }
.detail-value { font-size: 14px; font-weight: 600; }
.detail-arrow { flex-shrink: 0; color: var(--el-text-color-placeholder); font-size: 16px; }
.detail-meta { display: flex; flex-wrap: wrap; gap: 4px 16px; margin-left: auto; color: var(--el-text-color-secondary); font-size: 12px; }
.detail-table-wrap { min-width: 0; }
.detail-footer { display: flex; justify-content: flex-end; margin-top: 16px; }

@media (max-width: 640px) {
  .handover-panel { padding: 12px; }
  .handover-people { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .transfer-arrow { justify-self: center; transform: rotate(90deg); font-size: 14px; }
  .handover-table-wrap { flex: 1 0 260px; }
  .results-footer { align-items: flex-start; }
  .results-footer :deep(.el-pagination) { max-width: 100%; overflow-x: auto; }
  .picker-filters :deep(.el-form-item) { margin-right: 0; }
  .detail-meta { margin-left: 0; }
}
</style>

<style>
.handover-picker .el-dialog__footer { padding-top: 0 !important; }
</style>
