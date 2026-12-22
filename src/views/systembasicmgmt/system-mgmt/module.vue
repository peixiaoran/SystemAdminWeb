<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('systembasicmgmt.module.ariaFilterLabel')">
        <el-form-item :label="$t('systembasicmgmt.module.filter.moduleCode')">
          <el-input v-model="filters.moduleCode"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.module.filter.pleaseInputModuleCode')" />
        </el-form-item>
        <el-form-item :label="$t('systembasicmgmt.module.filter.moduleNameCh')">
          <el-input v-model="filters.moduleName"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.module.filter.pleaseInputModuleNameCh')" />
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
            {{ $t('systembasicmgmt.module.addModule') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table :data="moduleList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('systembasicmgmt.index')" width="70" align="center" fixed />
          <el-table-column prop="moduleCode" :label="$t('systembasicmgmt.module.moduleCode')" align="left" min-width="230" />
          <el-table-column prop="moduleNameCn" :label="$t('systembasicmgmt.module.moduleNameCn')" align="left" min-width="280" />
          <el-table-column prop="moduleNameEn" :label="$t('systembasicmgmt.module.moduleNameEn')" align="left" min-width="280" />
          <el-table-column prop="path" :label="$t('systembasicmgmt.module.pagePath')" align="left" min-width="230" />
          <el-table-column prop="moduleIcon" :label="$t('systembasicmgmt.module.moduleIcon')" align="center" min-width="150" />
          <el-table-column :label="$t('systembasicmgmt.operation')" min-width="150" fixed="right" align="center">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)">{{ $t('common.edit') }}</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">{{ $t('common.delete') }}</el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div class="pagination-wrapper">
        <el-pagination v-model:current-page="pagination.pageIndex"
                       v-model:page-size="pagination.pageSize"
                       :page-sizes="[10, 20, 50, 100]"
                       layout="total, sizes, prev, pager, next, jumper"
                       :total="pagination.totalCount"
                       @size-change="handleSizeChange"
                       @current-change="handlePageChange" />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible"
               :title="dialogTitle"
               width="50%"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               @close="handleDialogClose">
      <div v-loading="dialogLoading">
        <el-form :inline="true"
                 :model="editForm"
                 :rules="formRules"
                 ref="editFormRef"
                 label-width="120px"
                 class="dialog-form"
                 role="form"
                 :aria-label="$t('systembasicmgmt.module.ariaEditLabel')">
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.module.moduleCode')" prop="moduleCode">
              <el-input v-model="editForm.moduleCode"
                        style="width:100%"
                        :disabled="editForm.moduleId !== NEW_MODULE_ID"
                        :placeholder="$t('systembasicmgmt.module.pleaseInputModuleCode')" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.module.moduleNameCn')" prop="moduleNameCn">
              <el-input v-model="editForm.moduleNameCn"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.module.pleaseInputModuleNameCn')" />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.module.moduleNameEn')" prop="moduleNameEn">
              <el-input v-model="editForm.moduleNameEn"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.module.pleaseInputModuleNameEn')" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.module.moduleIcon')" prop="moduleIcon">
              <el-input v-model="editForm.moduleIcon"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.module.pleaseInputModuleIcon')" />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.module.sortOrder')" prop="sortOrder">
              <el-input-number v-model="editForm.sortOrder" style="width:100%" :min="1" :precision="0" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.module.pagePath')" prop="path">
              <el-input v-model="editForm.path"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.module.pleaseInputPagePath')" />
            </el-form-item>
          </div>
          <div class="form-row full-width">
            <el-form-item :label="$t('systembasicmgmt.module.remarksCh')" prop="remarkCh">
              <el-input v-model="editForm.remarkCh" style="width:100%" type="textarea" :rows="2" />
            </el-form-item>
          </div>
          <div class="form-row full-width">
            <el-form-item :label="$t('systembasicmgmt.module.remarksEn')" prop="remarkEn">
              <el-input v-model="editForm.remarkEn" style="width:100%" type="textarea" :rows="2" />
            </el-form-item>
          </div>
        </el-form>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSave" :loading="submitLoading">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useI18n } from 'vue-i18n'
import { post, isHandled } from '@/utils/request'
import { emptyToNull } from '@/utils/payload'
import {
  GET_MODULE_PAGES_API,
  GET_MODULE_ENTITY_API,
  INSERT_MODULE_API,
  UPDATE_MODULE_API,
  DELETE_MODULE_API
} from '@/config/api/systembasicmgmt/system-mgmt/module'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

/** 新增时的 moduleId 占位值，提交前据此区分新增/编辑 */
const NEW_MODULE_ID = '0'

const moduleList = ref([])
const loading = ref(false)
const submitLoading = ref(false)
const editFormRef = ref(null)

const pagination = reactive({
  pageIndex: 1,
  pageSize: 10,
  totalCount: 0
})

