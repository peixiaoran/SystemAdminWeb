<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card handover-card" shadow="never">
      <el-radio-group v-model="kind" class="handover-tabs" :disabled="saving" @change="invalidatePreview">
        <el-radio-button value="Pending">{{ t('formbusiness.workflowhandover.pending') }}</el-radio-button>
        <el-radio-button value="Assigned">{{ t('formbusiness.workflowhandover.assigned') }}</el-radio-button>
      </el-radio-group>

      <section class="handover-panel">
        <div class="handover-people">
          <button type="button" class="person-selector" :class="{ 'is-selected': source }"
                  :disabled="saving" @click="openPicker('source')">
            <span class="person-icon"><el-icon><User /></el-icon></span>
            <span class="person-content">
              <span class="person-label">{{ t('formbusiness.workflowhandover.source') }}</span>
              <span class="person-name" :class="{ 'is-placeholder': !source }">{{ source ? userName(source) || source.userNo : t('common.pleaseSelect') }}</span>
              <span v-if="source" class="person-detail" :title="personDetail(source)">{{ personDetail(source) }}</span>
            </span>
            <el-icon class="person-chevron"><ArrowRight /></el-icon>
          </button>
          <span class="transfer-arrow" aria-hidden="true"><el-icon><Right /></el-icon></span>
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
          <div class="handover-actions">
            <el-button type="primary" plain :loading="previewLoading" :disabled="saving || !source || !target" @click="preview">
              <el-icon><Search /></el-icon><span>{{ t('formbusiness.workflowhandover.preview') }}</span>
            </el-button>
            <el-button type="primary" :disabled="!canExecute" :loading="saving" @click="execute">
              {{ t('formbusiness.workflowhandover.execute') }}
            </el-button>
          </div>
        </div>
        <p class="recipient-note">{{ t('formbusiness.workflowhandover.recipientHint') }}</p>
      </section>

      <div class="handover-guidance">
        <el-icon><InfoFilled /></el-icon>
        <span>{{ t(`formbusiness.workflowhandover.${kind === 'Pending' ? 'pendingTip' : 'assignedTip'}`) }}</span>
      </div>

      <div class="results-heading">
        <div class="results-title">
          <h3>{{ t(`formbusiness.workflowhandover.${kind === 'Pending' ? 'affectedTasks' : 'affectedSteps'}`) }}</h3>
          <span v-if="hasPreview" class="results-count">{{ t('formbusiness.workflowhandover.items', { count: page.totalCount }) }}</span>
        </div>
        <span class="results-status" :class="{ 'is-ready': hasPreview }">
          {{ previewLoading ? t('common.loading') : t(`formbusiness.workflowhandover.${hasPreview ? 'previewed' : 'notPreviewed'}`) }}
        </span>
      </div>
      <div class="table-container handover-table-wrap">
        <el-table :data="hasPreview ? rows : []" v-loading="previewLoading" height="100%" class="conventional-table handover-table"
                  :header-cell-style="{ background: 'var(--el-fill-color-light)' }">
          <el-table-column v-if="kind === 'Pending'" prop="formNo" :label="t('formbusiness.workflowhandover.formNo')" min-width="180" show-overflow-tooltip />
          <el-table-column prop="formTypeName" :label="t('formbusiness.workflowhandover.formType')" min-width="160" show-overflow-tooltip />
          <el-table-column prop="stepName" :label="t('formbusiness.workflowhandover.step')" min-width="180" show-overflow-tooltip />
          <el-table-column :label="t('formbusiness.workflowhandover.mode')" width="140">
            <template #default="{ row }"><el-tag size="small" type="info" effect="plain">{{ modeLabel(row.reviewMode) }}</el-tag></template>
          </el-table-column>
          <template #empty>
            <el-empty :image-size="72" :description="hasPreview ? t('common.noData') : t('formbusiness.workflowhandover.emptyBeforePreview')" />
          </template>
        </el-table>
      </div>
      <div class="pagination-wrapper results-footer">
        <span class="scope-note">{{ t('formbusiness.workflowhandover.scopeHint') }}</span>
        <el-pagination v-model:current-page="page.pageIndex" v-model:page-size="page.pageSize" :total="page.totalCount"
                       :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next"
                       :disabled="saving || previewLoading || !hasPreview" @current-change="fetchPreview" @size-change="preview" />
      </div>
    </el-card>

    <el-dialog v-model="pickerVisible" :title="t(`formbusiness.workflowhandover.${pickerRole}`)" width="min(1040px, 94vw)" class="handover-picker" :close-on-click-modal="false" @closed="closePicker">
      <el-form :inline="true" :model="search" class="conventional-filter-form picker-filters" @submit.prevent="searchUsers">
        <el-form-item :label="t('formbusiness.workflowhandover.userNo')"><el-input v-model="search.userNo" :placeholder="t('formbusiness.workflowhandover.userNo')" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item :label="t('formbusiness.workflowhandover.userName')"><el-input v-model="search.userName" :placeholder="t('formbusiness.workflowhandover.userName')" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchUsers">{{ t('common.search') }}</el-button>
          <el-button @click="resetSearch">{{ t('common.reset') }}</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="users" v-loading="usersLoading" border stripe height="360" highlight-current-row :header-cell-style="{ background: 'var(--el-fill-color-light)' }" row-key="userId" @row-click="selectPending">
        <el-table-column width="48" align="center">
          <template #default="{ row }"><el-radio :model-value="String(pendingUser?.userId || '')" :value="String(row.userId)" :aria-label="userLabel(row)" @click.stop="selectPending(row)"><span></span></el-radio></template>
        </el-table-column>
        <el-table-column prop="userNo" :label="t('formbusiness.workflowhandover.userNo')" min-width="140" />
        <el-table-column :label="t('formbusiness.workflowhandover.userName')" min-width="200">
          <template #default="{ row }">
            {{ userName(row) }}
            <el-tag v-if="row.isEmployed === 0" size="small" type="info">{{ t('formbusiness.workflowhandover.resigned') }}</el-tag>
            <el-tag v-if="row.isFreeze === 1" size="small" type="warning">{{ t('formbusiness.workflowhandover.frozen') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="departmentName" :label="t('formbusiness.workflowhandover.department')" min-width="150" />
        <el-table-column prop="positionName" :label="t('formbusiness.workflowhandover.position')" min-width="110" />
      </el-table>
      <template #footer>
        <div class="picker-footer">
          <el-pagination v-model:current-page="userPage.pageIndex" v-model:page-size="userPage.pageSize" :total="userPage.totalCount"
                         :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" @current-change="fetchUsers" @size-change="searchUsers" />
          <div class="picker-actions"><el-button @click="pickerVisible = false">{{ t('common.cancel') }}</el-button><el-button type="primary" :disabled="!pendingUser" @click="confirmPicker">{{ t('common.confirm') }}</el-button></div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessageBox } from 'element-plus'
import { ArrowRight, InfoFilled, Right, Search, User, UserFilled } from '@element-plus/icons-vue'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { WORKFLOW_HANDOVER_API } from '@/config/api/formbusiness/form-workflow/workflowhandover'

const { t, locale } = useI18n()
const kind = ref('Pending')
const source = ref(null)
const target = ref(null)
const saving = ref(false)
const rows = ref([])
const previewLoading = ref(false)
const previewKey = ref('')
const page = reactive({ pageIndex: 1, pageSize: 10, totalCount: 0 })
const signature = () => JSON.stringify([kind.value, source.value?.userId, target.value?.userId])
const hasPreview = computed(() => previewKey.value === signature())
const canExecute = computed(() => !saving.value && !previewLoading.value && page.totalCount > 0 && previewKey.value === signature())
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
  rows.value = []
  page.totalCount = 0
  page.pageIndex = 1
}
const validateUsers = () => {
  if (!source.value || !target.value || source.value.userId === target.value.userId) {
    warning(t('formbusiness.workflowhandover.chooseUsers'))
    return false
  }
  return true
}
const fetchPreview = async () => {
  if (!validateUsers() || saving.value) return
  const request = ++previewRequest
  const key = signature()
  previewKey.value = ''
  previewLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.PREVIEW, { sourceUserId: source.value.userId, kind: kind.value, pageIndex: page.pageIndex, pageSize: page.pageSize })

    if (request !== previewRequest || key !== signature()) return

    rows.value = res.data || []
    page.totalCount = res.totalCount || 0
    previewKey.value = key
  } catch (error) {
    reportError(error)
  } finally {
    if (request === previewRequest) previewLoading.value = false
  }
}
const preview = () => { page.pageIndex = 1; return fetchPreview() }
const execute = async () => {
  if (!canExecute.value || !validateUsers()) return
  const key = signature()
  const command = { sourceUserId: source.value.userId, targetUserId: target.value.userId, kind: kind.value, expectedCount: page.totalCount }
  try {
    await ElMessageBox.confirm(t('formbusiness.workflowhandover.confirm', { count: command.expectedCount, source: userLabel(source.value), target: userLabel(target.value) }), t('common.tip'), { type: 'warning' })
  } catch { return }
  if (key !== signature() || !canExecute.value) return
  saving.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.EXECUTE, command)

    ElMessage({ type: 'success', message: t('formbusiness.workflowhandover.success', { count: res.data }), plain: true })
    invalidatePreview()
  } catch (error) {
    if (error.code === 409) invalidatePreview()
    reportError(error)
  } finally { saving.value = false }
}

