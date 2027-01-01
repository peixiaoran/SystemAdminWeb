<template>
  <el-drawer
    :model-value="visible"
    :title="t(`${i18nPrefix}.workflowDrawerTitle`)"
    direction="rtl"
    size="480px"
    destroy-on-close
    class="shared-workflow-drawer"
    @update:model-value="$emit('update:visible', $event)"
  >
    <div v-loading="loading" class="workflow-drawer-loading-host">
      <div class="workflow-drawer-body">
        <div
          v-if="!loading && overview.rejectCount > 0"
          class="workflow-reject-count"
        >
          {{ t(`${i18nPrefix}.workflowRejectCount`, { count: overview.rejectCount }) }}
        </div>
        <template v-if="!loading && overview.stepReviewList?.length">
          <TransitionGroup name="workflow-step-transition">
          <template v-for="item in displayedSteps" :key="item.key">
          <div v-if="item.group" :key="item.key" class="workflow-step-block workflow-collapsed-group">
            <button type="button" class="workflow-collapse-button" @click="toggleGroup(item.key)">
              <el-icon><ArrowDown v-if="item.expanded" /><ArrowRight v-else /></el-icon>
              {{ t(item.expanded ? 'common.workflowCollapseSkipped' : 'common.workflowExpandSkipped', { count: item.count }) }}
            </button>
          </div>
          <div v-else
            :key="item.key"
            class="workflow-step-block"
            :class="{ 'workflow-step-block--skipped': isWorkflowStepSkipped(item.step) }"
          >
            <template v-for="step in [item.step]" :key="item.key">
            <div class="workflow-step-head">
              <span
                class="workflow-step-icon"
                :class="{
                  'is-done-step': workflowStepHeadState(step) === 'done',
                  'is-current-step': workflowStepHeadState(step) === 'current',
                  'is-pending-step': workflowStepHeadState(step) === 'pending',
                  'is-skipped-step': workflowStepHeadState(step) === 'skipped'
                }"
              >
                <el-icon v-if="workflowStepHeadState(step) === 'skipped'"><RemoveFilled /></el-icon>
                <el-icon v-else-if="workflowStepHeadState(step) === 'done'"><CircleCheck /></el-icon>
                <el-icon v-else-if="workflowStepHeadState(step) === 'current'"><Loading /></el-icon>
                <el-icon v-else><Clock /></el-icon>
              </span>
              <span class="workflow-step-name">{{ step.stepName }}</span>
              <span v-if="isWorkflowStepSkipped(step)" class="workflow-step-tag workflow-step-tag--skipped">
                {{ t(`${i18nPrefix}.workflowStatusSkipped`) }}
              </span>
            </div>
            <ul
              v-if="step.stepReviewUser?.length && !isWorkflowStepSkipped(step)"
              class="workflow-user-list"
            >
              <li
                v-for="(u, uIdx) in step.stepReviewUser"
                :key="String(u.reviewUserId ?? u.ReviewUserId ?? u.userId ?? u.UserId ?? 'u') + '-' + uIdx"
                class="workflow-user-row"
                :class="{ 'workflow-user-row--has-agent': showAgentInfo && workflowUserHasAgent(u) }"
              >
                <span
                  class="workflow-user-status-icon"
                  :class="workflowUserStatusClass(u)"
                >
                  <el-icon v-if="workflowUserStatusIcon(u) === 'approve'"><CircleCheck /></el-icon>
                  <el-icon v-else-if="workflowUserStatusIcon(u) === 'underReview'"><Loading /></el-icon>
                  <el-icon v-else><Clock /></el-icon>
                </span>
                <div class="workflow-user-text">
                  <div class="workflow-user-name">
                    {{ workflowReviewUserName(u) }}<span v-if="showAgentInfo && workflowUserShowAppointmentTypeName(u)" class="workflow-user-appointment">（{{ workflowUserAppointmentTypeName(u) }}）</span>
                  </div>
                  <div v-if="showAgentInfo && workflowUserHasAgent(u) && (u.agentUserName || workflowUserShowAppointmentTypeName(u))" class="workflow-user-meta">
                    {{ t(`${i18nPrefix}.workflowAgent`) }}：{{ u.agentUserName }}
                  </div>
                </div>
                <span
                  class="workflow-user-label"
                  :class="'workflow-user-label--' + workflowUserStatusIcon(u)"
                >{{ workflowUserStatusLabel(u) }}</span>
              </li>
            </ul>
            </template>
          </div>
          </template>
          </TransitionGroup>
        </template>
        <el-empty v-else-if="!loading" :description="t(`${i18nPrefix}.workflowEmpty`)" />
      </div>
    </div>
  </el-drawer>
</template>

