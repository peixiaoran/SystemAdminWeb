<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('custmat.salesuser.ariaFilterLabel')">
        <el-form-item :label="$t('custmat.salesuser.salesType')">
          <el-select v-model="filters.salesType"
                     style="width: 240px"
                     clearable
                     @change="handleSearch"
                     :placeholder="$t('custmat.salesuser.pleaseSelectSalesType')">
            <el-option v-for="item in salesTypeOptions" :key="item.salesType" :label="item.salesTypeName" :value="item.salesType" />
          </el-select>
        </el-form-item>
        <el-form-item :label="$t('custmat.salesuser.userNo')">
          <el-input v-model="filters.userNo"
                    style="width: 240px"
                    clearable
                    :placeholder="$t('custmat.salesuser.pleaseInputUserNo')" />
        </el-form-item>
        <el-form-item :label="$t('custmat.salesuser.userName')">
          <el-input v-model="filters.userName"
                    style="width: 240px"
                    clearable
                    :placeholder="$t('custmat.salesuser.pleaseInputUserName')" />
        </el-form-item>
        <el-form-item class="form-button-group">
          <el-button type="primary" @click="handleSearch" plain>
            {{ $t('common.search') }}
          </el-button>
          <el-button @click="handleReset">
            {{ $t('common.reset') }}
          </el-button>
        </el-form-item>
        <el-form-item class="form-right-button">
          <el-button type="primary" @click="handleAdd">
            {{ $t('custmat.salesuser.addSalesUser') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table :data="salesUserList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('custmat.salesuser.index')" width="70" align="center" fixed />
          <el-table-column prop="departmentName" :label="$t('custmat.salesuser.department')" align="left" min-width="200" />
          <el-table-column prop="userNo" :label="$t('custmat.salesuser.userNo')" align="left" min-width="120" />
          <el-table-column prop="userName" :label="$t('custmat.salesuser.userName')" align="left" min-width="140" />
          <el-table-column prop="salesTypeName" :label="$t('custmat.salesuser.salesType')" align="left" min-width="140" />
          <el-table-column :label="$t('custmat.salesuser.operation')" width="180" fixed="right" align="center">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)">
                {{ $t('common.edit') }}
              </el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">
                {{ $t('common.delete') }}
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
               :title="`${$t('custmat.salesuser.mergedDialogTitle')} - ${isEdit ? $t('custmat.salesuser.editSalesUserTitle') : $t('custmat.salesuser.addSalesUserTitle')}`"
               width="min(900px, calc(100% - 32px))"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               class="personnel-select-dialog"
               @close="handleDialogClose">
      <div v-loading="dialogLoading">
        <el-form ref="editFormRef"
                 :model="editForm"
                 :rules="formRules"
                 label-width="auto"
                 class="dialog-top-form"
                 role="form"
                 :aria-label="$t('custmat.salesuser.ariaEditLabel')">
          <div class="dialog-top-row">
            <el-form-item :label="$t('custmat.salesuser.salesType')" prop="salesType">
              <el-select v-model="editForm.salesType"
                         style="width: 240px"
                         :placeholder="$t('custmat.salesuser.pleaseSelectSalesType')">
                <el-option v-for="item in salesTypeOptions" :key="item.salesType" :label="item.salesTypeName" :value="item.salesType" />
              </el-select>
            </el-form-item>
          </div>
        </el-form>

        <el-divider style="margin: 0" />

        <el-form :inline="true"
                 :model="userSelectFilters"
                 class="personnel-select-filters conventional-filter-form user-select-filter-form"
                 role="search"
                 :aria-label="$t('custmat.salesuser.ariaUserSelectLabel')">
          <el-form-item :label="$t('custmat.salesuser.userNo')">
            <el-input v-model="userSelectFilters.userNo"
                      style="width: 240px"
                      clearable
                      :placeholder="$t('custmat.salesuser.pleaseInputUserNo')" />
          </el-form-item>
          <el-form-item :label="$t('custmat.salesuser.userName')">
            <el-input v-model="userSelectFilters.userName"
                      style="width: 240px"
                      clearable
                      :placeholder="$t('custmat.salesuser.pleaseInputUserName')" />
          </el-form-item>
          <el-form-item class="form-button-group">
            <el-button type="primary" @click="handleUserSelectSearch">{{ $t('common.search') }}</el-button>
            <el-button @click="handleUserSelectReset">{{ $t('common.reset') }}</el-button>
          </el-form-item>
        </el-form>

        <el-table :data="userSelectList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="userSelectLoading"
                  class="conventional-table dialog-select-table dialog-user-select-table"
                  height="270"
                  @row-click="handleUserSelectRowClick"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column width="55" align="center">
            <template #default="scope">
              <el-radio :model-value="editForm.salesUserId"
                        :value="String(scope.row.userId)"
                        @click.stop="handleUserSelectRowClick(scope.row)">
                <span></span>
              </el-radio>
            </template>
          </el-table-column>
          <el-table-column prop="departmentName" :label="$t('custmat.salesuser.department')" align="left" min-width="180" />
          <el-table-column prop="userNo" :label="$t('custmat.salesuser.userNo')" align="left" min-width="120" />
          <el-table-column prop="userName" :label="$t('custmat.salesuser.userName')" align="left" min-width="140" />
        </el-table>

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
                       :disabled="!editForm.salesUserId || submitLoading">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </div>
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
import { emptyToNull } from '@/utils/payload'
import {
  GET_SALES_USER_PAGE_API,
  GET_SALES_USER_ENTITY_API,
  INSERT_SALES_USER_API,
  UPDATE_SALES_USER_API,
  DELETE_SALES_USER_API,
  GET_SALES_TYPE_DROP_API,
  GET_USER_PAGE_API
} from '@/config/api/custmat/sales-mgmt/salesuser'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null
let userSelectSearchTimer = null

/** 实体查询/删除接口按 form-urlencoded 提交 */
const FORM_URLENCODED = { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }

const salesUserList = ref([])
const loading = ref(false)
const salesTypeOptions = ref([])

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filters = reactive({
  salesType: '',
  userNo: '',
  userName: ''
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const isEdit = ref(false)
const submitLoading = ref(false)
const editFormRef = ref(null)

const editForm = reactive({
  salesUserId: '',
  salesDeptId: '',
  salesType: '',
  departmentName: '',
  userNo: '',
  userNameCn: ''
})

const formRules = {
  salesType: [
    { required: true, message: () => t('custmat.salesuser.salesTypeRequired'), trigger: 'change' }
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

/** 业务码失败提示：400 视为告警，其余视为错误 */
const showApiError = (res, fallbackKey) => {
  showMessage(res?.message || t(fallbackKey), Number(res?.code) === 400 ? 'warning' : 'error')
}

const resetEditForm = () => {
  Object.assign(editForm, {
    salesUserId: '',
    salesDeptId: '',
    salesType: '',
    departmentName: '',
    userNo: '',
    userNameCn: ''
  })
}

/** 业务类型下拉：按 salesType 去重取 {salesType, salesTypeName} */
const fetchSalesTypeOptions = async () => {
  try {
    const res = await post(GET_SALES_TYPE_DROP_API.GET_SALES_TYPE_DROP, {})

    const seen = new Map()
    for (const item of (Array.isArray(res.data) ? res.data : [])) {
      if (item?.salesType !== undefined && item?.salesType !== null && !seen.has(item.salesType)) {
        seen.set(item.salesType, { salesType: item.salesType, salesTypeName: item.salesTypeName })
      }
    }
    salesTypeOptions.value = Array.from(seen.values())
  } catch (error) {
    salesTypeOptions.value = []

    reportError(error, t('custmat.salesuser.getSalesTypeFailed'))
  }
}

const fetchSalesUserList = async () => {
  loading.value = true
  try {
    const res = await post(GET_SALES_USER_PAGE_API.GET_SALES_USER_PAGE, {
      salesType: filters.salesType,
      userNo: filters.userNo,
      userName: filters.userName,
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize,
      totalCount: pagination.totalCount
    })

    salesUserList.value = res.data || []
    pagination.totalCount = res.totalCount || 0
  } catch (error) {
    salesUserList.value = []

    reportError(error, t('custmat.salesuser.getFailed'))
    salesUserList.value = []
  } finally {
    loading.value = false
  }
}

const fetchUserSelectList = async () => {
  userSelectLoading.value = true
  try {
    const res = await post(GET_USER_PAGE_API.GET_USER_PAGE, {
      userNo: userSelectFilters.userNo,
      userName: userSelectFilters.userName,
      pageIndex: userSelectPagination.pageIndex,
      pageSize: userSelectPagination.pageSize,
      totalCount: userSelectPagination.totalCount
    })

    userSelectList.value = res.data || []
    userSelectPagination.totalCount = res.totalCount || 0
  } catch (error) {
    userSelectList.value = []

    reportError(error, t('custmat.salesuser.getUserFailed'))
  } finally {
    userSelectLoading.value = false
  }
}

const scheduleUserSelectSearch = () => {
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
  userSelectLoading.value = true
  userSelectSearchTimer = setTimeout(() => {
    userSelectPagination.pageIndex = 1
    fetchUserSelectList()
  }, DEBOUNCE_MS)
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchSalesUserList()
  }, DEBOUNCE_MS)
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  Object.assign(filters, {
    salesType: '',
    userNo: '',
    userName: ''
  })
  handleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchSalesUserList()
}

const handlePageChange = () => {
  fetchSalesUserList()
}

const handleUserSelectSearch = () => scheduleUserSelectSearch()

const handleUserSelectReset = () => {
  Object.assign(userSelectFilters, {
    userNo: '',
    userName: ''
  })
  scheduleUserSelectSearch()
}

const handleUserSelectSizeChange = () => {
  userSelectPagination.pageIndex = 1
  fetchUserSelectList()
}

const handleUserSelectPageChange = () => {
  fetchUserSelectList()
}

/** 新增时只能指定一名人员，点击某行即选中该人员 */
const handleUserSelectRowClick = (row) => {
  editForm.salesUserId = String(row.userId)
  editForm.salesDeptId = row.departmentId
  editForm.departmentName = row.departmentName
  editForm.userNo = row.userNo
  editForm.userNameCn = row.userNameCn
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

    if (salesTypeOptions.value.length === 0) await fetchSalesTypeOptions()
    if (!editForm.salesType && salesTypeOptions.value.length) editForm.salesType = salesTypeOptions.value[0].salesType

    await nextTick()
    editFormRef.value?.clearValidate()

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
    if (salesTypeOptions.value.length === 0) await fetchSalesTypeOptions()

    const res = await post(
      GET_SALES_USER_ENTITY_API.GET_SALES_USER_ENTITY,
      new URLSearchParams({ salesUserId: String(row.salesUserId) }),
      FORM_URLENCODED
    )

    if (res.data) {
      const data = Array.isArray(res.data) ? res.data[0] : res.data
      Object.assign(editForm, {
        salesUserId: data.salesUserId ? String(data.salesUserId) : '',
        salesDeptId: data.salesDeptId,
        salesType: data.salesType,
        departmentName: data.departmentName,
        userNo: data.userNo,
        userNameCn: data.userNameCn
      })
      Object.assign(userSelectFilters, {
        userNo: '',
        userName: ''
      })
      Object.assign(userSelectPagination, { pageIndex: 1, pageSize: 20, totalCount: 0 })
    } else {
      showApiError(res, 'custmat.salesuser.getSalesUserDetailFailed')
      dialogVisible.value = false
      return
    }

    await nextTick()
    editFormRef.value?.clearValidate()
    await fetchUserSelectList()
  } catch (error) {
    dialogVisible.value = false

    reportError(error, t('custmat.salesuser.getSalesUserDetailFailed'))
    dialogVisible.value = false
  } finally {
    dialogLoading.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      t('custmat.salesuser.deleteConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }

  try {
    const res = await post(
      DELETE_SALES_USER_API.DELETE_SALES_USER,
      new URLSearchParams({ salesUserId: String(row.salesUserId) }),
      FORM_URLENCODED
    )

    showMessage(res.message || t('custmat.salesuser.deleteSalesUserSuccess'), 'success')
    fetchSalesUserList()
  } catch (error) {
    reportError(error, t('custmat.salesuser.operationFailed'))
  }
}

const handleSave = async () => {
  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid) return

  if (!editForm.salesUserId) {
    showMessage(t('custmat.salesuser.pleaseSelectUser'), 'warning')
    return
  }

  submitLoading.value = true
  try {
    const api = isEdit.value
      ? UPDATE_SALES_USER_API.UPDATE_SALES_USER
      : INSERT_SALES_USER_API.INSERT_SALES_USER
    const res = await post(api, emptyToNull({
      salesUserId: editForm.salesUserId,
      salesDeptId: editForm.salesDeptId,
      salesType: editForm.salesType
    }, formRules, ['salesUserId']))

    showMessage(res.message || (isEdit.value ? t('custmat.salesuser.editSalesUserSuccess') : t('custmat.salesuser.addSalesUserSuccess')), 'success')
    dialogVisible.value = false
    handleSearch()
  } catch (error) {
    reportError(error, t('custmat.salesuser.operationFailed'))
  } finally {
    submitLoading.value = false
  }
}

const handleDialogClose = () => {
  resetEditForm()
  dialogLoading.value = false
  editFormRef.value?.clearValidate()
}

onMounted(async () => {
  await fetchSalesTypeOptions()
  fetchSalesUserList()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
  if (userSelectSearchTimer) clearTimeout(userSelectSearchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.dialog-top-form {
  padding: 4px 0 16px;
}

.dialog-top-row {
  display: flex;
  align-items: flex-start;
  gap: 24px;
}

.dialog-top-row .el-form-item {
  margin-bottom: 0;
}

.dialog-top-row .el-form-item :deep(.el-form-item__label) {
  white-space: nowrap;
}

.user-select-filter-form {
  padding-top: 16px;
}

.dialog-user-select-table {
  margin-bottom: 16px;
}

.dialog-footer-row {
  padding-top: 0;
}

</style>
