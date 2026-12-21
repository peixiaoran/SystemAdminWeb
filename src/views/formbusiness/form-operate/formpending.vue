<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :model="searchForm" :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.formpending.ariaFilterLabel')">
        <el-form-item>
          <el-radio-group v-model="listMode" @change="handleListModeChange">
            <el-radio-button value="pendingSubmit">
              {{ $t('formbusiness.formpending.pendingSubmit') }}
            </el-radio-button>
            <el-radio-button value="formPending">
              {{ $t('formbusiness.formpending.formPending') }}
            </el-radio-button>
          </el-radio-group>
        </el-form-item>

        <el-form-item :label="$t('formbusiness.formpending.formGroupName')">
          <el-select
            v-model="searchForm.formGroupId"
            :placeholder="$t('formbusiness.formpending.pleaseSelectFormGroup')"
            filterable
            clearable
            style="width: 220px;"
            @change="handleFormGroupChange"
          >
            <el-option
              v-for="item in formGroupOptions"
              :key="item.formGroupId"
              :label="item.formGroupName"
              :value="item.formGroupId"
            />
          </el-select>
        </el-form-item>

        <el-form-item :label="$t('formbusiness.formpending.formTypeName')">
          <el-select
            v-model="searchForm.formTypeId"
            :placeholder="$t('formbusiness.formpending.pleaseSelectFormType')"
            filterable
            clearable
            style="width: 220px;"
            @change="handleFormTypeChange"
          >
            <el-option
              v-for="item in formTypeOptions"
              :key="item.formTypeId"
              :label="item.formTypeName"
              :value="item.formTypeId"
            />
          </el-select>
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
        <el-table
          :data="formPendingList"
          border
          stripe
          :header-cell-style="{ background: '#f5f7fa' }"
          v-loading="loading || filterPending"
          class="conventional-table"
        :empty-text="$t('common.noData')"
        >
          <el-table-column type="index" :label="$t('formbusiness.formpending.index')" width="70" align="center" fixed />
          <el-table-column prop="formTypeName" :label="$t('formbusiness.formpending.formTypeName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.formpending.formNo')" align="center" min-width="200">
            <template #default="{ row }">
              <el-link
                v-if="row.viewPath"
                type="primary"
                underline="never"
                @click="openFormPage(row, 'viewPath')"
              >
                {{ row.formNo || '-' }}
              </el-link>
              <span v-else>{{ row.formNo || '-' }}</span>
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.formpending.applicantDate')" align="center" min-width="150">
            <template #default="{ row }">
              {{ formatApplicantDate(resolveApplicantDate(row)) }}
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.formpending.formStatus')" align="center" min-width="160">
            <template #default="{ row }">
              <el-tag :type="getFormStatusTagType(row)" effect="dark" round>
                {{ row.formStatusName || '-' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('formbusiness.formpending.pendingReviewers')"
            align="center"
            min-width="110"
          >
            <template #default="{ row }">
              <el-popover
                v-if="row.formId"
                trigger="hover"
                placement="top"
                :width="620"
                :show-after="150"
                :hide-after="80"
                @show="loadFormPendingReviewers(row)"
              >
                <template #reference>
                  <el-link
                    type="primary"
                    underline="never"
                    class="form-pending-reviewers-link"
                  >
                    {{ $t('common.view') }}
                  </el-link>
                </template>
                <div
                  v-loading="formPendingReviewersLoading && reviewersFormId === String(row.formId)"
                  class="form-pending-reviewers-popover"
                >
                  <el-table
                    v-if="reviewersFormId === String(row.formId) && !formPendingReviewersLoading && formPendingReviewersList.length"
                    :data="formPendingReviewersList"
                    size="small"
                    border
                    stripe
                    max-height="300"
                    :header-cell-style="{ textAlign: 'center', background: '#f5f7fa' }"
                    :cell-style="{ textAlign: 'center' }"
                  >
                    <el-table-column
                      prop="stepName"
                      :label="$t('formbusiness.formpending.stepName')"
                      min-width="170"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      prop="appointmentTypeName"
                      :label="$t('formbusiness.formpending.appointmentType')"
                      min-width="120"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    >
                      <template #default="{ row: r }">{{ r.appointmentTypeName || '-' }}</template>
                    </el-table-column>
                    <el-table-column
                      prop="reviewUserName"
                      :label="$t('formbusiness.formpending.reviewerUserName')"
                      min-width="140"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    />
                    <el-table-column
                      :label="$t('formbusiness.formpending.agentUserName')"
                      min-width="130"
                      align="center"
                      header-align="center"
                      show-overflow-tooltip
                    >
                      <template #default="{ row: r }">{{ r.agentUserName || '-' }}</template>
                    </el-table-column>
                  </el-table>
                  <div
                    v-else-if="reviewersFormId === String(row.formId) && !formPendingReviewersLoading"
                    class="form-pending-reviewers-empty"
                  >
                    {{ formPendingReviewersError || $t('formbusiness.formpending.noFormPendingReviewers') }}
                  </div>
                </div>
              </el-popover>
              <span v-else>—</span>
            </template>
          </el-table-column>
          <el-table-column prop="applyUserName" :label="$t('formbusiness.formpending.applyUserName')" align="center" min-width="140" show-overflow-tooltip />
          <el-table-column prop="applyUserDeptName" :label="$t('formbusiness.formpending.applyUserDeptName')" align="center" min-width="220" show-overflow-tooltip />
          <el-table-column
            :label="$t('common.operation')"
            align="center"
            min-width="180"
            fixed="right"
          >
            <template #default="{ row }">
              <el-link
                v-if="row.reviewPath"
                type="primary"
                underline="never"
                @click="openFormPage(row, 'reviewPath')"
              >
                {{ actionText }}
              </el-link>
              <el-link
                v-if="canShowInvalidate(row)"
                type="danger"
                underline="never"
                style="margin-left: 12px;"
                @click="handleVoidForm(row)"
              >
                {{ $t('formbusiness.formpending.invalidate') }}
              </el-link>
              <span v-if="!row.reviewPath && !canShowInvalidate(row)">—</span>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.pageIndex"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.totalCount"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="getFormPendingList"
        />
      </div>
    </el-card>

  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { post, isHandled } from '@/utils/request'
import { useI18n } from 'vue-i18n'
import { formatApplicantDate, resolveApplicantDate } from '@/utils/formApplicantDate'
import {
  GET_FORMGROUP_DROPDOWN_API,
  GET_FORMTYPE_DROPDOWN_API,
  GET_FORM_PENDING_SUBMIT_PAGE_API,
  GET_FORM_PENDING_REVIEW_PAGE_API,
  GET_FORM_PENDING_USERS_API,
  VOIDED_FORM_API
} from '@/config/api/formbusiness/form-operate/formpending.js'

const { t } = useI18n()
const router = useRouter()

const FORM_DATA_OPTIONS = { headers: { 'Content-Type': 'multipart/form-data' }, skipDedupe: true }
const FILTER_DEBOUNCE_MS = 300
const ALL_OPTION_VALUE = 0
const ALLOWED_PATH_PREFIXES = ['/formbusiness/']

const isUnsetFilter = (v) => v === '' || v === undefined || v === null

const buildFormData = (params) => {
  const fd = new FormData()
  Object.entries(params).forEach(([k, v]) => fd.append(k, v ?? ''))
  return fd
}

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const normalizeStatus = (row) => String(row?.formStatus ?? '').trim().toLowerCase()

const getFormStatusTagType = (row) => {
  const s = normalizeStatus(row)
  if (s === 'approved') return 'success'
  if (s === 'underreview') return 'warning'
  if (s === 'rejected') return 'danger'
  if (s === 'voided') return 'info'
  return 'primary'
}

const loading = ref(false)
const filterPending = ref(false)
const formPendingList = ref([])
const formPendingReviewersLoading = ref(false)
const formPendingReviewersList = ref([])
const formPendingReviewersError = ref('')
const reviewersFormId = ref('')
const reviewersCache = new Map()
let reviewersRequestSeq = 0
const listMode = ref('pendingSubmit')

const formGroupOptions = ref([])
const formTypeOptions = ref([])

const searchForm = reactive({
  formGroupId: '',
  formTypeId: '',
  formNo: ''
})

const pagination = reactive({
  pageIndex: 1,
  pageSize: 10,
  totalCount: 0
})

const actionText = computed(() =>
  listMode.value === 'pendingSubmit'
    ? t('formbusiness.formpending.submit')
    : t('formbusiness.formpending.approval')
)

const getCurrentListApi = () =>
  listMode.value === 'pendingSubmit' ? GET_FORM_PENDING_SUBMIT_PAGE_API : GET_FORM_PENDING_REVIEW_PAGE_API

const getCurrentListErrorKey = () =>
  listMode.value === 'pendingSubmit'
    ? 'formbusiness.formpending.getPendingSubmitFailed'
    : 'formbusiness.formpending.getPendingReviewFailed'

const normalizeFilterValue = (value) =>
  isUnsetFilter(value) ? String(ALL_OPTION_VALUE) : String(value)

const getFormGroupOptions = async () => {
  try {
    const res = await post(GET_FORMGROUP_DROPDOWN_API, {})
    if (res?.code === 200) {
      formGroupOptions.value = res.data || []
      return
    }
    showMessage(res?.message || t('formbusiness.formpending.getFormGroupFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.formpending.getFormGroupFailed'))
  }
}

const getFormTypeOptions = async () => {
  formTypeOptions.value = []
  searchForm.formTypeId = ''
  if (isUnsetFilter(searchForm.formGroupId)) return
  try {
    const res = await post(GET_FORMTYPE_DROPDOWN_API, buildFormData({ formGroupId: String(searchForm.formGroupId) }), FORM_DATA_OPTIONS)
    if (res?.code === 200) {
      formTypeOptions.value = res.data || []
      return
    }
    showMessage(res?.message || t('formbusiness.formpending.getFormTypeFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    showMessage(t('formbusiness.formpending.getFormTypeFailed'))
  }
}

const getFormPendingList = async () => {
  loading.value = true
  reviewersCache.clear()
  try {
    const params = {
      formGroupId: normalizeFilterValue(searchForm.formGroupId),
      formTypeId:  normalizeFilterValue(searchForm.formTypeId),
      formNo:      String(searchForm.formNo || ''),
      pageIndex:   String(pagination.pageIndex),
      pageSize:    String(pagination.pageSize),
      totalCount:  String(pagination.totalCount || 0)
    }
    const res = await post(getCurrentListApi(), params)
    if (res?.code === 200) {
      formPendingList.value = res.data || []
      pagination.totalCount = Number(res.totalCount || 0)
      return
    }
    formPendingList.value = []
    showMessage(res?.message || t(getCurrentListErrorKey()), Number(res?.code) === 400 ? 'warning' : 'error')
  } catch {
    formPendingList.value = []
    showMessage(t(getCurrentListErrorKey()))
  } finally {
    loading.value = false
  }
}

let debounceTimer = null

const scheduleFilterRequest = async (callback) => {
  if (debounceTimer) clearTimeout(debounceTimer)
  loading.value = true
  filterPending.value = true
  await nextTick()
  debounceTimer = setTimeout(async () => {
    try {
      await callback()
    } finally {
      filterPending.value = false
    }
  }, FILTER_DEBOUNCE_MS)
}

const handleListModeChange = () => {
  scheduleFilterRequest(async () => {
    pagination.pageIndex = 1
    await getFormPendingList()
  })
}

const handleFormGroupChange = () => {
  scheduleFilterRequest(async () => {
    pagination.pageIndex = 1
    await getFormTypeOptions()
    await getFormPendingList()
  })
}

const handleFilterChange = () => {
  scheduleFilterRequest(async () => {
    pagination.pageIndex = 1
    await getFormPendingList()
  })
}

const handleFormTypeChange = () => {
  handleFilterChange()
}

const handleSearch = () => {
  scheduleFilterRequest(async () => {
    pagination.pageIndex = 1
    await getFormPendingList()
  })
}

const handleReset = () => {
  searchForm.formNo = ''
  searchForm.formGroupId = ''
  searchForm.formTypeId = ''
  scheduleFilterRequest(async () => {
    pagination.pageIndex = 1
    await getFormTypeOptions()
    await getFormPendingList()
  })
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  getFormPendingList()
}

const normalizePath = (p) => {
  if (!p || typeof p !== 'string') return ''
  const path = p.trim().replace(/^#/, '')
  return path.startsWith('/') ? path : `/${path}`
}

const isPathSafe = (path) => {
  if (!path) return false
  if (/^[a-zA-Z][a-zA-Z0-9+\-.]*:/.test(path)) return false
  if (/[<>"'`]/.test(path)) return false
  return ALLOWED_PATH_PREFIXES.some(prefix => path.startsWith(prefix))
}

const isRouteValid = (resolved) => {
  if (!resolved?.matched?.length) return false
  return !resolved.matched.some(r => r.path === '/:pathMatch(.*)*')
}

const openPopupWindow = (href) => {
  // 不加 noopener：子页面签核完成后需要通过 window.opener 通知本页面刷新列表
  window.open(href, '_blank')
}

const loadFormPendingReviewers = async (row) => {
  if (!row?.formId) return
  const formId = String(row.formId)
  const seq = ++reviewersRequestSeq
  reviewersFormId.value = formId
  formPendingReviewersError.value = ''

  if (reviewersCache.has(formId)) {
    formPendingReviewersList.value = reviewersCache.get(formId)
    formPendingReviewersLoading.value = false
    return
  }

  formPendingReviewersList.value = []
  formPendingReviewersLoading.value = true
  try {
    const res = await post(
      GET_FORM_PENDING_USERS_API,
      buildFormData({ formId }),
      FORM_DATA_OPTIONS
    )
    if (seq !== reviewersRequestSeq) return
    if (res?.code === 200) {
      const list = Array.isArray(res.data) ? res.data : []
      reviewersCache.set(formId, list)
      formPendingReviewersList.value = list
      return
    }
    formPendingReviewersError.value = res?.message || t('formbusiness.formpending.getFormPendingReviewersFailed')
  } catch {
    if (seq !== reviewersRequestSeq) return
    formPendingReviewersError.value = t('formbusiness.formpending.getFormPendingReviewersFailed')
  } finally {
    if (seq === reviewersRequestSeq) {
      formPendingReviewersLoading.value = false
    }
  }
}

const openFormPage = (row, pathKey) => {
  if (!row?.[pathKey]) return
  const path = normalizePath(row[pathKey])
  if (!isPathSafe(path)) {
    showMessage(t('formbusiness.formpending.getFailed'))
    return
  }
  const resolved = router.resolve({
    path,
    query: { formTypeId: String(row.formTypeId || ''), formId: String(row.formId || '') }
  })
  if (!isRouteValid(resolved)) {
    showMessage(t('formbusiness.formpending.getFailed'))
    return
  }
  openPopupWindow(resolved.href, pathKey === 'reviewPath' ? 'pending_approval' : 'form_view')
}

const handleVoidForm = async (row) => {
  if (!row?.formId) return
  try {
    await ElMessageBox.confirm(
      t('formbusiness.formpending.voidConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  loading.value = true
  try {
    const res = await post(VOIDED_FORM_API, buildFormData({ formId: String(row.formId) }), FORM_DATA_OPTIONS)
    if (isHandled(res)) {
      // 错误已由 request.js 提示，无需再按成功处理
    } else if (res?.code === 200) {
      showMessage(res.message || t('formbusiness.formpending.voidSuccess'), 'success')
      await getFormPendingList()
    } else {
      showMessage(res?.message || t('formbusiness.formpending.voidFailed'), Number(res?.code) === 400 ? 'warning' : 'error')
    }
  } catch {
    showMessage(t('formbusiness.formpending.voidFailed'))
  } finally {
    loading.value = false
  }
}

const isFormVoided = (row) => normalizeStatus(row) === 'voided'

const canShowInvalidate = (row) => {
  if (listMode.value !== 'pendingSubmit') return false
  if (!row?.formId) return false
  if (isFormVoided(row)) return false
  return true
}

// 浏览器标签页切换回本页面时刷新列表（如在表单页处理完后切回）
const onVisibilityChange = () => {
  if (document.visibilityState !== 'visible') return
  if (loading.value || filterPending.value) return
  getFormPendingList()
}

onMounted(async () => {
  document.addEventListener('visibilitychange', onVisibilityChange)
  await getFormGroupOptions()
  await getFormTypeOptions()
  await getFormPendingList()
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', onVisibilityChange)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.table-container {
  /* flex 子项允许收缩，否则宽表无法在卡片内正确出现内部横向滚动条 */
  min-width: 0;
}

.conventional-table :deep(.el-table) {
  min-width: 1280px;
}


.form-pending-reviewers-link {
  line-height: 1.2;
}

.form-pending-reviewers-popover {
  min-width: 200px;
  min-height: 84px;
}

.form-pending-reviewers-empty {
  padding: 24px 0;
  text-align: center;
  color: #909399;
  font-size: 13px;
}
</style>
