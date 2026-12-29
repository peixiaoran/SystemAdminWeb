<template>
  <div class="conventional-table-container">
    <el-config-provider :locale="elementPlusLocale">
    <el-card class="conventional-card">
        <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('systembasicmgmt.userPartTime.ariaFilterLabel')">
          <el-form-item :label="$t('systembasicmgmt.userPartTime.userNo')">
            <el-input v-model="filters.userNo"
                      style="width: 220px"
                      :placeholder="$t('systembasicmgmt.userPartTime.pleaseEnterUserNo')" />
          </el-form-item>
          <el-form-item :label="$t('systembasicmgmt.userPartTime.name')">
            <el-input v-model="filters.userName"
                      style="width: 220px"
                      :placeholder="$t('systembasicmgmt.userPartTime.pleaseEnterUserName')" />
          </el-form-item>
          <el-form-item class="form-button-group">
            <el-button type="primary" @click="handleSearch" plain>
              {{ $t('common.search') }}
            </el-button>
            <el-button @click="handleReset" plain>
              {{ $t('common.reset') }}
            </el-button>
          </el-form-item>
          <el-form-item class="form-right-button">
            <el-button type="primary" @click="handleAdd">
              {{ $t('systembasicmgmt.userPartTime.addPartTime') }}
            </el-button>
          </el-form-item>
        </el-form>

        <div class="table-container">
          <el-table :data="userPartTimeList"
                    border
                    stripe
                    :header-cell-style="{ background: '#f5f7fa' }"
                    v-loading="loading"
                    class="conventional-table"
                    :empty-text="$t('common.noData')"
                    >
            <el-table-column type="index" :label="$t('systembasicmgmt.userPartTime.index')" width="70" align="center" fixed />
            <el-table-column prop="userNo" :label="$t('systembasicmgmt.userPartTime.userNo')" align="left" min-width="150" />
            <el-table-column prop="userName" :label="$t('systembasicmgmt.userPartTime.name')" align="left" min-width="170" />
            <el-table-column :label="$t('systembasicmgmt.userPartTime.isReview')" align="center" min-width="110">
              <template #default="scope">
                <el-tag :type="scope.row.isReview === '1' ? 'primary' : 'info'">
                  {{ getIsReviewText(scope.row.isReview) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="departmentName" :label="$t('systembasicmgmt.userPartTime.department')" align="left" min-width="270" />
            <el-table-column prop="positionName" :label="$t('systembasicmgmt.userPartTime.position')" align="left" min-width="150" />
            <el-table-column prop="partTimeDeptName" :label="$t('systembasicmgmt.userPartTime.partTimeDepartment')" align="left" min-width="270" />
            <el-table-column prop="partTimePositionName" :label="$t('systembasicmgmt.userPartTime.partTimePosition')" align="left" min-width="150" />
            <el-table-column prop="startTime"
                             :label="$t('systembasicmgmt.userPartTime.startTime')"
                             align="center"
                             min-width="220"
                             :formatter="(row, col, val) => formatDateTime(val)" />
            <el-table-column prop="endTime"
                             :label="$t('systembasicmgmt.userPartTime.endTime')"
                             align="center"
                             min-width="220"
                             :formatter="(row, col, val) => formatDateTime(val)" />
            <el-table-column :label="$t('systembasicmgmt.userPartTime.operation')" min-width="150" fixed="right" align="center">
              <template #default="scope">
                <el-button size="small" type="primary" @click="handleEdit(scope.row)" plain>
                  {{ $t('systembasicmgmt.userPartTime.editPartTime') }}
                </el-button>
                <el-button size="small" type="danger" @click="handleDelete(scope.row)" plain>
                  {{ $t('systembasicmgmt.userPartTime.deletePartTime') }}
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

      <el-dialog v-model="dialogVisible"
                 :title="`${$t('systembasicmgmt.userPartTime.mergedDialogTitle')} - ${isEdit ? $t('systembasicmgmt.userPartTime.editPartTimeTitle') : $t('systembasicmgmt.userPartTime.addPartTimeTitle')}`"
                 width="min(calc(100% - 32px), max(70%, 1280px))"
                 :close-on-click-modal="false"
                 :append-to-body="true"
                 :lock-scroll="true"
                 class="personnel-select-dialog parttime-dialog"
                 @close="handleDialogClose">
        <div class="parttime-dialog-body" v-loading="dialogLoading">
          <el-form ref="editFormRef"
                   :model="editForm"
                   :rules="formRules"
                   label-width="auto"
                   class="parttime-form"
                   role="form"
                   :aria-label="$t('systembasicmgmt.userPartTime.ariaEditLabel')">
            <div class="parttime-form-row">
              <el-form-item :label="$t('systembasicmgmt.userPartTime.partTimeDepartment')" prop="partTimeDeptId">
                <el-tree-select v-model="editForm.partTimeDeptId"
                                :data="departmentOptions"
                                :props="DEPARTMENT_TREE_PROPS"
                                check-strictly
                                filterable
                                :filter-node-method="filterNodeMethod"
                                @change="handleFormDeptChange"
                                style="width: 100%"
                                popper-class="main-dept-filter-popper"
                                :placeholder="$t('systembasicmgmt.userPartTime.pleaseSelectPartTimeDepartment')" />
              </el-form-item>
              <el-form-item :label="$t('systembasicmgmt.userPartTime.partTimePosition')" prop="partTimePositionId">
                <el-select v-model="editForm.partTimePositionId"
                           style="width: 100%"
                           :placeholder="$t('systembasicmgmt.userPartTime.pleaseSelectPartTimePosition')">
                  <el-option v-for="item in positionOptions"
                             :key="item.positionId"
                             :label="item.positionName"
                             :value="item.positionId" />
                </el-select>
              </el-form-item>
              <el-form-item :label="$t('systembasicmgmt.userPartTime.startTime')" prop="startTime">
                <el-date-picker v-model="editForm.startTime"
                                type="datetime"
                                style="width: 100%"
                                :clearable="false"
                                :placeholder="$t('systembasicmgmt.userPartTime.pleaseSelectStartTime')"
                                :disabled-date="date => editForm.endTime && formatDateTime(date).slice(0, 10) > editForm.endTime.slice(0, 10)"
                                format="YYYY-MM-DD HH:mm:ss"
                                value-format="YYYY-MM-DD HH:mm:ss"
                                @change="handleTimeChange" />
              </el-form-item>
              <el-form-item :label="$t('systembasicmgmt.userPartTime.endTime')" prop="endTime">
                <el-date-picker v-model="editForm.endTime"
                                type="datetime"
                                style="width: 100%"
                                :clearable="false"
                                :placeholder="$t('systembasicmgmt.userPartTime.pleaseSelectEndTime')"
                                :disabled-date="date => editForm.startTime && formatDateTime(date).slice(0, 10) < editForm.startTime.slice(0, 10)"
                                format="YYYY-MM-DD HH:mm:ss"
                                value-format="YYYY-MM-DD HH:mm:ss"
                                @change="handleTimeChange" />
              </el-form-item>
            </div>
          </el-form>

          <el-divider style="margin: 0" />

          <el-form :inline="true"
                   :model="userSelectFilters"
                   class="personnel-select-filters conventional-filter-form"
                   role="search"
                   :aria-label="$t('systembasicmgmt.userPartTime.ariaUserSelectLabel')">
            <el-form-item :label="$t('systembasicmgmt.userPartTime.userNo')">
              <el-input v-model="userSelectFilters.userNo"
                        style="width: 220px"
                        :placeholder="$t('systembasicmgmt.userPartTime.pleaseEnterUserNo')"
                        clearable />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.userPartTime.name')">
              <el-input v-model="userSelectFilters.userName"
                        style="width: 220px"
                        :placeholder="$t('systembasicmgmt.userPartTime.pleaseEnterUserName')"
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
                      v-loading="userSelectLoading || submitLoading"
                      class="conventional-table dialog-select-table"
                      height="100%"
                      @row-click="handleUserSelectRowClick"
                      :empty-text="$t('common.noData')"
                      >
              <el-table-column width="55" align="center">
                <template #default="scope">
                  <el-radio :model-value="editForm.userId"
                            :value="String(scope.row.userId)"
                            @click.stop="handleUserSelectRowClick(scope.row)">
                    <span></span>
                  </el-radio>
                </template>
              </el-table-column>
              <el-table-column prop="userNo" :label="$t('systembasicmgmt.userPartTime.userNo')" align="left" min-width="100" />
              <el-table-column prop="userName" :label="$t('systembasicmgmt.userPartTime.name')" align="left" min-width="160" />
              <el-table-column prop="departmentName" :label="$t('systembasicmgmt.userPartTime.department')" align="left" min-width="240" />
              <el-table-column prop="positionName" :label="$t('systembasicmgmt.userPartTime.position')" align="left" min-width="100" />
              <el-table-column prop="laborName" :label="$t('systembasicmgmt.userPartTime.labor')" align="left" min-width="240" />
              <el-table-column :label="$t('systembasicmgmt.userPartTime.isReview')" align="center" min-width="100">
                <template #default="scope">
                  <el-tag :type="scope.row.isReview === '1' ? 'primary' : 'info'">
                    {{ getIsReviewText(scope.row.isReview) }}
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
              <el-button @click="dialogVisible = false">{{ $t('common.cancel') }}</el-button>
              <el-button type="primary"
                         @click="handleSave"
                         :loading="submitLoading"
                         :disabled="!editForm.userId || submitLoading">
                {{ $t('common.confirm') }}
              </el-button>
            </div>
          </div>
        </template>
      </el-dialog>
    </el-config-provider>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessageBox } from 'element-plus'
import { ElMessage, reportError } from '@/utils/message'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import { useI18n } from 'vue-i18n'
import { post } from '@/utils/request'
import {
  GET_USER_PARTTIME_PAGES_API,
  GET_USER_PARTTIMEENTITY_API,
  GET_USER_PARTTIMEVIEW_API,
  INSERT_USER_PARTTIME_API,
  UPDATE_USER_PARTTIME_API,
  DELETE_USER_PARTTIME_API,
  GET_POSITION_DROPDOWN_API,
  GET_DEPARTMENT_DROPDOWN_API
} from '@/config/api/systembasicmgmt/user-settings/userparttime'

const { t, locale } = useI18n()

/** 与 vue-i18n 一致，保证分页、日期时间面板等 Element Plus 内置文案随语言切换 */
const elementPlusLocale = computed(() => (locale.value === 'en-US' ? en : zhCn))

const DEBOUNCE_MS = 300
let searchTimer = null
let userSelectSearchTimer = null

const DEPARTMENT_TREE_PROPS = {
  value: 'departmentId',
  label: 'departmentName',
  children: 'departmentChildList',
  disabled: 'disabled'
}

const userPartTimeList = ref([])
const loading = ref(false)
const departmentOptions = ref([])
const positionOptions = ref([])

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filters = reactive({
  userNo: '',
  userName: ''
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const editFormRef = ref(null)

const editForm = reactive({
  userId: '',
  old_UserId: '',
  old_PartTimeDeptId: '',
  old_PartTimePositionId: '',
  partTimeDeptId: '',
  partTimePositionId: '',
  startTime: '',
  endTime: '',
  userNo: '',
  userName: '',
  departmentName: '',
  positionName: '',
  laborName: ''
})

const originalTimes = { startTime: null, endTime: null }

const validateTime = (rule, value, callback) => {
  if (!value) return callback()
  if (!toDateTimePayload(value)) {
    return callback(new Error(t('systembasicmgmt.userPartTime.timeInvalid')))
  }
  const start = getTimePayload('startTime')
  const end = getTimePayload('endTime')
  const comparable = payload => {
    const [seconds, fraction = ''] = payload.split('.')
    return `${seconds}.${fraction.padEnd(7, '0')}`
  }
  if (start && end && comparable(start) >= comparable(end)) {
    return callback(new Error(t('systembasicmgmt.userPartTime.timeOrderInvalid')))
  }
  callback()
}

const handleTimeChange = async () => {
  await nextTick()
  await editFormRef.value?.validateField(['startTime', 'endTime']).catch(() => false)
}

const formRules = {
  partTimeDeptId: [
    { required: true, message: () => t('systembasicmgmt.userPartTime.partTimeDepartmentRequired'), trigger: 'change' }
  ],
  partTimePositionId: [
    { required: true, message: () => t('systembasicmgmt.userPartTime.partTimePositionRequired'), trigger: 'change' }
  ],
  startTime: [
    { required: true, message: () => t('systembasicmgmt.userPartTime.startTimeRequired'), trigger: 'change' },
    { validator: validateTime, trigger: 'change' }
  ],
  endTime: [
    { required: true, message: () => t('systembasicmgmt.userPartTime.endTimeRequired'), trigger: 'change' },
    { validator: validateTime, trigger: 'change' }
  ]
}

const userSelectList = ref([])
const userSelectLoading = ref(false)

const userSelectFilters = reactive({
  userNo: '',
  userName: ''
})

const userSelectPagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const parseDateTime = (val) => {
  if (val instanceof Date) return Number.isNaN(val.getTime()) ? null : val
  if (typeof val !== 'string' || !val.trim()) return null
  const text = val.trim().replace(' ', 'T')
  const parts = text.match(/^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2})(?::(\d{2})(\.\d{1,7})?)?(Z|[+-]\d{2}:\d{2})?)?$/)
  if (!parts) return null
  const [, year, month, day, hour = '00', minute = '00', second = '00'] = parts
  const calendar = new Date(0)
  calendar.setUTCFullYear(Number(year), Number(month) - 1, Number(day))
  calendar.setUTCHours(Number(hour), Number(minute), Number(second), 0)
  if (Number(year) < 1 || calendar.getUTCFullYear() !== Number(year) ||
      calendar.getUTCMonth() + 1 !== Number(month) || calendar.getUTCDate() !== Number(day) ||
      calendar.getUTCHours() !== Number(hour) || calendar.getUTCMinutes() !== Number(minute) ||
      calendar.getUTCSeconds() !== Number(second)) return null
  const date = new Date(parts[4] ? text : `${text}T00:00:00`)
  return Number.isNaN(date.getTime()) ? null : date
}

