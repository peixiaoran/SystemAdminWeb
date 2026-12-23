<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-tabs v-model="kind" @tab-change="invalidatePreview">
        <el-tab-pane :label="t('formbusiness.workflowhandover.pending')" name="Pending" :disabled="saving" />
        <el-tab-pane :label="t('formbusiness.workflowhandover.assigned')" name="Assigned" :disabled="saving" />
      </el-tabs>
      <el-alert :title="t(`formbusiness.workflowhandover.${kind === 'Pending' ? 'pendingTip' : 'assignedTip'}`)"
                type="info" :closable="false" show-icon class="handover-tip" />
      <el-form label-width="110px" class="handover-form" @submit.prevent="preview">
        <el-form-item :label="t('formbusiness.workflowhandover.source')" required>
          <el-button :disabled="saving" @click="openPicker('source')">{{ t('common.pleaseSelect') }}</el-button>
          <el-tag v-if="source" class="user-tag">{{ userLabel(source) }}</el-tag>
        </el-form-item>
        <el-form-item :label="t('formbusiness.workflowhandover.target')" required>
          <el-button :disabled="saving" @click="openPicker('target')">{{ t('common.pleaseSelect') }}</el-button>
          <el-tag v-if="target" class="user-tag">{{ userLabel(target) }}</el-tag>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="previewLoading" :disabled="saving" @click="preview">{{ t('formbusiness.workflowhandover.preview') }}</el-button>
          <el-button type="warning" :disabled="!canExecute" :loading="saving" @click="execute">{{ t('formbusiness.workflowhandover.execute') }}</el-button>
        </el-form-item>
      </el-form>
      <p class="scope-note">{{ t('formbusiness.workflowhandover.scope', { count: page.totalCount }) }}</p>
      <el-table :data="rows" v-loading="previewLoading" border stripe :empty-text="t('common.noData')" class="conventional-table">
        <el-table-column v-if="kind === 'Pending'" prop="formNo" :label="t('formbusiness.workflowhandover.formNo')" min-width="180" />
        <el-table-column prop="formTypeName" :label="t('formbusiness.workflowhandover.formType')" min-width="160" />
        <el-table-column prop="stepName" :label="t('formbusiness.workflowhandover.step')" min-width="180" />
        <el-table-column :label="t('formbusiness.workflowhandover.mode')" min-width="110">
          <template #default="{ row }">{{ modeLabel(row.reviewMode) }}</template>
        </el-table-column>
      </el-table>
      <el-pagination v-model:current-page="page.pageIndex" v-model:page-size="page.pageSize" :total="page.totalCount"
                     :page-sizes="[10, 20, 50]" layout="total, sizes, prev, pager, next" class="handover-pagination"
                     :disabled="saving" @current-change="fetchPreview" @size-change="preview" />
    </el-card>

    <el-dialog v-model="pickerVisible" :title="t(`formbusiness.workflowhandover.${pickerRole}`)" width="70%" :close-on-click-modal="false" @closed="closePicker">
      <el-form :inline="true" :model="search" class="conventional-filter-form" @submit.prevent="searchUsers">
        <el-form-item :label="t('formbusiness.workflowhandover.userNo')"><el-input v-model="search.userNo" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item :label="t('formbusiness.workflowhandover.userName')"><el-input v-model="search.userName" clearable @keyup.enter="searchUsers" /></el-form-item>
        <el-form-item>
          <el-button type="primary" @click="searchUsers">{{ t('common.search') }}</el-button>
          <el-button @click="resetSearch">{{ t('common.reset') }}</el-button>
        </el-form-item>
      </el-form>
      <el-table :data="users" v-loading="usersLoading" border stripe height="360" row-key="userId" @row-click="selectPending">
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
          <div><el-button @click="pickerVisible = false">{{ t('common.cancel') }}</el-button><el-button type="primary" :disabled="!pendingUser" @click="confirmPicker">{{ t('common.confirm') }}</el-button></div>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onUnmounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessageBox } from 'element-plus'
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
const canExecute = computed(() => !saving.value && !previewLoading.value && page.totalCount > 0 && previewKey.value === signature())
let previewRequest = 0
const userName = user => locale.value === 'zh-CN' ? user.userNameCn : user.userNameEn
const userLabel = user => [user.userNo, userName(user)].filter(Boolean).join(' / ')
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
.handover-tip { margin-bottom: 24px; }
.handover-form { max-width: 850px; }
.user-tag { margin-left: 12px; }
.scope-note { color: var(--el-text-color-secondary); font-size: 13px; }
.handover-pagination { margin-top: 20px; }
.picker-footer { display: flex; align-items: center; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
</style>
