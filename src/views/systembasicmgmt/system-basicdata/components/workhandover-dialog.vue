<template>
  <el-dialog v-model="visible"
             :title="t('systembasicmgmt.userInfo.workHandoverTitle')"
             width="min(1100px, 94vw)"
             class="work-handover-dialog"
             append-to-body
             :modal="false"
             :modal-penetrable="true"
             :lock-scroll="false"
             draggable
             :close-on-click-modal="false"
             :close-on-press-escape="!saving"
             :show-close="!saving"
             @closed="resetDialog">
    <section class="handover-panel">
      <div class="handover-people">
        <div class="person-column">
          <div class="person-selector is-selected is-static">
            <span class="person-icon"><el-icon><User /></el-icon></span>
            <span class="person-content">
              <span class="person-label">{{ t('systembasicmgmt.userInfo.workHandoverSource') }}</span>
              <span class="person-name">{{ sourceName || t('common.noData') }}</span>
              <span v-if="sourceDetail" class="person-detail" :title="sourceDetail">{{ sourceDetail }}</span>
            </span>
          </div>
        </div>
        <span class="transfer-arrow" aria-hidden="true"><el-icon><Right /></el-icon></span>
        <div class="person-column">
          <button type="button" class="person-selector target-selector" :class="{ 'is-selected': target }"
                  :disabled="saving" @click="openPicker">
            <span class="person-icon"><el-icon><UserFilled /></el-icon></span>
            <span class="person-content">
              <span class="person-label">{{ t('systembasicmgmt.userInfo.workHandoverTarget') }}</span>
              <span class="person-name" :class="{ 'is-placeholder': !target }">{{ target ? userName(target) || target.userNo : t('systembasicmgmt.userInfo.workHandoverChooseTarget') }}</span>
              <span v-if="target" class="person-detail" :title="personDetail(target)">{{ personDetail(target) }}</span>
            </span>
            <el-icon class="person-chevron"><ArrowRight /></el-icon>
          </button>
        </div>
      </div>
      <div class="handover-actions">
        <el-button type="primary" :disabled="!canExecute" :loading="saving" @click="execute">
          {{ t('systembasicmgmt.userInfo.workHandoverExecute') }}
        </el-button>
      </div>
    </section>

    <div class="results-heading">
      <div class="results-title">
        <h3>{{ t('systembasicmgmt.userInfo.workHandoverContent') }}</h3>
      </div>
    </div>
    <div class="table-container handover-table-wrap">
      <el-table ref="relationTableRef" :data="items" v-loading="relationsLoading" height="320" class="conventional-table handover-table"
                row-key="key" @selection-change="handleSelectionChange"
                :header-cell-style="{ background: 'var(--el-fill-color-light)' }"
                :empty-text="t('systembasicmgmt.userInfo.workHandoverEmpty')">
        <el-table-column type="selection" width="48" align="center" />
        <el-table-column :label="t('systembasicmgmt.userInfo.workHandoverType')" width="220" align="center">
          <template #default="{ row }">
            <el-tag size="small" :type="row.relationType === 'Agent' ? 'warning' : 'success'" effect="plain">
              {{ row.relationType === 'Agent' ? t('systembasicmgmt.userInfo.workHandoverAgentRelation') : t('systembasicmgmt.userInfo.workHandoverPartTimeRelation') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="t('systembasicmgmt.userInfo.workHandoverContent')" min-width="280" show-overflow-tooltip>
          <template #default="{ row }">{{ relationContent(row) }}</template>
        </el-table-column>
        <el-table-column :label="t('systembasicmgmt.userInfo.workHandoverStartTime')" min-width="140" align="center">
          <template #default="{ row }">{{ formatDate(row.startTime) }}</template>
        </el-table-column>
        <el-table-column :label="t('systembasicmgmt.userInfo.workHandoverEndTime')" min-width="140" align="center">
          <template #default="{ row }">{{ formatDate(row.endTime) }}</template>
        </el-table-column>
      </el-table>
    </div>
  </el-dialog>

  <el-dialog v-model="pickerVisible" :title="t('systembasicmgmt.userInfo.workHandoverTarget')"
             width="min(1100px, 94vw)" class="personnel-select-dialog work-handover-picker" append-to-body :lock-scroll="true" draggable
             :close-on-click-modal="false" @closed="closePicker">
    <el-form :inline="true" :model="pickerSearch" class="personnel-select-filters conventional-filter-form picker-filters" @submit.prevent="searchUsers">
      <el-form-item :label="t('systembasicmgmt.userInfo.userNo')">
        <el-input v-model="pickerSearch.userNo" :placeholder="t('systembasicmgmt.userInfo.userNo')" clearable @keyup.enter="searchUsers" />
      </el-form-item>
      <el-form-item :label="t('systembasicmgmt.userInfo.userName')">
        <el-input v-model="pickerSearch.userName" :placeholder="t('systembasicmgmt.userInfo.userName')" clearable @keyup.enter="searchUsers" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="searchUsers">{{ t('common.search') }}</el-button>
        <el-button @click="resetSearch">{{ t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>
    <el-table :data="users" v-loading="usersLoading" border stripe height="480" class="dialog-select-table" highlight-current-row
              :header-cell-style="{ background: 'var(--el-fill-color-light)' }" row-key="userId" @row-click="selectPending">
      <el-table-column width="48" align="center">
        <template #default="{ row }">
          <el-radio :model-value="String(pendingUser?.userId || '')" :value="String(row.userId)"
                    :aria-label="userLabel(row)" @click.stop="selectPending(row)"><span></span></el-radio>
        </template>
      </el-table-column>
      <el-table-column prop="userNo" :label="t('systembasicmgmt.userInfo.userNo')" min-width="140" />
      <el-table-column :label="t('systembasicmgmt.userInfo.userName')" min-width="180">
        <template #default="{ row }">{{ userName(row) }}</template>
      </el-table-column>
      <el-table-column prop="departmentName" :label="t('systembasicmgmt.userInfo.department')" min-width="150" />
      <el-table-column prop="positionName" :label="t('systembasicmgmt.userInfo.position')" min-width="110" />
    </el-table>
    <template #footer>
      <div class="picker-footer">
        <el-pagination v-model:current-page="userPage.pageIndex" v-model:page-size="userPage.pageSize" :total="userPage.totalCount"
                       :page-sizes="[10, 15, 20, 30, 50]" layout="total, sizes, prev, pager, next"
                       @current-change="fetchUsers" @size-change="searchUsers" />
        <div class="picker-actions">
          <el-button @click="pickerVisible = false">{{ t('common.cancel') }}</el-button>
          <el-button type="primary" :disabled="!pendingUser" @click="confirmPicker">{{ t('common.confirm') }}</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, watch, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessageBox } from 'element-plus'
import { ArrowRight, Right, User, UserFilled } from '@element-plus/icons-vue'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { WORK_HANDOVER_API } from '@/config/api/systembasicmgmt/system-basicdata/user'

const props = defineProps({
  modelValue: { type: Boolean, default: false },
  user: { type: Object, default: null }
})
const emit = defineEmits(['update:modelValue', 'success'])

const { t, locale } = useI18n()

const DEBOUNCE_MS = 300
let userSearchTimer = null

const visible = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value)
})