const formatDateTime = (val) => {
  const d = parseDateTime(val)
  if (!d) return ''
  if (typeof val === 'string' && !/(Z|[+-]\d{2}:\d{2})$/.test(val.trim())) {
    const [date, time = '00:00:00'] = val.trim().replace(' ', 'T').split('T')
    const seconds = time.split('.')[0]
    return `${date} ${seconds.length === 5 ? `${seconds}:00` : seconds}`
  }
  const pad = n => String(n).padStart(2, '0')
  return `${String(d.getFullYear()).padStart(4, '0')}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`
}

// 提交本地时间，保留接口返回的小数秒。
const toDateTimePayload = (val) => {
  const formatted = formatDateTime(val)
  if (!formatted) return null
  const fraction = typeof val === 'string'
    ? val.trim().match(/\.\d{1,7}(?=Z|[+-]\d{2}:\d{2}$|$)/)?.[0] || ''
    : val.getMilliseconds() ? `.${String(val.getMilliseconds()).padStart(3, '0')}` : ''
  return formatted.replace(' ', 'T') + fraction
}

const getTimePayload = (field) => {
  const original = originalTimes[field]
  return isEdit.value && original && editForm[field] === formatDateTime(original)
    ? original : toDateTimePayload(editForm[field])
}

const getIsReviewText = (val) => {
  if (val === '1' || val === 1) return t('common.yes')
  if (val === '0' || val === 0) return t('common.no')
  return ''
}