const filters = reactive({
  moduleCode: '',
  moduleName: ''
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const dialogTitle = ref(t('systembasicmgmt.module.editModule'))

const editForm = reactive({
  moduleId: NEW_MODULE_ID,
  moduleCode: '',
  moduleNameCn: '',
  moduleNameEn: '',
  moduleIcon: '',
  sortOrder: 1,
  level: 1,
  path: '',
  redirect: '',
  remarkCh: '',
  remarkEn: ''
})

const formRules = {
  moduleCode: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputModuleCode'), trigger: 'blur' }
  ],
  moduleNameCn: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputModuleNameCn'), trigger: 'blur' }
  ],
  moduleNameEn: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputModuleNameEn'), trigger: 'blur' }
  ],
  moduleIcon: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputModuleIcon'), trigger: 'blur' }
  ],
  sortOrder: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputSortOrder'), trigger: 'blur' }
  ],
  path: [
    { required: true, message: () => t('systembasicmgmt.module.pleaseInputPagePath'), trigger: 'blur' }
  ]
}

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const fetchModulePages = async () => {
  loading.value = true
  const res = await post(GET_MODULE_PAGES_API.GET_MODULE_PAGES, {
    ...filters,
    pageIndex: pagination.pageIndex,
    pageSize: pagination.pageSize
  })
  if (res?.code === 200) {
    moduleList.value = res.data || []
    pagination.totalCount = res.totalCount || 0
  } else {
    showMessage(res?.message, Number(res?.code) === 400 ? 'warning' : 'error')
  }
  loading.value = false
}

const fetchModuleEntity = async (moduleId) => {
  const formData = new FormData()
  formData.append('moduleId', moduleId)
  const res = await post(GET_MODULE_ENTITY_API.GET_MODULE_ENTITY, formData)
  if (res?.code !== 200) return
  const data = res.data
  Object.assign(editForm, {
    moduleId: data.moduleId,
    moduleCode: data.moduleCode,
    moduleNameCn: data.moduleNameCn,
    moduleNameEn: data.moduleNameEn,
    moduleIcon: data.moduleIcon,
    sortOrder: data.sortOrder,
    level: data.level,
    path: data.path,
    redirect: data.redirect,
    remarkCh: data.remarkCh ?? data.remarksCh ?? '',
    remarkEn: data.remarkEn ?? data.remarksEn ?? ''
  })
}

const insertModule = async () => {
  submitLoading.value = true
  const res = await post(INSERT_MODULE_API.INSERT_MODULE, emptyToNull({ ...editForm }, formRules, ['moduleId']))
  if (isHandled(res)) {
    // 错误已由 request.js 提示，无需再按成功处理
  } else if (res?.code === 200) {
    showMessage(res.message, 'success')
    resetEditForm()
    dialogVisible.value = false
    fetchModulePages()
  } else {
    showMessage(res?.message, Number(res?.code) === 400 ? 'warning' : 'error')
  }
  submitLoading.value = false
}

const updateModule = async () => {
  submitLoading.value = true
  const res = await post(UPDATE_MODULE_API.UPDATE_MODULE, emptyToNull({ ...editForm }, formRules, ['moduleId']))
  if (isHandled(res)) {
    // 错误已由 request.js 提示，无需再按成功处理
  } else if (res?.code === 200) {
    showMessage(res.message, 'success')
    resetEditForm()
    dialogVisible.value = false
    fetchModulePages()
  } else {
    showMessage(res?.message, Number(res?.code) === 400 ? 'warning' : 'error')
  }
  submitLoading.value = false
}

const deleteModule = async (moduleId) => {
  if (isNaN(moduleId)) {
    showMessage(t('systembasicmgmt.invalidId'))
    return
  }
  const formData = new FormData()
  formData.append('moduleId', moduleId)
  const res = await post(DELETE_MODULE_API.DELETE_MODULE, formData)
  if (isHandled(res)) {
    // 错误已由 request.js 提示，无需再按成功处理
  } else if (res?.code === 200) {
    showMessage(res.message, 'success')
    if (moduleList.value.length === 1 && pagination.pageIndex > 1) {
      pagination.pageIndex -= 1
    }
    fetchModulePages()
  } else {
    showMessage(res?.message, Number(res?.code) === 400 ? 'warning' : 'error')
  }
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchModulePages()
  }, DEBOUNCE_MS)
}

const resetEditForm = () => {
  Object.assign(editForm, {
    moduleId: NEW_MODULE_ID,
    moduleCode: '',
    moduleNameCn: '',
    moduleNameEn: '',
    moduleIcon: '',
    sortOrder: 1,
    path: '',
    redirect: '',
    remarkCh: '',
    remarkEn: ''
  })
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  filters.moduleCode = ''
  filters.moduleName = ''
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchModulePages()
}

const handlePageChange = () => {
  fetchModulePages()
}

const handleAdd = () => {
  resetEditForm()
  dialogTitle.value = t('systembasicmgmt.module.addModule')
  dialogVisible.value = true
  nextTick(() => editFormRef.value?.clearValidate())
}

const handleEdit = async (row) => {
  resetEditForm()
  dialogTitle.value = t('systembasicmgmt.module.editModule')
  dialogVisible.value = true
  dialogLoading.value = true
  await fetchModuleEntity(row.moduleId)
  // 数据就绪后再清校验、收起遮罩，避免请求期间短暂显示必填红字
  nextTick(() => {
    editFormRef.value?.clearValidate()
    dialogLoading.value = false
  })
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      t('systembasicmgmt.module.deleteConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  await deleteModule(row.moduleId)
}

const handleSave = async () => {
  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid) return
  if (editForm.moduleId === NEW_MODULE_ID) {
    await insertModule()
  } else {
    await updateModule()
  }
}

const handleDialogClose = () => {
  resetEditForm()
  dialogLoading.value = false
  editFormRef.value?.clearValidate()
}

onMounted(() => {
  fetchModulePages()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';
</style>