const userName = user => locale.value === 'zh-CN' ? user?.userNameCn : user?.userNameEn
const userLabel = user => [user?.userNo, userName(user)].filter(Boolean).join(' / ')
const personDetail = user => [user?.userNo, user?.departmentName, user?.positionName].filter(Boolean).join(' · ')
const formatDate = val => {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return val
  const pad = n => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
}
const sourceName = computed(() => props.user ? (userName(props.user) || props.user.userNo) : '')
const sourceDetail = computed(() => props.user ? personDetail(props.user) : '')

const items = ref([])
const relationsLoading = ref(false)
const selectedItems = ref([])
const relationTableRef = ref(null)
const target = ref(null)
const saving = ref(false)
let relationRequest = 0

const canExecute = computed(() => !saving.value && !relationsLoading.value && !!target.value && selectedItems.value.length > 0)
const handleSelectionChange = rows => { selectedItems.value = rows }
const relationContent = item => {
  if (item.relationType === 'Agent') {
    const other = [item.otherUserNo, item.otherUserName].filter(Boolean).join(' ')
    return item.direction === 'Proactive'
      ? t('systembasicmgmt.userInfo.workHandoverAgentProactive', { user: other })
      : t('systembasicmgmt.userInfo.workHandoverAgentPassive', { user: other })
  }
  return [item.departmentName, item.positionName].filter(Boolean).join(' · ')
}

const fetchRelations = async () => {
  if (!props.user?.userId) return
  const request = ++relationRequest
  relationsLoading.value = true
  selectedItems.value = []
  try {
    const formData = new FormData()
    formData.append('userId', String(props.user.userId))
    const res = await post(WORK_HANDOVER_API.RELATIONS, formData)
    if (request !== relationRequest) return
    items.value = res.data || []
  } catch (error) {
    if (request !== relationRequest) return
    items.value = []
    reportError(error, t('systembasicmgmt.userInfo.workHandoverLoadFailed'))
  } finally {
    if (request === relationRequest) relationsLoading.value = false
  }
}

const openDialog = () => {
  target.value = null
  items.value = []
  selectedItems.value = []
  relationTableRef.value?.clearSelection()
  fetchRelations()
}

