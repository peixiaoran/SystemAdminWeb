<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" :model="filters" class="conventional-filter-form" role="search" :aria-label="$t('systembasicmgmt.role.ariaFilterLabel')">
        <el-form-item :label="$t('systembasicmgmt.role.roleCode')">
          <el-input v-model="filters.roleCode"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.role.pleaseInputRoleCode')" />
        </el-form-item>
        <el-form-item :label="$t('systembasicmgmt.role.roleName')">
          <el-input v-model="filters.roleName"
                    style="width: 220px"
                    :placeholder="$t('systembasicmgmt.role.pleaseInputRoleName')" />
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
            {{ $t('systembasicmgmt.role.addRole') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table :data="roleList"
                  border
                  stripe
                  :header-cell-style="{ background: '#f5f7fa' }"
                  v-loading="loading"
                  class="conventional-table"
                  :empty-text="$t('common.noData')"
                  >
          <el-table-column type="index" :label="$t('systembasicmgmt.index')" width="70" align="center" fixed />
          <el-table-column prop="roleCode" :label="$t('systembasicmgmt.role.roleCode')" align="left" min-width="140" />
          <el-table-column prop="roleNameCn" :label="$t('systembasicmgmt.role.roleNameCn')" align="left" min-width="200" />
          <el-table-column prop="roleNameEn" :label="$t('systembasicmgmt.role.roleNameEn')" align="left" min-width="200" />
          <el-table-column :label="$t('systembasicmgmt.operation')" min-width="340" fixed="right" align="center">
            <template #default="scope">
              <el-button size="small" @click="handleEdit(scope.row)">{{ $t('common.edit') }}</el-button>
              <el-button size="small" @click="handleConfigPermission(scope.row)">{{ $t('systembasicmgmt.role.configModuleMenu') }}</el-button>
              <el-button size="small" @click="handleConfigFormVerify(scope.row)">{{ $t('systembasicmgmt.role.configFormVerify') }}</el-button>
              <el-button size="small" type="danger" @click="handleDelete(scope.row)">{{ $t('common.delete') }}</el-button>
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
               :title="dialogTitle"
               width="50%"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               @close="handleDialogClose">
      <div v-loading="dialogLoading">
        <el-form :model="editForm"
                 :rules="formRules"
                 ref="editFormRef"
                 label-width="100px"
                 class="dialog-form"
                 role="form"
                 :aria-label="$t('systembasicmgmt.role.ariaEditLabel')">
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.role.roleCode')" prop="roleCode">
              <el-input v-model="editForm.roleCode"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.role.pleaseInputRoleCode')" />
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.role.roleNameCn')" prop="roleNameCn">
              <el-input v-model="editForm.roleNameCn"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.role.pleaseInputRoleNameCn')" />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('systembasicmgmt.role.roleNameEn')" prop="roleNameEn">
              <el-input v-model="editForm.roleNameEn"
                        style="width:100%"
                        :placeholder="$t('systembasicmgmt.role.pleaseInputRoleNameEn')" />
            </el-form-item>
            <!-- 占位项：保持与上方两列布局对齐 -->
            <el-form-item />
          </div>
          <div class="form-row full-width">
            <el-form-item :label="$t('systembasicmgmt.role.description')">
              <el-input v-model="editForm.description" type="textarea" :rows="3" style="width:100%" />
            </el-form-item>
          </div>
          <!-- 是否启用：按企业标准化需求去掉该字段的前端功能（不展示/不允许编辑） -->
        </el-form>
      </div>
      <template #footer>
        <el-button @click="dialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="handleSave" :loading="submitLoading">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="configDialogVisible"
               :title="$t('systembasicmgmt.role.configModuleMenu')"
               width="60%"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               @close="handleConfigDialogClose">
      <div v-loading="configLoading">
        <div class="role-name-display">
          <strong>{{ $t('systembasicmgmt.role.currentRole') }}: {{ currentRoleName }}</strong>
        </div>
        <div class="config-container">
          <div class="module-section">
            <div class="section-title">{{ $t('systembasicmgmt.role.moduleTitle') }}</div>
            <div class="module-list">
              <div v-for="item in moduleList"
                   :key="item.moduleId"
                   class="module-item">
                <el-checkbox :model-value="item.isChecked"
                             @change="checked => handleModuleCheckChange(item, checked)" />
                <span class="module-name"
                      :class="{ 'is-active': item.moduleId === selectedModuleId }"
                      @click="handleSelectModule(item)">
                  {{ item.moduleName }}
                </span>
              </div>
            </div>
          </div>

          <div class="menu-tree-section">
            <div class="menu-section-header">
              <div class="section-title">{{ $t('systembasicmgmt.role.menuTitle') }}</div>
              <el-checkbox :model-value="allMenusChecked"
                           :indeterminate="allMenusIndeterminate"
                           :disabled="!activeModuleChecked || activeLeafMenuIds.length === 0"
                           @change="handleToggleAllMenus">
                {{ $t('systembasicmgmt.role.selectAll') }}
              </el-checkbox>
            </div>
            <div v-if="selectedModuleId"
                 class="menu-tree-wrapper"
                 :class="{ 'is-disabled': !activeModuleChecked }">
              <div v-if="!activeModuleChecked" class="menu-disabled-tip">
                {{ $t('systembasicmgmt.role.checkModuleFirst') }}
              </div>
              <el-tree :key="selectedModuleId"
                       ref="menuTreeRef"
                       :data="activeMenuTree"
                       show-checkbox
                       node-key="menuId"
                       :props="MENU_TREE_PROPS"
                       :default-checked-keys="defaultCheckedMenuKeys"
                       :check-strictly="false"
                       check-on-click-node
                       @check="syncActiveMenuSelection" />
              <div v-if="activeMenuTree.length === 0" class="menu-empty-tip">
                {{ $t('common.noData') }}
              </div>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="configDialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="savePermissionConfig" :loading="configSubmitting">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="verifyDialogVisible"
               :title="$t('systembasicmgmt.role.configFormVerify')"
               width="480px"
               :close-on-click-modal="false"
               :append-to-body="true"
               :lock-scroll="true"
               @close="handleVerifyDialogClose">
      <div v-loading="verifyLoading">
        <div class="role-name-display">
          <strong>{{ $t('systembasicmgmt.role.currentRole') }}: {{ currentRoleName }}</strong>
        </div>
        <div class="verify-container">
          <div class="menu-section-header">
            <div class="section-title">{{ $t('systembasicmgmt.role.formVerifyTitle') }}</div>
            <el-checkbox :model-value="allFormTypesChecked"
                         :indeterminate="allFormTypesIndeterminate"
                         :disabled="verifyLeafFormTypeIds.length === 0"
                         @change="handleToggleAllFormTypes">
              {{ $t('systembasicmgmt.role.selectAll') }}
            </el-checkbox>
          </div>
          <div v-if="verifyFormGroupList.length > 0" class="verify-tree-wrapper">
            <el-tree :key="verifyTreeKey"
                     ref="verifyTreeRef"
                     :data="verifyFormGroupList"
                     show-checkbox
                     node-key="nodeKey"
                     :props="VERIFY_TREE_PROPS"
                     :default-checked-keys="verifyDefaultCheckedKeys"
                     :check-strictly="false"
                     check-on-click-node
                     @check="syncVerifySelection" />
          </div>
          <div v-else class="menu-empty-tip">
            {{ $t('common.noData') }}
          </div>
          <div class="verify-hint">{{ $t('systembasicmgmt.role.formVerifyHint') }}</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="verifyDialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" @click="saveFormVerifyConfig" :loading="verifySubmitting">{{ $t('common.confirm') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onUnmounted, nextTick, computed } from 'vue'
import { ElMessageBox } from 'element-plus'
import { ElMessage } from '@/utils/message'
import { useI18n } from 'vue-i18n'
import { post } from '@/utils/request'
import { emptyToNull } from '@/utils/payload'
import {
  GET_ROLE_PAGES_API,
  GET_ROLE_ENTITY_API,
  INSERT_ROLE_API,
  UPDATE_ROLE_API,
  DELETE_ROLE_API,
  GET_ROLE_PERMISSION_CONFIG_API,
  UPDATE_ROLE_PERMISSION_CONFIG_API,
  GET_ROLE_FORM_VERIFY_CONFIG_API,
  UPDATE_ROLE_FORM_VERIFY_CONFIG_API
} from '@/config/api/systembasicmgmt/system-mgmt/role'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let searchTimer = null

const MENU_TREE_PROPS = { label: 'menuName', children: 'menuChildren' }
const VERIFY_TREE_PROPS = { label: 'label', children: 'children' }

const roleList = ref([])
const loading = ref(false)
const submitLoading = ref(false)
const editFormRef = ref(null)

const pagination = reactive({
  pageIndex: 1,
  pageSize: 20,
  totalCount: 0
})

const filters = reactive({
  roleCode: '',
  roleName: ''
})

const dialogVisible = ref(false)
const dialogLoading = ref(false)
const dialogTitle = ref(t('systembasicmgmt.role.editRole'))

const editForm = reactive({
  roleId: '',
  roleCode: '',
  roleNameCn: '',
  roleNameEn: '',
  description: '',
  // 是否启用：前端不提供编辑能力，仍保留字段用于兼容后端（新增默认启用、编辑沿用原值）
  isEnabled: 1
})

const formRules = {
  roleCode: [
    { required: true, message: () => t('systembasicmgmt.role.pleaseInputRoleCode'), trigger: 'blur' }
  ],
  roleNameCn: [
    { required: true, message: () => t('systembasicmgmt.role.pleaseInputRoleNameCn'), trigger: 'blur' }
  ],
  roleNameEn: [
    { required: true, message: () => t('systembasicmgmt.role.pleaseInputRoleNameEn'), trigger: 'blur' }
  ]
}

const configDialogVisible = ref(false)
const configLoading = ref(false)
const configSubmitting = ref(false)
const currentRoleId = ref('')
const currentRoleName = ref('')
const moduleList = ref([])
const selectedModuleId = ref('')
const menuTreeRef = ref(null)
// moduleId -> 该模块下已选中的叶子菜单Id数组
const menuCheckedLeafMap = reactive({})

const defaultCheckedMenuKeys = ref([])

const activeModule = computed(() => moduleList.value.find(item => item.moduleId === selectedModuleId.value) || null)
const activeModuleChecked = computed(() => !!activeModule.value?.isChecked)
const activeMenuTree = computed(() => activeModule.value?.menuChildren || [])
const activeLeafMenuIds = computed(() => collectLeafMenuIds(activeMenuTree.value))
const activeCheckedLeafIds = computed(() => {
  const leafIdSet = new Set(activeLeafMenuIds.value)
  return (menuCheckedLeafMap[selectedModuleId.value] || []).filter(menuId => leafIdSet.has(menuId))
})
const allMenusChecked = computed(() => activeLeafMenuIds.value.length > 0 && activeCheckedLeafIds.value.length === activeLeafMenuIds.value.length)
const allMenusIndeterminate = computed(() => activeCheckedLeafIds.value.length > 0 && activeCheckedLeafIds.value.length < activeLeafMenuIds.value.length)

const verifyDialogVisible = ref(false)
const verifyLoading = ref(false)
const verifySubmitting = ref(false)
const verifyTreeRef = ref(null)
const verifyFormGroupList = ref([])
const verifyDefaultCheckedKeys = ref([])
const verifyCheckedFormTypeIds = ref([])
const verifyTreeKey = ref(0)

const verifyLeafFormTypeIds = computed(() =>
  verifyFormGroupList.value.flatMap(group => (group.children || []).map(child => child.formTypeId))
)
const verifyLeafFormTypeKeys = computed(() =>
  verifyFormGroupList.value.flatMap(group => (group.children || []).map(child => child.nodeKey))
)
const allFormTypesChecked = computed(() =>
  verifyLeafFormTypeIds.value.length > 0 && verifyCheckedFormTypeIds.value.length === verifyLeafFormTypeIds.value.length
)
const allFormTypesIndeterminate = computed(() =>
  verifyCheckedFormTypeIds.value.length > 0 && verifyCheckedFormTypeIds.value.length < verifyLeafFormTypeIds.value.length
)

const showMessage = (message, type = 'error') => {
  ElMessage({ message, type, plain: true, showClose: true })
}

const fetchRolePages = async () => {
  loading.value = true
  try {
    const res = await post(GET_ROLE_PAGES_API.GET_ROLE_PAGES, {
      ...filters,
      pageIndex: pagination.pageIndex,
      pageSize: pagination.pageSize
    })

    roleList.value = res?.data || []
    pagination.totalCount = res?.totalCount || 0
  } finally {
    loading.value = false
  }
}

const fetchRoleEntity = async (roleId) => {
  const formData = new FormData()
  formData.append('roleId', roleId)
  const res = await post(GET_ROLE_ENTITY_API.GET_ROLE_ENTITY, formData)

  Object.assign(editForm, {
    roleId: res.data.roleId,
    roleCode: res.data.roleCode || '',
    roleNameCn: res.data.roleNameCn || '',
    roleNameEn: res.data.roleNameEn || '',
    description: res.data.description || '',
    isEnabled: res.data.isEnabled
  })
}

const insertRole = async () => {
  submitLoading.value = true
  try {
    const res = await post(INSERT_ROLE_API.INSERT_ROLE, emptyToNull({
      roleId: '',
      roleCode: editForm.roleCode,
      roleNameCn: editForm.roleNameCn,
      roleNameEn: editForm.roleNameEn,
      description: editForm.description,
      isEnabled: 1 // 前端不提供“是否启用”开关：新增默认启用
    }, formRules, ['roleId']))

    showMessage(res.message, 'success')
    resetEditForm()
    dialogVisible.value = false
    fetchRolePages()
  } finally {
    submitLoading.value = false
  }
}

const updateRole = async () => {
  submitLoading.value = true
  try {
    const res = await post(UPDATE_ROLE_API.UPDATE_ROLE, emptyToNull({
      roleId: editForm.roleId,
      roleCode: editForm.roleCode,
      roleNameCn: editForm.roleNameCn,
      roleNameEn: editForm.roleNameEn,
      description: editForm.description,
      isEnabled: editForm.isEnabled // 前端不提供“是否启用”开关：编辑时沿用后端原值，避免无意变更
    }, formRules, ['roleId']))

    showMessage(res.message, 'success')
    resetEditForm()
    dialogVisible.value = false
    fetchRolePages()
  } finally {
    submitLoading.value = false
  }
}

const deleteRole = async (roleId) => {
  if (isNaN(roleId)) {
    showMessage(t('systembasicmgmt.invalidId'))
    return
  }
  const formData = new FormData()
  formData.append('roleId', roleId)
  const res = await post(DELETE_ROLE_API.DELETE_ROLE, formData)

  showMessage(res.message, 'success')
  if (roleList.value.length === 1 && pagination.pageIndex > 1) {
    pagination.pageIndex -= 1
  }
  fetchRolePages()
}

const scheduleSearch = () => {
  if (searchTimer) clearTimeout(searchTimer)
  loading.value = true
  searchTimer = setTimeout(() => {
    pagination.pageIndex = 1
    fetchRolePages()
  }, DEBOUNCE_MS)
}

const resetEditForm = () => {
  Object.assign(editForm, {
    roleId: '',
    roleCode: '',
    roleNameCn: '',
    roleNameEn: '',
    description: '',
    isEnabled: 1
  })
}

const handleSearch = () => scheduleSearch()

const handleReset = () => {
  filters.roleCode = ''
  filters.roleName = ''
  scheduleSearch()
}

const handleSizeChange = () => {
  pagination.pageIndex = 1
  fetchRolePages()
}

const handlePageChange = () => {
  fetchRolePages()
}

const handleAdd = () => {
  resetEditForm()
  dialogTitle.value = t('systembasicmgmt.role.addRole')
  dialogVisible.value = true
  nextTick(() => editFormRef.value?.clearValidate())
}

const handleEdit = async (row) => {
  resetEditForm()
  dialogTitle.value = t('systembasicmgmt.role.editRole')
  dialogVisible.value = true
  dialogLoading.value = true
  try {
    await fetchRoleEntity(row.roleId)
    // 数据就绪后再清校验、收起遮罩，避免请求期间短暂显示必填红字
    nextTick(() => {
      editFormRef.value?.clearValidate()
      dialogLoading.value = false
    })
  } finally {
    dialogLoading.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(
      t('systembasicmgmt.role.deleteConfirm'),
      t('common.tip'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  await deleteRole(row.roleId)
}

const handleSave = async () => {
  const valid = await editFormRef.value?.validate().catch(() => false)
  if (!valid) return
  if (editForm.roleId) {
    await updateRole()
  } else {
    await insertRole()
  }
}

const handleDialogClose = () => {
  resetEditForm()
  dialogLoading.value = false
  editFormRef.value?.clearValidate()
}

/** 只返回叶子节点的 ID，确保 el-tree 正确显示半选中状态 */
const collectCheckedLeafMenuIds = (menuList) => {
  let checkedIds = []
  menuList.forEach(menu => {
    const hasChildren = menu.menuChildren && menu.menuChildren.length > 0
    if (menu.isChecked && !hasChildren) {
      checkedIds.push(menu.menuId)
    }
    if (hasChildren) {
      checkedIds = checkedIds.concat(collectCheckedLeafMenuIds(menu.menuChildren))
    }
  })
  return checkedIds
}

const collectLeafMenuIds = (menuList) => {
  let leafIds = []
  menuList.forEach(menu => {
    const children = menu.menuChildren || []
    if (children.length > 0) {
      leafIds = leafIds.concat(collectLeafMenuIds(children))
    } else {
      leafIds.push(menu.menuId)
    }
  })
  return leafIds
}

/** 返回已选叶子菜单及其所有祖先菜单 ID（对应 el-tree 的选中 + 半选中节点） */
const collectSelectedMenuIds = (menuList, checkedLeafIds) => {
  const leafSet = new Set(checkedLeafIds)
  const selectedIds = []
  const walk = (menus) => {
    let hasSelected = false
    menus.forEach(menu => {
      const children = menu.menuChildren || []
      const childSelected = children.length > 0 ? walk(children) : leafSet.has(menu.menuId)
      if (childSelected) {
        selectedIds.push(menu.menuId)
        hasSelected = true
      }
    })
    return hasSelected
  }
  walk(menuList)
  return selectedIds
}

const resetConfigState = () => {
  moduleList.value = []
  selectedModuleId.value = ''
  defaultCheckedMenuKeys.value = []
  Object.keys(menuCheckedLeafMap).forEach(key => delete menuCheckedLeafMap[key])
}

const syncActiveMenuSelection = () => {
  if (!selectedModuleId.value || !menuTreeRef.value) return
  const checkedLeafNodes = menuTreeRef.value.getCheckedNodes(true) || []
  menuCheckedLeafMap[selectedModuleId.value] = checkedLeafNodes.map(node => node.menuId)
}

const handleToggleAllMenus = (checked) => {
  if (!selectedModuleId.value) return
  const leafIds = checked ? [...activeLeafMenuIds.value] : []
  menuCheckedLeafMap[selectedModuleId.value] = leafIds
  menuTreeRef.value?.setCheckedKeys(leafIds)
}

const fetchPermissionConfig = async (roleId) => {
  configLoading.value = true
  try {
    const res = await post(GET_ROLE_PERMISSION_CONFIG_API.GET_ROLE_PERMISSION_CONFIG, { roleId })

    moduleList.value = res.data || []
    moduleList.value.forEach(module => {
      menuCheckedLeafMap[module.moduleId] = collectCheckedLeafMenuIds(module.menuChildren || [])
    })
    const firstModule = moduleList.value[0]
    if (firstModule) {
      selectedModuleId.value = firstModule.moduleId
      defaultCheckedMenuKeys.value = [...(menuCheckedLeafMap[firstModule.moduleId] || [])]
    }
  } finally {
    configLoading.value = false
  }
}

const handleConfigPermission = async (row) => {
  resetConfigState()
  currentRoleId.value = row.roleId
  currentRoleName.value = row.roleNameCn || row.roleName || ''
  configDialogVisible.value = true
  await fetchPermissionConfig(row.roleId)
}

const handleModuleCheckChange = (module, checked) => {
  module.isChecked = checked
}

const handleSelectModule = (module) => {
  if (module.moduleId === selectedModuleId.value) return
  syncActiveMenuSelection()
  selectedModuleId.value = module.moduleId
  defaultCheckedMenuKeys.value = [...(menuCheckedLeafMap[module.moduleId] || [])]
}

const savePermissionConfig = async () => {
  syncActiveMenuSelection()
  const selectedModuleIds = moduleList.value
    .filter(module => module.isChecked)
    .map(module => module.moduleId)

  const selectedMenuIds = []
  moduleList.value.forEach(module => {
    if (!module.isChecked) return
    const leafIds = menuCheckedLeafMap[module.moduleId] || []
    selectedMenuIds.push(...collectSelectedMenuIds(module.menuChildren || [], leafIds))
  })

  configSubmitting.value = true
  const res = await post(UPDATE_ROLE_PERMISSION_CONFIG_API.UPDATE_ROLE_PERMISSION_CONFIG, {
    roleId: currentRoleId.value,
    selectedModuleIds,
    selectedMenuIds
  })
  configSubmitting.value = false

  configDialogVisible.value = false
  showMessage(res?.message || t('systembasicmgmt.role.configSaveSuccess'), 'success')
}

const handleConfigDialogClose = () => {
  resetConfigState()
  currentRoleId.value = ''
  currentRoleName.value = ''
  configLoading.value = false
  configSubmitting.value = false
}

const resetVerifyState = () => {
  verifyFormGroupList.value = []
  verifyDefaultCheckedKeys.value = []
  verifyCheckedFormTypeIds.value = []
}

const syncVerifySelection = () => {
  const checkedNodes = verifyTreeRef.value?.getCheckedNodes(true) || []
  verifyCheckedFormTypeIds.value = checkedNodes
    .filter(node => node.nodeType === 'type')
    .map(node => node.formTypeId)
}

const handleToggleAllFormTypes = (checked) => {
  verifyTreeRef.value?.setCheckedKeys(checked ? verifyLeafFormTypeKeys.value : [])
  verifyCheckedFormTypeIds.value = checked ? [...verifyLeafFormTypeIds.value] : []
}

const fetchFormVerifyConfig = async (roleId) => {
  verifyLoading.value = true
  try {
    const res = await post(GET_ROLE_FORM_VERIFY_CONFIG_API.GET_ROLE_FORM_VERIFY_CONFIG, { roleId })
    const groups = Array.isArray(res.data) ? res.data : []
    verifyFormGroupList.value = groups
      .map(group => ({
        nodeKey: `group-${group.formGroupId}`,
        nodeType: 'group',
        label: group.formGroupName,
        formGroupId: group.formGroupId,
        children: (group.formTypeChildren || []).map(type => ({
          nodeKey: `type-${type.formTypeId}`,
          nodeType: 'type',
          label: type.formTypeName,
          formTypeId: type.formTypeId,
          isChecked: !!type.isChecked
        }))
      }))
      .filter(group => group.children.length > 0)

    const checkedChildren = verifyFormGroupList.value
      .flatMap(group => group.children)
      .filter(child => child.isChecked)
    verifyCheckedFormTypeIds.value = checkedChildren.map(child => child.formTypeId)
    verifyDefaultCheckedKeys.value = checkedChildren.map(child => child.nodeKey)
    verifyTreeKey.value += 1
  } finally {
    verifyLoading.value = false
  }
}

const handleConfigFormVerify = async (row) => {
  resetVerifyState()
  currentRoleId.value = row.roleId
  currentRoleName.value = row.roleNameCn || row.roleName || ''
  verifyDialogVisible.value = true
  await fetchFormVerifyConfig(row.roleId)
}

const saveFormVerifyConfig = async () => {
  syncVerifySelection()
  verifySubmitting.value = true
  try {
    const res = await post(UPDATE_ROLE_FORM_VERIFY_CONFIG_API.UPDATE_ROLE_FORM_VERIFY_CONFIG, {
      roleId: currentRoleId.value,
      selectedFormTypeIds: verifyCheckedFormTypeIds.value
    })
    verifyDialogVisible.value = false
    showMessage(res?.message || t('systembasicmgmt.role.configSaveSuccess'), 'success')
  } finally {
    verifySubmitting.value = false
  }
}

const handleVerifyDialogClose = () => {
  resetVerifyState()
  currentRoleId.value = ''
  currentRoleName.value = ''
  verifyLoading.value = false
  verifySubmitting.value = false
}

onMounted(() => {
  fetchRolePages()
})

onUnmounted(() => {
  if (searchTimer) clearTimeout(searchTimer)
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.role-name-display {
  margin-bottom: 15px;
  padding: 15px;
  background-color: #f5f7fa;
  border-radius: 4px;
  border-left: 4px solid #409eff;
}

.role-name-display strong {
  color: #303133;
  font-size: 14px;
}

.config-container {
  display: flex;
  gap: 15px;
  height: 400px;
  max-height: 400px;
}

.module-section {
  flex: 0 0 220px;
  padding: 15px;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.module-list {
  flex: 1;
  overflow-y: auto;
}

.module-item {
  display: flex;
  align-items: center;
  gap: 8px;
  height: 32px;
}

.module-name {
  flex: 1;
  cursor: pointer;
  color: #606266;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  padding: 0 6px;
  border-radius: 4px;
}

.module-name:hover {
  color: #409eff;
}

.module-name.is-active {
  color: #409eff;
  font-weight: 600;
  background-color: #ecf5ff;
}

.menu-tree-section {
  flex: 1;
  padding: 15px;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  min-width: 0;
}

.menu-section-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #409eff;
}

.menu-section-header .section-title {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.menu-tree-wrapper {
  position: relative;
  flex: 1;
  overflow-y: auto;
}

.menu-tree-wrapper.is-disabled .el-tree {
  opacity: 0.5;
  pointer-events: none;
}

.menu-tree-wrapper :deep(.el-tree) {
  background-color: transparent;
}

.menu-tree-wrapper :deep(.el-tree-node__content) {
  height: 32px;
  line-height: 32px;
}

.menu-disabled-tip {
  position: absolute;
  top: 8px;
  left: 0;
  right: 0;
  z-index: 1;
  text-align: center;
  font-size: 12px;
  color: #909399;
}

.menu-empty-tip {
  text-align: center;
  color: #909399;
  font-size: 13px;
  padding-top: 12px;
}

.section-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-bottom: 8px;
  border-bottom: 2px solid #409eff;
}

.verify-container {
  padding: 15px;
  background-color: #fafafa;
  border-radius: 6px;
  border: 1px solid #e4e7ed;
  display: flex;
  flex-direction: column;
  height: 400px;
  box-sizing: border-box;
}

.verify-tree-wrapper {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
}

.verify-tree-wrapper :deep(.el-tree) {
  background-color: transparent;
}

.verify-tree-wrapper :deep(.el-tree-node__content) {
  height: 32px;
  line-height: 32px;
}

.verify-hint {
  margin-top: 10px;
  font-size: 12px;
  line-height: 1.5;
  color: #909399;
}
</style>
