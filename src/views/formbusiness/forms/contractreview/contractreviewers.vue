<template>
  <el-table :data="rows" border size="small" :span-method="mergeGroup" row-key="sortOrder">
    <el-table-column :label="label('group')" min-width="160">
      <template #default="{ row }">
        <div class="group-cell">
          <span>{{ label(row.group.key) }}</span>
          <el-button v-if="editable && row.nextOrder && row.userId" type="primary" link size="small"
            @click="openPicker(row.nextOrder)">{{ label('addPerson') }}</el-button>
        </div>
      </template>
    </el-table-column>
    <el-table-column prop="sortOrder" :label="label('addReviewSortOrder')" align="center" width="68" />
    <el-table-column v-for="col in columns" :key="col.prop" :label="label(col.label)" :min-width="col.width" show-overflow-tooltip>
      <template #default="{ row }">
        <span v-html="highlightKeywordHtml(row[col.prop] || '', keyword)"></span>
      </template>
    </el-table-column>
    <el-table-column v-if="editable" :label="t('common.operation')" width="142" align="center">
      <template #default="{ row }">
        <el-button type="primary" link size="small" @click="openPicker(row.sortOrder)">
          {{ label(row.userId ? 'addReviewChange' : 'addReviewSelect') }}
        </el-button>
        <el-button v-if="row.userId" type="danger" link size="small" @click="remove(row.sortOrder)">{{ label('addReviewClear') }}</el-button>
      </template>
    </el-table-column>
  </el-table>

  <el-dialog
    v-model="addReviewDialogVisible"
    :title="label('addReviewDialogTitle')"
    width="min(1100px, calc(100% - 32px))"
    :close-on-click-modal="false"
    :append-to-body="true"
    destroy-on-close
    @closed="onAddReviewDialogClosed"
    class="personnel-select-dialog"
  >
    <el-form :inline="true" class="personnel-select-filters add-review-filter-form">
      <el-form-item :label="label('applicantUserNo')">
        <el-input
          v-model="addReviewFilters.userNo"
          class="add-review-filter-input-userno"
          clearable
          :placeholder="label('applicantUserNo')"
          @input="handleAddReviewFilterInput"
          @keyup.enter="handleAddReviewSearch"
          @clear="handleAddReviewFilterInput"
        />
      </el-form-item>
      <el-form-item :label="label('applicantUserName')">
        <el-input
          v-model="addReviewFilters.userName"
          class="add-review-filter-input-compact"
          clearable
          :placeholder="label('applicantUserName')"
          @input="handleAddReviewFilterInput"
          @keyup.enter="handleAddReviewSearch"
          @clear="handleAddReviewFilterInput"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" plain :loading="addReviewListLoading" @click="handleAddReviewSearch">{{ t('common.search') }}</el-button>
        <el-button :disabled="addReviewListLoading" @click="handleAddReviewReset">{{ t('common.reset') }}</el-button>
      </el-form-item>
    </el-form>
    <div
      class="add-review-table-wrap"
      v-loading="addReviewListLoading"
      :element-loading-text="t('common.loading')"
    >
      <el-table
        :data="addReviewUserList"
        border
        stripe
        max-height="370"
        class="add-review-select-table dialog-select-table"
        :row-class-name="({ row }) => (getAddReviewDisabledReason(row) ? 'add-review-row-disabled' : '')"
        :header-cell-style="{ background: '#f5f7fa' }"
        :row-key="(row) => row.userId"
        :empty-text="t('common.noData')"
        @row-click="handleAddReviewRowClick"
      >
        <el-table-column width="48" align="center">
          <template #default="scope">
            <el-radio
              :model-value="selectedAddReviewUserId"
              :value="String(scope.row.userId)"
              :disabled="!!getAddReviewDisabledReason(scope.row)"
              @click.stop="handleAddReviewRowClick(scope.row)"
            >
              <span></span>
            </el-radio>
          </template>
        </el-table-column>
        <el-table-column prop="userNo" :label="label('applicantUserNo')" min-width="110" align="center" />
        <el-table-column prop="userName" :label="label('applicantUserName')" min-width="120" align="left" show-overflow-tooltip>
          <template #default="{ row }">
            <span>{{ row.userName }}</span>
            <el-tag v-if="getAddReviewDisabledReason(row) === 'applicant'" size="small" type="warning" class="add-review-user-tag">{{ label('addReviewTagApplicant') }}</el-tag>
            <el-tag v-else-if="getAddReviewDisabledReason(row) === 'duplicate'" size="small" type="info" class="add-review-user-tag">{{ label('addReviewTagAdded') }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column :label="label('addReviewDepartment')" min-width="160" align="left" show-overflow-tooltip>
          <template #default="{ row }">{{ row.deptName || row.departmentName || '' }}</template>
        </el-table-column>
      </el-table>
    </div>
    <template #footer>
      <div class="dialog-footer-row">
        <div class="dialog-footer-pagination">
          <el-pagination
            v-model:current-page="addReviewPagination.pageIndex"
            v-model:page-size="addReviewPagination.pageSize"
            :total="addReviewPagination.totalCount"
            layout="total, prev, pager, next"
            @size-change="handleAddReviewSearch"
            @current-change="fetchUsers"
          />
        </div>
        <div class="dialog-footer-actions">
          <el-button @click="addReviewDialogVisible = false">{{ t('common.cancel') }}</el-button>
          <el-button type="primary" :disabled="!selectedAddReviewUser" @click="confirmAddReviewUser">{{ t('common.confirm') }}</el-button>
        </div>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { computed, onBeforeUnmount, reactive, ref } from 'vue'
import i18n from '@/i18n'
import { post } from '@/utils/request'
import { ElNotification, reportError } from '@/utils/message'
import { highlightKeywordHtml } from '@/utils/keywordHighlight'
import { GET_ADD_REVIEW_USER_PAGE_API } from '@/config/api/formbusiness/forms/contractreview'

const props = defineProps({
  formId: { type: String, required: true },
  groups: { type: Array, required: true },
  applicantNo: { type: String, required: true },
  editable: Boolean,
  keyword: String
})
const reviewers = defineModel({ type: Array, required: true })
const { t } = i18n.global
const label = key => t('formbusiness.contractreview.' + key)
const columns = [
  { prop: 'deptName', label: 'addReviewDepartment', width: 155 },
  { prop: 'userNo', label: 'addReviewUserNo', width: 100 },
  { prop: 'userName', label: 'addReviewUserName', width: 120 }
]

// 仅展开已选人员，空组保留首行。删除后不改变其他人的步骤顺序。
const rows = computed(() => props.groups.flatMap(group => {
  const orders = Array.from({ length: group.capacity }, (_, index) => group.firstOrder + index)
  const selected = reviewers.value.filter(user => orders.includes(user.sortOrder))
  const nextOrder = orders.find(order => !selected.some(user => user.sortOrder === order))
  if (!selected.length) return [{ group, sortOrder: nextOrder, span: 1 }]
  return selected.map((user, index) => ({ ...user, group, nextOrder, span: index ? 0 : selected.length }))
}))

function mergeGroup ({ row, columnIndex }) {
  if (columnIndex === 0) return [row.span, row.span ? 1 : 0]
  return [1, 1]
}

const addReviewDialogVisible = ref(false)
const addReviewFilters = reactive({ userNo: '', userName: '' })
const addReviewPagination = reactive({ pageIndex: 1, pageSize: 10, totalCount: 0 })
const addReviewUserList = ref([])
const addReviewListLoading = ref(false)
const selectedAddReviewUser = ref(null)
const selectedAddReviewUserId = computed(() => String(selectedAddReviewUser.value?.userId ?? ''))
const targetOrder = ref(0)
let searchTimer
let requestId = 0

function openPicker (sortOrder) {
  targetOrder.value = sortOrder
  selectedAddReviewUser.value = reviewers.value.find(row => row.sortOrder === sortOrder) || null
  addReviewDialogVisible.value = true
  handleAddReviewReset()
}

function onAddReviewDialogClosed () {
  clearTimeout(searchTimer)
  requestId++
  addReviewListLoading.value = false
  addReviewUserList.value = []
  addReviewPagination.totalCount = 0
  selectedAddReviewUser.value = null
  targetOrder.value = 0
}

onBeforeUnmount(onAddReviewDialogClosed)

function handleAddReviewFilterInput () {
  clearTimeout(searchTimer)
  requestId++
  addReviewListLoading.value = true
  searchTimer = setTimeout(handleAddReviewSearch, 300)
}

function handleAddReviewReset () {
  addReviewFilters.userNo = ''
  addReviewFilters.userName = ''
  handleAddReviewSearch()
}

function handleAddReviewSearch () {
  addReviewPagination.pageIndex = 1
  fetchUsers()
}

async function fetchUsers () {
  clearTimeout(searchTimer)
  if (!addReviewDialogVisible.value) return
  const id = ++requestId
  addReviewListLoading.value = true
  try {
    const { pageIndex, pageSize, totalCount } = addReviewPagination
    const res = await post(GET_ADD_REVIEW_USER_PAGE_API, {
      formId: props.formId,
      ...addReviewFilters,
      pageIndex: String(pageIndex),
      pageSize: String(pageSize),
      totalCount: String(totalCount)
    }, { silentForbiddenError: false })
    if (id !== requestId) return
    addReviewUserList.value = Array.isArray(res.data) ? res.data : []
    addReviewPagination.totalCount = Number(res.totalCount) || 0
  } catch (error) {
    if (id !== requestId) return
    addReviewUserList.value = []
    addReviewPagination.totalCount = 0
    reportError(error)
  } finally {
    if (id === requestId) addReviewListLoading.value = false
  }
}

function getAddReviewDisabledReason (user) {
  const userNo = String(user.userNo ?? '').trim().toLowerCase()
  if (userNo && userNo === props.applicantNo.trim().toLowerCase()) return 'applicant'
  const duplicate = reviewers.value.some(row =>
    row.sortOrder !== targetOrder.value && String(row.userId) === String(user.userId))
  return duplicate ? 'duplicate' : ''
}

function canSelect (user) {
  if (!props.editable || !user?.userId) return false
  const reason = getAddReviewDisabledReason(user)
  if (!reason) return true
  const message = label(reason === 'applicant' ? 'addReviewApplicantUser' : 'addReviewDuplicateUser')
  ElNotification({ message, type: 'warning', position: 'top-right' })
  return false
}

function handleAddReviewRowClick (row) {
  if (!canSelect(row)) return
  selectedAddReviewUser.value = selectedAddReviewUserId.value === String(row.userId) ? null : row
}

function confirmAddReviewUser () {
  const user = selectedAddReviewUser.value
  if (!canSelect(user)) return
  const sortOrder = targetOrder.value
  const { userId, userName, userNo } = user
  const deptName = user.deptName || user.departmentName || ''
  reviewers.value = [...reviewers.value.filter(row => row.sortOrder !== sortOrder),
    { sortOrder, userId, userName, userNo, deptName }].sort((a, b) => a.sortOrder - b.sortOrder)
  addReviewDialogVisible.value = false
}

function remove (order) {
  reviewers.value = reviewers.value.filter(user => user.sortOrder !== order)
}
</script>

<style scoped>
.group-cell {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.add-review-filter-form {
  margin-top: 16px;
  margin-bottom: 16px;
}

.add-review-filter-form .add-review-filter-input-userno,
.add-review-filter-form .add-review-filter-input-compact {
  width: 240px;
}

.add-review-table-wrap {
  position: relative;
  min-height: 330px;
  margin-bottom: 16px;
}

.add-review-select-table :deep(.add-review-row-disabled) {
  color: #a8abb2;
  cursor: not-allowed;
}

.add-review-user-tag {
  margin-left: 6px;
}
</style>