<script setup>
import { computed, ref, watch } from 'vue'
import { useI18n } from 'vue-i18n'
import { Clock, CircleCheck, RemoveFilled, Loading, ArrowDown, ArrowRight } from '@element-plus/icons-vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
  overview: { type: Object, default: () => ({ rejectCount: 0, stepReviewList: [] }) },
  i18nPrefix: { type: String, required: true },
  showAgentInfo: { type: Boolean, default: true }
})

defineEmits(['update:visible'])

const { t } = useI18n()
const expandedGroups = ref(new Set())
watch(() => props.visible, visible => { if (!visible) expandedGroups.value = new Set() })

const displayedSteps = computed(() => {
  const steps = props.overview.stepReviewList || []
  const result = []
  for (let i = 0; i < steps.length;) {
    let end = i
    while (end < steps.length && isWorkflowStepSkipped(steps[end])) end++
    if (end - i >= 5) {
      const key = `group-${i}`
      const expanded = expandedGroups.value.has(key)
      result.push({ group: true, key, count: end - i, expanded })
      if (expanded) for (let j = i; j < end; j++) result.push({ key: `step-${j}`, step: steps[j] })
      i = end
    } else {
      result.push({ key: `step-${i}`, step: steps[i] })
      i++
    }
  }
  return result
})

function toggleGroup (key) {
  const next = new Set(expandedGroups.value)
  if (next.has(key)) next.delete(key)
  else next.add(key)
  expandedGroups.value = next
}

/** skip=1 时整步置灰 */
function isWorkflowStepSkipped (step) {
  return Number(step?.skip) === 1
}

function normalizeReviewResult (result) {
  const v = String(result ?? '').trim().toLowerCase()
  if (v === 'approve' || v === 'approved') return 'approve'
  if (v === 'underreview' || v === 'under_review' || v === 'reviewing') return 'underReview'
  return 'unsigned'
}

function workflowStepHeadState (step) {
  if (isWorkflowStepSkipped(step)) return 'skipped'
  const users = Array.isArray(step?.stepReviewUser) ? step.stepReviewUser : []
  if (users.length === 0) return 'pending'
  const states = users.map((u) => normalizeReviewResult(u?.result))
  if (states.every((s) => s === 'approve')) return 'done'
  if (states.some((s) => s === 'underReview')) return 'current'
  return 'pending'
}

function workflowUserStatusIcon (user) {
  return normalizeReviewResult(user?.result)
}

function workflowUserStatusClass (user) {
  const key = workflowUserStatusIcon(user)
  if (key === 'approve') return 'is-user-done'
  if (key === 'underReview') return 'is-user-doing'
  return 'is-user-none'
}

function workflowUserStatusLabel (user) {
  const key = workflowUserStatusIcon(user)
  if (key === 'approve') return t(`${props.i18nPrefix}.workflowStatusApprove`)
  if (key === 'underReview') return t(`${props.i18nPrefix}.workflowStatusUnderReview`)
  return t(`${props.i18nPrefix}.workflowStatusUnsigned`)
}

function workflowReviewUserName (u) {
  const name = u?.reviewUserName ?? u?.ReviewUserName ?? u?.userName ?? u?.UserName
  if (name == null || name === '') return ''
  return String(name)
}

function workflowUserHasAgent (u) {
  const id = u?.agentUserId
  if (id === undefined || id === null || id === '') return false
  return String(id) !== '0'
}

function workflowUserAppointmentTypeName (u) {
  if (workflowUserHasAgent(u)) {
    return u?.baseAppointmentTypeName ?? u?.BaseAppointmentTypeName ?? u?.appointmentTypeName ?? u?.AppointmentTypeName ?? ''
  }
  return u?.appointmentTypeName ?? u?.AppointmentTypeName ?? u?.baseAppointmentTypeName ?? u?.BaseAppointmentTypeName ?? ''
}

function workflowUserShowAppointmentTypeName (u) {
  if (!workflowUserAppointmentTypeName(u)) return false
  const hasAgent = workflowUserHasAgent(u)
  const code = String(
    (hasAgent
      ? (u?.baseAppointmentType ?? u?.BaseAppointmentType ?? u?.appointmentType ?? u?.AppointmentType ?? u?.appointmentTypeCode ?? u?.AppointmentTypeCode)
      : (u?.appointmentType ?? u?.AppointmentType ?? u?.appointmentTypeCode ?? u?.AppointmentTypeCode ?? u?.baseAppointmentType ?? u?.BaseAppointmentType)) ?? ''
  ).trim()
  if (code.toLowerCase() === 'actual') return false
  return true
}
</script>