const pickerVisible = ref(false)
const pickerRole = ref('source')
const pendingUser = ref(null)
const users = ref([])
const usersLoading = ref(false)
const search = reactive({ userNo: '', userName: '' })
const userPage = reactive({ pageIndex: 1, pageSize: 10, totalCount: 0 })
let userRequest = 0
const closePicker = () => { userRequest++; usersLoading.value = false; users.value = []; pendingUser.value = null }
const fetchUsers = async () => {
  const request = ++userRequest
  usersLoading.value = true
  try {
    const res = await post(WORKFLOW_HANDOVER_API.USERS, {
      ...search, pageIndex: userPage.pageIndex, pageSize: userPage.pageSize,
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
  search.userNo = ''; search.userName = ''; userPage.pageIndex = 1; userPage.totalCount = 0; users.value = []
  pickerVisible.value = true
  return fetchUsers()
}
const searchUsers = () => { userPage.pageIndex = 1; return fetchUsers() }
const resetSearch = () => { search.userNo = ''; search.userName = ''; return searchUsers() }
const selectPending = user => { pendingUser.value = { ...user, userId: String(user.userId) } }
const confirmPicker = () => {
  if (!pendingUser.value) return
  const other = pickerRole.value === 'source' ? target.value : source.value
  if (other?.userId === pendingUser.value.userId) { warning(t('formbusiness.workflowhandover.chooseUsers')); return }
  if (pickerRole.value === 'source') source.value = { ...pendingUser.value }
  else target.value = { ...pendingUser.value }
  invalidatePreview()
  pickerVisible.value = false
}
onUnmounted(() => { previewRequest++; userRequest++ })
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.handover-card :deep(.el-card__body) {
  min-height: 0;
}
.handover-tabs, .handover-panel, .handover-guidance, .results-heading, .results-footer { flex-shrink: 0; }
.handover-tabs { align-self: flex-start; margin: 16px 16px 18px; }
.handover-panel {
  margin: 0 16px;
  padding: 18px;
  border: 1px solid var(--el-border-color-lighter);
  border-radius: 8px;
  background: var(--el-fill-color-extra-light);
}
.handover-people {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr) auto;
  align-items: center;
  gap: 16px;
}
.person-selector {
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  min-height: 88px;
  padding: 14px 16px;
  border: 1px solid var(--el-border-color);
  border-radius: 6px;
  background: var(--el-bg-color);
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
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-secondary);
  font-size: 19px;
}
.target-selector .person-icon { background: var(--el-color-primary-light-9); color: var(--el-color-primary); }
.person-content { display: flex; flex: 1; flex-direction: column; min-width: 0; gap: 5px; }
.person-label { color: var(--el-text-color-secondary); font-size: 12px; }
.person-name { font-size: 15px; font-weight: 600; }
.person-name.is-placeholder { color: var(--el-text-color-placeholder); font-weight: 400; }
.person-name, .person-detail { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.person-detail { color: var(--el-text-color-secondary); font-size: 12px; }
.person-chevron { flex-shrink: 0; color: var(--el-text-color-placeholder); font-size: 13px; }
.transfer-arrow { display: flex; justify-content: center; color: var(--el-text-color-placeholder); font-size: 22px; }
.handover-actions { display: flex; flex-wrap: wrap; gap: 10px; padding-left: 8px; }
.handover-actions :deep(.el-button + .el-button) { margin-left: 0; }
.recipient-note { margin: 12px 0 0; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.6; }
.handover-guidance { display: flex; align-items: flex-start; gap: 8px; margin: 14px 16px 16px; color: var(--el-text-color-secondary); font-size: 12px; line-height: 1.8; }
.handover-guidance > .el-icon { flex-shrink: 0; margin-top: 4px; color: var(--el-text-color-placeholder); }
.results-heading { display: flex; align-items: center; justify-content: space-between; gap: 12px; width: 99%; margin: 0 auto 12px; }
.results-title { display: flex; align-items: center; gap: 9px; }
.results-title h3 { margin: 0; font-size: 14px; font-weight: 600; }
.results-count { padding: 2px 8px; border-radius: 4px; background: var(--el-color-primary-light-9); color: var(--el-color-primary); font-size: 12px; }
.results-status { color: var(--el-text-color-placeholder); font-size: 12px; }
.results-status.is-ready { color: var(--el-color-success); }
.handover-table-wrap { min-width: 0; }
.handover-table :deep(th.el-table__cell) { height: 42px; font-weight: 500; }
.handover-table :deep(.el-table__empty-block) { min-height: 200px; }
.results-footer { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; width: 100%; }
.results-footer :deep(.el-pagination) { margin-left: auto; flex-shrink: 0; justify-content: flex-end; }
.scope-note { margin-right: auto; color: var(--el-text-color-secondary); font-size: 12px; }
.picker-filters { gap: 12px; padding: 0 0 18px; }
.picker-filters :deep(.el-input) { width: 190px; }
.picker-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
.picker-actions { display: flex; flex-shrink: 0; }
.picker-footer :deep(.el-pagination) { max-width: 100%; overflow-x: auto; }

@media (max-width: 1200px) {
  .handover-people { grid-template-columns: minmax(0, 1fr) 28px minmax(0, 1fr); }
  .handover-actions { grid-column: 1 / -1; justify-content: flex-end; padding-left: 0; }
}
@media (max-width: 640px) {
  .handover-card :deep(.el-card__body) { overflow: auto; }
  .handover-panel { padding: 12px; }
  .handover-people { grid-template-columns: minmax(0, 1fr); gap: 10px; }
  .transfer-arrow { transform: rotate(90deg); font-size: 18px; }
  .handover-actions { justify-content: flex-start; }
  .handover-guidance { margin-bottom: 16px; }
  .handover-table-wrap { flex: 1 0 260px; }
  .results-footer { align-items: flex-start; }
  .results-footer :deep(.el-pagination) { max-width: 100%; overflow-x: auto; }
  .picker-filters :deep(.el-form-item) { margin-right: 0; }
}
</style>