// 交接人选择
const pickerVisible = ref(false)
const pendingUser = ref(null)
const users = ref([])
const usersLoading = ref(false)
const pickerSearch = reactive({ userNo: '', userName: '' })
const userPage = reactive({ pageIndex: 1, pageSize: 30, totalCount: 0 })
let userRequest = 0

const fetchUsers = async () => {
  if (!props.user?.userId) return
  const request = ++userRequest
  usersLoading.value = true
  try {
    const res = await post(WORK_HANDOVER_API.USERS, {
      sourceUserId: String(props.user.userId),
      ...pickerSearch,
      pageIndex: userPage.pageIndex,
      pageSize: userPage.pageSize
    })
    if (request !== userRequest) return
    users.value = res.data || []
    userPage.totalCount = res.totalCount || 0
  } catch (error) {
    if (request !== userRequest) return
    reportError(error)
  } finally {
    if (request === userRequest) usersLoading.value = false
  }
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
const openPicker = () => {
  if (saving.value) return
  pickerSearch.userNo = ''
  pickerSearch.userName = ''
  userPage.pageIndex = 1
  userPage.totalCount = 0
  users.value = []
  pendingUser.value = target.value
  pickerVisible.value = true
  fetchUsers()
}
const closePicker = () => {
  if (userSearchTimer) clearTimeout(userSearchTimer)
  userRequest++
  usersLoading.value = false
  users.value = []
  pendingUser.value = null
}
const confirmPicker = () => {
  if (!pendingUser.value) return
  target.value = { ...pendingUser.value }
  pickerVisible.value = false
}

const execute = async () => {
  if (!canExecute.value) {
    if (!target.value) ElMessage({ type: 'warning', message: t('systembasicmgmt.userInfo.workHandoverChooseTarget'), plain: true })
    else if (!selectedItems.value.length) ElMessage({ type: 'warning', message: t('systembasicmgmt.userInfo.workHandoverChooseRelations'), plain: true })
    return
  }
  try {
    await ElMessageBox.confirm(
      t('systembasicmgmt.userInfo.workHandoverConfirm', {
        count: selectedItems.value.length,
        source: userLabel(props.user),
        target: userLabel(target.value)
      }),
      t('common.tip'),
      { type: 'warning' }
    )
  } catch {
    return
  }
  saving.value = true
  try {
    const res = await post(WORK_HANDOVER_API.EXECUTE, {
      sourceUserId: String(props.user.userId),
      targetUserId: String(target.value.userId),
      selectedKeys: selectedItems.value.map(item => item.key)
    })
    ElMessage({ type: 'success', message: res.message || t('systembasicmgmt.userInfo.workHandoverSuccess'), plain: true })
    visible.value = false
    emit('success')
  } catch (error) {
    reportError(error)
  } finally {
    saving.value = false
  }
}

const resetDialog = () => {
  relationRequest++
  saving.value = false
  target.value = null
  items.value = []
  selectedItems.value = []
  relationsLoading.value = false
  pickerVisible.value = false
  closePicker()
}

watch(() => props.modelValue, value => {
  if (value) openDialog()
})

onUnmounted(() => {
  if (userSearchTimer) clearTimeout(userSearchTimer)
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
.person-selector:hover:not(:disabled):not(.is-static) { border-color: var(--el-color-primary-light-5); }
.person-selector:focus-visible { outline: 2px solid var(--el-color-primary-light-5); outline-offset: 3px; }
.person-selector:disabled { cursor: not-allowed; opacity: .65; }
.person-selector.is-static { cursor: default; }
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
.handover-actions { display: flex; flex-wrap: wrap; gap: 16px; margin-top: 14px; }
.results-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; margin: 16px 0; }
.results-title { display: flex; align-items: center; gap: 9px; }
.results-title h3 { margin: 0; font-size: 14px; font-weight: 600; }
.handover-table-wrap { min-width: 0; height: 320px; flex: none; overflow: hidden; }
.handover-table :deep(th.el-table__cell) { height: 42px; font-weight: 500; }
.picker-filters { gap: 12px; padding: 0 0 18px; }
.picker-filters :deep(.el-input) { width: 190px; }
.picker-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.picker-actions { display: flex; flex-shrink: 0; }
.picker-footer :deep(.el-pagination) { max-width: 100%; overflow-x: auto; }

@media (max-width: 640px) {
  .handover-panel { padding: 12px; }
  .handover-people { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .transfer-arrow { justify-self: center; transform: rotate(90deg); font-size: 14px; }
  .handover-table-wrap { flex: 1 0 260px; }
  .picker-filters :deep(.el-form-item) { margin-right: 0; }
}
</style>

<style>
.work-handover-picker .el-dialog__footer { padding-top: 0 !important; }
</style>