<style scoped>
.shared-workflow-drawer :deep(.el-drawer__header) {
  padding: 10px 20px !important;
  margin: 0 !important;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.shared-workflow-drawer :deep(.el-drawer__title) {
  font-size: 15px;
  font-weight: 500;
  line-height: 1.4;
  margin: 0;
}

.shared-workflow-drawer :deep(.el-drawer__body) {
  padding: 10px 20px 20px !important;
}

.workflow-drawer-loading-host {
  height: 100%;
}

.workflow-drawer-body {
  height: 100%;
  overflow-y: auto;
  padding-right: 20px;
}

.workflow-reject-count {
  margin-bottom: 28px;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.5;
  color: var(--el-color-danger);
}

.workflow-step-block {
  padding-bottom: 20px;
  border-left: 2px solid var(--el-border-color-lighter);
  margin-left: 11px;
  padding-left: 20px;
}

.workflow-step-block:last-child {
  border-left-color: transparent;
}

.workflow-collapse-button {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  padding: 5px 10px;
  border: 1px solid var(--el-border-color);
  border-radius: 4px;
  background: var(--el-fill-color-light);
  color: var(--el-text-color-primary);
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.workflow-step-transition-enter-active,
.workflow-step-transition-leave-active,
.workflow-step-transition-move {
  transition: opacity 0.2s ease, transform 0.2s ease;
}

.workflow-step-transition-enter-from,
.workflow-step-transition-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.workflow-step-transition-leave-active {
  position: absolute;
  visibility: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .workflow-step-transition-enter-active,
  .workflow-step-transition-leave-active,
  .workflow-step-transition-move {
    transition: none;
  }
}

.workflow-step-head {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  margin-left: -31px;
}

.workflow-step-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  font-size: 14px;
  flex-shrink: 0;
}

.workflow-step-icon.is-done-step {
  color: var(--el-color-success);
  background: var(--el-color-success-light-9);
}

.workflow-step-icon.is-current-step {
  color: var(--el-color-primary);
  background: var(--el-color-primary-light-9);
}

.workflow-step-icon.is-current-step .el-icon {
  animation: workflow-step-rotate 1.4s linear infinite;
}

.workflow-step-icon.is-pending-step {
  color: var(--el-color-info);
  background: var(--el-color-info-light-9, var(--el-fill-color-light));
}

.workflow-step-icon.is-skipped-step {
  color: var(--el-text-color-disabled);
  background: var(--el-fill-color-darker);
}

.workflow-step-block--skipped {
  border-left-color: var(--el-border-color-extra-light, var(--el-border-color-lighter));
  opacity: 0.65;
}

.workflow-step-block--skipped .workflow-step-name {
  color: var(--el-text-color-disabled);
  font-weight: 500;
}

.workflow-step-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--el-text-color-primary);
}

.workflow-step-tag {
  margin-left: 8px;
  padding: 1px 6px;
  font-size: 11px;
  line-height: 1.4;
  border-radius: 4px;
}

.workflow-step-tag--skipped {
  color: var(--el-text-color-secondary);
  background: var(--el-fill-color-darker);
}

.workflow-user-list {
  list-style: none;
  margin: 0;
  padding: 0;
}

.workflow-user-row {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 8px 0 8px 4px;
  border-bottom: 1px solid var(--el-border-color-lighter);
}

.workflow-user-row:last-child {
  border-bottom: none;
}

.workflow-user-status-icon {
  display: inline-flex;
  margin-top: 2px;
  flex-shrink: 0;
}

.workflow-user-status-icon.is-user-done {
  color: var(--el-color-success);
}

.workflow-user-status-icon.is-user-doing {
  color: var(--el-color-primary);
}

.workflow-user-status-icon.is-user-doing .el-icon {
  animation: workflow-step-rotate 1.4s linear infinite;
}

.workflow-user-status-icon.is-user-none {
  color: var(--el-color-info);
}

@keyframes workflow-step-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.workflow-user-text {
  flex: 1;
  min-width: 0;
}

.workflow-user-name {
  font-size: 13px;
  color: var(--el-text-color-primary);
}

.workflow-user-appointment {
  font-size: 12px;
  color: var(--el-text-color-secondary);
}

.workflow-user-meta {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  margin-top: 2px;
}

.workflow-user-row--has-agent .workflow-user-meta {
  margin-left: 12px;
  margin-top: 8px;
}

.workflow-user-label {
  flex-shrink: 0;
  font-size: 12px;
  white-space: nowrap;
  margin-top: 2px;
  margin-left: 4px;
  margin-right: 4px;
}

.workflow-user-label--approve {
  color: var(--el-color-success);
}

.workflow-user-label--underReview {
  color: var(--el-color-primary);
}

.workflow-user-label--unsigned {
  color: var(--el-color-info);
}
</style>