/** 后端 isReview 可能返回 isApproval/IsApproval，统一规范为 '1'/'0' 字符串 */
const normalizeRow = (row) => {
  const review = row.isReview ?? row.isApproval ?? row.IsApproval
  return { ...row, isReview: review === '1' || review === 1 ? '1' : '0' }
}

const filterNodeMethod = (value, data) => {
  if (!value) return true
  return !!data.departmentName && data.departmentName.toLowerCase().includes(value.toLowerCase())
}

const findFirstEnabledDepartment = (departments) => {
  for (const dept of departments) {
    if (!dept.disabled) {
      return dept.departmentId
    }
    if (Array.isArray(dept.departmentChildList) && dept.departmentChildList.length > 0) {
      const childResult = findFirstEnabledDepartment(dept.departmentChildList)
      if (childResult) {
        return childResult
      }
    }
  }
  return null
}

const getFirstEnabledPositionId = () => {
  return positionOptions.value.find(item => !item.disabled)?.positionId ?? ''
}

const clearFormValidate = () => {
  try {
    editFormRef.value?.clearValidate()
  } catch {
    // 对话框尚未渲染完成时忽略
  }
}

const fetchDepartmentDropdown = async () => {
  try {
    const res = await post(GET_DEPARTMENT_DROPDOWN_API.GET_DEPARTMENT_DROPDOWN, {})

    // 验证数据结构并过滤无效数据（递归验证部门树结构）
    const validateDepartment = (dept) => {
      if (!dept || dept.departmentId === undefined || dept.departmentId === null ||
          dept.departmentName === undefined || dept.departmentName === null) {
        return false
      }
      if (Array.isArray(dept.departmentChildList)) {
        dept.departmentChildList = dept.departmentChildList.filter(validateDepartment)
      }
      return true
    }
    departmentOptions.value = (Array.isArray(res.data) ? res.data : []).filter(validateDepartment)
  } catch (error) {
    departmentOptions.value = []
    reportError(error, t('systembasicmgmt.userPartTime.getDepartmentFailed'))
  }
}

const fetchPositionDropdown = async () => {
  try {
    const res = await post(GET_POSITION_DROPDOWN_API.GET_POSITION_DROPDOWN, {})

    positionOptions.value = (Array.isArray(res.data) ? res.data : []).filter(item =>
      item && item.positionId !== undefined && item.positionId !== null &&
      item.positionName !== undefined && item.positionName !== null
    )
  } catch (error) {
    positionOptions.value = []
    reportError(error, t('systembasicmgmt.userPartTime.getPositionFailed'))
  }
}

const fetchUserPartTimePages = async () => {
  loading.value = true
  try {
    const res = await post(GET_USER_PARTTIME_PAGES_API.GET_USER_PARTTIME_PAGES, {
      userNo: filters.userNo,
      userName: filters.userName,
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      totalCount: pagination.totalCount
    })

    userPartTimeList.value = (res.data || []).map(normalizeRow)
    pagination.totalCount = res.totalCount || 0
  } catch (error) {
    userPartTimeList.value = []
    reportError(error, t('systembasicmgmt.userPartTime.getFailed'))
  } finally {
    loading.value = false
  }
}

const fetchUserSelectList = async () => {
  userSelectLoading.value = true
  try {
    const res = await post(GET_USER_PARTTIMEVIEW_API.GET_USER_PARTTIMEVIEW, {
      userNo: userSelectFilters.userNo,
      userName: userSelectFilters.userName,
      pageIndex: userSelectPagination.pageIndex,
      pageSize: userSelectPagination.pageSize,
      totalCount: userSelectPagination.totalCount
    })

    userSelectList.value = (res.data || []).map(normalizeRow)
    userSelectPagination.totalCount = res.totalCount || 0
  } catch (error) {
    userSelectList.value = []
    reportError(error, t('systembasicmgmt.userPartTime.getUserFailed'))
  } finally {
    userSelectLoading.value = false
  }
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchUserPartTimePages()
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

const resetEditForm = () => {
  Object.assign(originalTimes, { startTime: null, endTime: null })
  Object.assign(editForm, {
    userId: '',
    old_UserId: '',
    old_PartTimeDeptId: '',
    old_PartTimePositionId: '',
    partTimeDeptId: '',
    partTimePositionId: '',
    startTime: '',
    endTime: '',
    userNo: '',
    userName: '',
    departmentName: '',
    positionName: '',
    laborName: ''
  })
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  filters.userNo = ''
  filters.userName = ''
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchUserPartTimePages()
}

const handlePageChange = () => {
  fetchUserPartTimePages()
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

/** 兼任只能指定一个用户，点击某行即选中该用户 */
const handleUserSelectRowClick = (row) => {
  editForm.userId = row?.userId ? String(row.userId) : ''
}

const handleFormDeptChange = () => {
  try {
    editFormRef.value?.clearValidate(['partTimeDeptId'])
  } catch {
    // 对话框尚未渲染完成时忽略
  }
}

const handleAdd = async () => {
  resetEditForm()
  Object.assign(userSelectFilters, { userNo: '', userName: '' })
  Object.assign(userSelectPagination, { pageIndex: 1, pageSize: 20, totalCount: 0 })
  userSelectList.value = []

  isEdit.value = false
  dialogVisible.value = true
  dialogLoading.value = true
  try {
  // resetEditForm 把上一次残留的真实值改回空字符串，会让 el-select/el-tree-select
  // 判定为“值变化”而触发 change 校验，必须立即清掉，不能等下面的异步请求都完成后再清，
  // 否则请求耗时较久或遮罩过渡有延迟时，用户会看到一瞬间的必填红字
    clearFormValidate()

    await fetchDepartmentDropdown()
    await fetchPositionDropdown()

    const firstEnabledDept = findFirstEnabledDepartment(departmentOptions.value)
    if (firstEnabledDept) {
      editForm.partTimeDeptId = firstEnabledDept
    }
    editForm.partTimePositionId = getFirstEnabledPositionId()

    await nextTick()
    // 下拉数据与默认值都就绪后再清一次校验、收起遮罩，兜底异步赋值过程中可能触发的校验
    clearFormValidate()

    await fetchUserSelectList()
  } finally {
    dialogLoading.value = false
  }
}

const handleEdit = async (row) => {
  isEdit.value = true
  dialogVisible.value = true
  dialogLoading.value = true
  try {
  // 同 handleAdd：立即清一次校验，避免表单里残留上一次会话的校验错误状态
    clearFormValidate()
    try {
      await fetchDepartmentDropdown()
      await fetchPositionDropdown()

      const res = await post(GET_USER_PARTTIMEENTITY_API.GET_USER_PARTTIMEENTITY, {
        userId: row.userId,
        old_PartTimeDeptId: row.partTimeDeptId,
        old_PartTimePositionId: row.partTimePositionId
      })

      if (!res.data) {
        showMessage(res?.message)
        dialogVisible.value = false
        return
      }

      const data = res.data
      Object.assign(originalTimes, {
        startTime: toDateTimePayload(data.startTime),
        endTime: toDateTimePayload(data.endTime)
      })
      Object.assign(editForm, {
        userId: data.userId ? String(data.userId) : '',
        old_UserId: data.userId,
        old_PartTimeDeptId: data.partTimeDeptId,
        old_PartTimePositionId: data.partTimePositionId,
        partTimeDeptId: data.partTimeDeptId,
        partTimePositionId: data.partTimePositionId,
        startTime: formatDateTime(originalTimes.startTime),
        endTime: formatDateTime(originalTimes.endTime),
        userNo: row.userNo,
        userName: row.userName,
        departmentName: row.departmentName,
        positionName: row.positionName,
        laborName: row.laborName
      })

      if (!editForm.partTimeDeptId) {
        editForm.partTimeDeptId = findFirstEnabledDepartment(departmentOptions.value) ?? ''
      }
      if (!editForm.partTimePositionId) {
        editForm.partTimePositionId = getFirstEnabledPositionId()
      }

      // 自动填充当前编辑用户的工号、姓名到筛选条件
      Object.assign(userSelectFilters, { userNo: row.userNo, userName: row.userName })
      Object.assign(userSelectPagination, { pageIndex: 1, pageSize: 20, totalCount: 0 })

      await nextTick()
      // 数据就绪后再清校验、收起遮罩，避免请求期间短暂显示必填红字
      clearFormValidate()

      await fetchUserSelectList()
    } catch (error) {
      reportError(error, t('systembasicmgmt.userPartTime.getPartTimeDetailFailed'))
      dialogVisible.value = false
    }
  } finally {
    dialogLoading.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      t('systembasicmgmt.userPartTime.deletePartTimeConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }

  await post(DELETE_USER_PARTTIME_API.DELETE_USER_PARTTIME, {
    Old_UserId: row.userId,
    old_PartTimeDeptId: row.partTimeDeptId,
    old_PartTimePositionId: row.partTimePositionId
  })

  showMessage(t('systembasicmgmt.userPartTime.deletePartTimeSuccess'), 'success')
  await fetchUserPartTimePages()
}

const handleSave = async () => {
  if (!editForm.userId) {
    showMessage(t('systembasicmgmt.userPartTime.pleaseSelectUser'), 'warning')
    return
  }

  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid) return

  submitLoading.value = true
  try {
    const userId = String(editForm.userId)
    const baseParams = {
      userId,
      partTimeDeptId: editForm.partTimeDeptId,
      partTimePositionId: editForm.partTimePositionId,
      startTime: getTimePayload('startTime'),
      endTime: getTimePayload('endTime')
    }

    const res = isEdit.value
      ? await post(UPDATE_USER_PARTTIME_API.UPDATE_USER_PARTTIME, {
        ...baseParams,
        Old_UserId: editForm.old_UserId,
        old_PartTimeDeptId: editForm.old_PartTimeDeptId,
        old_PartTimePositionId: editForm.old_PartTimePositionId
      })
      : await post(INSERT_USER_PARTTIME_API.INSERT_USER_PARTTIME, baseParams)

    showMessage(res.message, 'success')
    dialogVisible.value = false
    await fetchUserPartTimePages()
  } finally {
    submitLoading.value = false
  }
}

const handleDialogClose = () => {
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  userSelectLoading.value = false
  resetEditForm()
  dialogLoading.value = false
  editFormRef.value?.clearValidate()
}

onMounted(async () => {
  await fetchDepartmentDropdown()
  await fetchUserPartTimePages()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

:deep(.parttime-dialog .el-dialog) {
  height: 550px;
  overflow: hidden;
}

:deep(.parttime-dialog .el-dialog__body) {
  height: calc(550px - 120px); /* 减去 header 和 footer 的高度 */
  overflow: auto;
  padding: 0 20px 20px 20px;
}

:deep(.parttime-dialog .el-dialog__header) {
  padding-bottom: 15px;
}

.parttime-dialog-body {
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

.parttime-form {
  padding: 12px 16px 16px 0;
}

.parttime-form-row {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  align-items: center;
  gap: 16px;
  margin-bottom: 0;
}

.parttime-form-row .el-form-item {
  min-width: 0;
  margin-bottom: 0;
}

.parttime-form-row :deep(.el-form-item__content) {
  min-width: 0;
}

@media (max-width: 1100px) {
  .parttime-form-row .el-form-item {
    flex-direction: column;
    align-items: stretch;
  }

  .parttime-form-row :deep(.el-form-item__label-wrap) {
    margin-left: 0 !important;
  }

  .parttime-form-row :deep(.el-form-item__label) {
    justify-content: flex-start;
    padding-right: 0;
  }
}
.dialog-footer-row {
  padding-top: 0;
}

</style>

<!-- 部门树下拉项加高、加宽（下拉挂载到 body，需单独样式） -->
<style>
.main-dept-filter-popper {
  width: auto !important;
  min-width: 280px !important;
}

.main-dept-filter-popper .el-select-dropdown__wrap,
.main-dept-filter-popper .el-scrollbar__view,
.main-dept-filter-popper .el-tree {
  width: 100% !important;
  min-width: 100% !important;
}

.main-dept-filter-popper .el-tree-node__content {
  height: 36px;
  line-height: 36px;
  padding-left: 12px;
  width: 100% !important;
  min-width: 100% !important;
}
</style>
