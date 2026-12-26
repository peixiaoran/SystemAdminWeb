<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :model="searchForm" :inline="true" class="conventional-filter-form" role="search" :aria-label="$t('formbusiness.workflowstep.ariaFilterLabel')">
        <el-form-item :label="$t('formbusiness.workflowstep.formGroupName')">
          <el-select
            v-model="searchForm.formGroupId"
            filterable
            style="width: 220px"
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
        <el-form-item :label="$t('formbusiness.workflowstep.formTypeName')">
          <el-select
            v-model="searchForm.formTypeId"
            filterable
            style="width: 220px"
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
        <el-form-item class="form-right-button">
          <el-button type="primary" @click="openAddStepDialog">
            {{ $t('formbusiness.workflowstep.addStep') }}
          </el-button>
        </el-form-item>
      </el-form>

      <div class="table-container">
        <el-table
          :data="workflowStepList"
          border
          stripe
          class="conventional-table"
          :header-cell-style="{ background: '#f5f7fa' }"
          v-loading="loading"
          row-key="stepId"
        :empty-text="$t('common.noData')"
        >
          <el-table-column type="index" :label="$t('formbusiness.workflowstep.index')" width="80" align="center" fixed />
          <el-table-column prop="stepNameCn" :label="$t('formbusiness.workflowstep.stepNameCn')" min-width="170" show-overflow-tooltip />
          <el-table-column prop="stepNameEn" :label="$t('formbusiness.workflowstep.stepNameEn')" min-width="240" show-overflow-tooltip />
          <el-table-column :label="$t('formbusiness.workflowstep.assignmentName')" min-width="164" align="center">
            <template #default="{ row }">
              <el-tag
                effect="dark"
                :class="{ 'org-function-tag': (row.assignment || row.assignmentCode) === 'OrgFunction' }"
                :type="getAssignmentTagType(row.assignment || row.assignmentCode)"
              >
                {{ row.assignmentName}}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="$t('formbusiness.workflowstep.isStartStep')" width="130" align="center">
            <template #default="{ row }">
              {{ Number(row.isStartStep) === 1 ? $t('common.yes') : $t('common.no') }}
            </template>
          </el-table-column>
          <el-table-column prop="sortOrder" :label="$t('formbusiness.workflowstep.sortOrder')" width="100" align="center" />
          <el-table-column :label="$t('formbusiness.workflowstep.operation')" width="350" align="center" fixed="right">
            <template #default="{ row }">
              <el-button type="primary" size="small" plain @click="handleEditStep(row)">
                {{ $t('formbusiness.workflowstep.editStep') }}
              </el-button>
              <el-button type="warning" size="small" plain @click="handleEditFieldPermission(row)">
                {{ $t('formbusiness.workflowstep.editFieldPermission') }}
              </el-button>
              <el-button type="danger" size="small" @click="handleDeleteStep(row)">
                {{ $t('formbusiness.workflowstep.deleteStep') }}
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </el-card>

    <el-dialog
      v-model="addStepDialogVisible"
      :title="isEditMode ? $t('common.edit') : $t('formbusiness.workflowstep.addStep')"
      width="970px"
      :close-on-click-modal="false"
      :append-to-body="true"
      @closed="handleAddStepDialogClose"
      draggable
    >
      <div v-loading="addStepDialogLoading">
        <el-form
          ref="addStepFormRef"
          :model="addStepForm"
          :rules="addStepRules"
          :inline="true"
          label-width="120px"
          class="dialog-form add-step-form"
        >
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.workflowstep.formGroupName')" prop="formGroupId">
              <el-select
                v-model="addStepForm.formGroupId"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectFormGroup')"
                filterable
                style="width: 100%"
                @change="onAddStepFormGroupChange"
              >
                <el-option
                  v-for="item in formGroupOptions"
                  :key="item.formGroupId"
                  :label="item.formGroupName"
                  :value="item.formGroupId"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.formTypeName')" prop="formTypeId">
              <el-select
                v-model="addStepForm.formTypeId"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectFormType')"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="item in dialogFormTypeOptions"
                  :key="item.formTypeId"
                  :label="item.formTypeName"
                  :value="item.formTypeId"
                />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.workflowstep.stepNameCn')" prop="stepNameCn">
              <el-input
                v-model="addStepForm.stepNameCn"
                :placeholder="$t('formbusiness.workflowstep.pleaseInputStepNameCn')"
                clearable
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.stepNameEn')" prop="stepNameEn">
              <el-input
                v-model="addStepForm.stepNameEn"
                :placeholder="$t('formbusiness.workflowstep.pleaseInputStepNameEn')"
                clearable
                style="width: 100%"
              />
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.workflowstep.assignmentRule')" prop="assignmentCode">
              <el-select
                v-model="addStepForm.assignmentCode"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectAssignment')"
                filterable
                style="width: 100%"
                @change="onAssignmentChange"
              >
                <el-option
                  v-for="item in assignmentOptions"
                  :key="item.assignmentCode"
                  :label="item.assignmentName"
                  :value="item.assignmentCode"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.reviewMode')" prop="reviewModeCode">
              <el-select
                v-model="addStepForm.reviewModeCode"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectReviewMode')"
                filterable
                :disabled="isReviewOnlyAssignment(addStepForm.assignmentCode)"
                @change="onReviewModeChange"
                style="width: 100%"
              >
                <el-option
                  v-for="item in visibleReviewModeOptions"
                  :key="item.reviewModeCode"
                  :label="item.reviewModeName"
                  :value="item.reviewModeCode"
                />
              </el-select>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.workflowstep.isStartStep')" prop="isStartStep">
              <el-radio-group v-model="addStepForm.isStartStep">
                <el-radio :value="1">{{ $t('common.yes') }}</el-radio>
                <el-radio :value="0">{{ $t('common.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.isReminderEnabled')" prop="isReminderEnabled">
              <el-radio-group v-model="addStepForm.isReminderEnabled">
                <el-radio :value="1">{{ $t('common.yes') }}</el-radio>
                <el-radio :value="0">{{ $t('common.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </div>
          <div class="form-row">
            <el-form-item :label="$t('formbusiness.workflowstep.reminderIntervalMinutes')" prop="reminderIntervalMinutes">
              <el-input-number
                v-model="addStepForm.reminderIntervalMinutes"
                :min="0"
                :max="9999"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.sortOrder')" prop="sortOrder">
              <el-input-number
                v-model="addStepForm.sortOrder"
                :min="0"
                :max="9999"
                style="width: 100%"
              />
            </el-form-item>
          </div>
          <el-divider class="assignment-divider" />
          <!-- 根据 Assignment 显示对应配置 item（仅非发起步骤时展示） -->
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'Org'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.departmentLevel')" prop="stepOrgUpsert.deptLeaveId">
              <el-select
                v-model="addStepForm.stepOrgUpsert.deptLeaveId"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectDepartmentLevel')"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="item in departmentLevelOptions"
                  :key="item.departmentLevelId"
                  :label="item.departmentLevelName"
                  :value="item.departmentLevelId"
                />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.position')" prop="stepOrgUpsert.positionId">
              <el-select
                v-model="addStepForm.stepOrgUpsert.positionId"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectPosition')"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="item in userPositionOptions"
                  :key="item.positionId"
                  :label="item.positionName"
                  :value="item.positionId"
                />
              </el-select>
            </el-form-item>
          </div>
          <div v-if="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'OrgFunction'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.departmentLevel')" prop="stepOrgFunctionUpsert.departmentLevelId">
              <el-select v-model="addStepForm.stepOrgFunctionUpsert.departmentLevelId" filterable
                         :placeholder="$t('formbusiness.workflowstep.pleaseSelectDepartmentLevel')">
                <el-option v-for="level in departmentLevelOptions" :key="level.departmentLevelId"
                           :label="level.departmentLevelName" :value="level.departmentLevelId" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('systembasicmgmt.departmentInfo.departmentFunctions')" prop="stepOrgFunctionUpsert.departmentFunctions">
              <el-select v-model="addStepForm.stepOrgFunctionUpsert.departmentFunctions" filterable
                         :placeholder="$t('systembasicmgmt.departmentInfo.pleaseSelectDepartmentFunctions')">
                <el-option v-for="item in departmentFunctionsOptions" :key="item.departmentFunctions"
                           :label="item.departmentFunctionsName" :value="item.departmentFunctions" />
              </el-select>
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.position')" prop="stepOrgFunctionUpsert.positionId">
              <el-select v-model="addStepForm.stepOrgFunctionUpsert.positionId" filterable
                         :placeholder="$t('formbusiness.workflowstep.pleaseSelectPosition')">
                <el-option v-for="item in userPositionOptions" :key="item.positionId"
                           :label="item.positionName" :value="item.positionId" />
              </el-select>
            </el-form-item>
          </div>
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'DeptUser'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.department')" prop="stepDeptUserUpsert.departmentId">
              <el-tree-select
                v-model="addStepForm.stepDeptUserUpsert.departmentId"
                :data="departmentTreeOptions || []"
                :props="{ value: 'departmentId', label: 'departmentName', children: 'departmentChildList', disabled: 'disabled' }"
                check-strictly
                filterable
                :filter-node-method="filterDeptTreeNode"
                style="width: 100%"
                popper-class="workflowstep-dept-tree-popper"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectDepartment')"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.position')" prop="stepDeptUserUpsert.positionId">
              <el-select
                v-model="addStepForm.stepDeptUserUpsert.positionId"
                :placeholder="$t('formbusiness.workflowstep.pleaseSelectPosition')"
                filterable
                style="width: 100%"
              >
                <el-option
                  v-for="item in userPositionOptions"
                  :key="item.positionId"
                  :label="item.positionName"
                  :value="item.positionId"
                />
              </el-select>
            </el-form-item>
          </div>
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'AssignedUser'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.selectUser')" prop="stepUserUpsert.userIds">
              <el-button type="primary" @click="openUserSelectDialog">{{ $t('formbusiness.workflowstep.selectUser') }}</el-button>
            </el-form-item>
          </div>
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'AssignedUser' && selectedUsers.length > 0" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.selectedUsers')">
              <div class="assigned-user-tags">
                <el-tag v-for="user in selectedUsers" :key="user.userId">{{ userLabel(user) }}</el-tag>
              </div>
            </el-form-item>
          </div>
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'Custom'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.guidance')" prop="stepCustomUpsert.guidance">
              <el-input
                v-model="addStepForm.stepCustomUpsert.guidance"
                clearable
                :placeholder="$t('formbusiness.workflowstep.pleaseInputGuidance')"
                style="width: 100%"
              />
            </el-form-item>
            <el-form-item :label="$t('formbusiness.workflowstep.logicalExplanation')" prop="stepCustomUpsert.logicalExplanation">
              <el-input
                v-model="addStepForm.stepCustomUpsert.logicalExplanation"
                type="textarea"
                :rows="2"
                clearable
                :placeholder="$t('formbusiness.workflowstep.logicalExplanation')"
                style="width: 100%"
              />
            </el-form-item>
          </div>
          <div v-show="addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'AddReview'" class="form-row assignment-block">
            <el-form-item :label="$t('formbusiness.workflowstep.addReviewSortOrder')" prop="stepAddReviewUpsert.sortOrder" class="half-width-item">
              <el-input-number
                v-model="addStepForm.stepAddReviewUpsert.sortOrder"
                :min="0"
                :max="9999"
                style="width: 100%"
              />
            </el-form-item>
          </div>
        </el-form>
      </div>
      <template #footer>
        <div class="dialog-footer-row">
          <div class="dialog-footer-actions">
            <el-button @click="addStepDialogVisible = false">{{ $t('common.cancel') }}</el-button>
            <el-button type="primary" :loading="addStepSubmitting" @click="submitAddStep">
              {{ $t('common.confirm') }}
            </el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="userSelectDialogVisible"
      :title="$t('formbusiness.workflowstep.selectUser')"
      width="70%"
      :close-on-click-modal="false"
      :append-to-body="true"
      :lock-scroll="true"
    >
      <div class="user-select-body">
        <el-form :inline="true" :model="userSearchForm" class="conventional-filter-form" @submit.prevent="handleSearchUser">
          <el-form-item :label="$t('formbusiness.workflowstep.userNo')">
            <el-input v-model="userSearchForm.userNo" clearable style="width: 220px" :placeholder="$t('formbusiness.workflowstep.userNo')" @keyup.enter="handleSearchUser" />
          </el-form-item>
          <el-form-item :label="$t('formbusiness.workflowstep.userName')">
            <el-input v-model="userSearchForm.userName" clearable style="width: 220px" :placeholder="$t('formbusiness.workflowstep.userName')" @keyup.enter="handleSearchUser" />
          </el-form-item>
          <el-form-item class="form-button-group">
            <el-button type="primary" @click="handleSearchUser">{{ $t('common.search') }}</el-button>
            <el-button @click="handleResetUserSearch">{{ $t('common.reset') }}</el-button>
          </el-form-item>
        </el-form>
        <div v-if="!isSingleUserSelection && pendingUsers.length" class="selected-user-tags">
          <el-tag v-for="user in pendingUsers" :key="user.userId" closable @close="removePendingUser(user)">{{ userLabel(user) }}</el-tag>
        </div>
        <div class="user-select-table-wrap">
          <el-table
            :data="userTableData"
            v-loading="userTableLoading"
            :row-key="(row) => row.userId"
            :empty-text="$t('common.noData')"
            @row-click="handleUserRowClick"
            height="100%"
            border
            stripe
            :header-cell-style="{ background: '#f5f7fa' }"
            class="conventional-table dialog-select-table"
          >
            <el-table-column width="48" align="center">
              <template #default="scope">
                <el-radio v-if="isSingleUserSelection"
                          :model-value="String(pendingUsers[0]?.userId || '')"
                          :value="String(scope.row.userId)"
                          @click.stop="handleUserRowClick(scope.row)">
                  <span></span>
                </el-radio>
                <el-checkbox v-else
                             :model-value="isPendingUser(scope.row)"
                             :aria-label="userLabel(scope.row)"
                             @click.stop
                             @change="handleUserRowClick(scope.row)" />
              </template>
            </el-table-column>
            <el-table-column prop="userNo" :label="$t('formbusiness.workflowstep.userNo')" min-width="100" />
            <el-table-column prop="userName" :label="$t('formbusiness.workflowstep.userName')" min-width="150" />
            <el-table-column prop="departmentName" :label="$t('formbusiness.workflowstep.userTableDepartment')" min-width="130" />
            <el-table-column prop="positionName" :label="$t('formbusiness.workflowstep.userTablePosition')" min-width="82" />
          </el-table>
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer-row">
          <div class="dialog-footer-pagination">
            <el-pagination
              v-model:current-page="userPageIndex"
              v-model:page-size="userPageSize"
              :page-sizes="[10, 15, 20, 50]"
              :total="userTableTotal"
              layout="total, sizes, prev, pager, next, jumper"
              @current-change="handleUserPageChange"
              @size-change="handleUserSizeChange"
            />
          </div>
          <div class="dialog-footer-actions">
            <el-button @click="userSelectDialogVisible = false">{{ $t('common.cancel') }}</el-button>
            <el-button type="primary" :disabled="!pendingUsers.length || (isSingleUserSelection && pendingUsers.length > 1)" @click="confirmUserSelect">{{ $t('common.confirm') }}</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

    <el-dialog
      v-model="fieldPermissionDialogVisible"
      :title="$t('formbusiness.workflowstep.fieldPermissionTitle')"
      width="680px"
      :close-on-click-modal="false"
      :append-to-body="true"
      @close="handleFieldPermissionDialogClose"
      draggable
    >
      <div v-loading="stepFieldPermissionLoading">
        <div class="field-permission-toolbar">
          <div class="field-permission-toolbar-row">
            <span class="field-permission-toolbar-label">{{ $t('formbusiness.workflowstep.fieldPermissionIsVisible') }}</span>
            <el-button-group>
              <el-button size="small" @click="toggleAllPermission('isVisible', 1)">{{ $t('common.selectAll') }}</el-button>
              <el-button size="small" @click="toggleAllPermission('isVisible', 0)">{{ $t('common.deselectAll') }}</el-button>
            </el-button-group>
          </div>
          <div class="field-permission-toolbar-row">
            <span class="field-permission-toolbar-label">{{ $t('formbusiness.workflowstep.fieldPermissionIsDisabled') }}</span>
            <el-button-group>
              <el-button size="small" @click="toggleAllPermission('isDisabled', 1)">{{ $t('common.selectAll') }}</el-button>
              <el-button size="small" @click="toggleAllPermission('isDisabled', 0)">{{ $t('common.deselectAll') }}</el-button>
            </el-button-group>
          </div>
        </div>
        <el-table
          :data="stepFieldPermissionList"
          max-height="430"
          :empty-text="$t('formbusiness.workflowstep.fieldPermissionEmpty')"
        >
          <el-table-column
            prop="fieldName"
            :label="$t('formbusiness.workflowstep.fieldPermissionFieldName')"
            min-width="160"
            show-overflow-tooltip
          />
          <el-table-column
            :label="$t('formbusiness.workflowstep.fieldPermissionIsVisible')"
            width="120"
            align="center"
          >
            <template #default="{ row }">
              <el-switch
                v-model="row.isVisible"
                :active-value="1"
                :inactive-value="0"
                @change="onFieldVisibleChange(row)"
              />
            </template>
          </el-table-column>
          <el-table-column
            :label="$t('formbusiness.workflowstep.fieldPermissionIsDisabled')"
            width="120"
            align="center"
          >
            <template #default="{ row }">
              <el-switch
                v-model="row.isDisabled"
                :active-value="1"
                :inactive-value="0"
                :disabled="row.isVisible === 0"
              />
            </template>
          </el-table-column>
        </el-table>
      </div>
      <template #footer>
        <div class="field-permission-footer">
          <el-button
            type="warning"
            plain
            :loading="overwriteAllSubmitting"
            :disabled="!stepFieldPermissionList.length"
            @click="handleOverwriteAllStepFieldPermission"
          >
            {{ $t('formbusiness.workflowstep.overwriteAllStepFieldPermission') }}
          </el-button>
          <span class="dialog-footer">
            <el-button @click="fieldPermissionDialogVisible = false">{{ $t('common.cancel') }}</el-button>
            <el-button type="primary" :loading="fieldPermissionSubmitting" @click="submitFieldPermission">
              {{ $t('common.confirm') }}
            </el-button>
          </span>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted, nextTick } from 'vue'
import { ElMessageBox } from 'element-plus'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { emptyToNull } from '@/utils/payload'
import {
  GET_FORMGROUP_DROPDOWN_API
} from '@/config/api/formbusiness/form-operate/applyform.js'
import {
  GET_FORMTYPE_DROPDOWN_API,
  GET_WORKFLOWSTEP_LIST_API,
  INSERT_WORKFLOWSTEP_API,
  GET_ASSIGNMENT_DROPDOWN_API,
  GET_REVIEW_MODE_DROPDOWN_API,
  GET_DEPARTMENT_LEVEL_DROPDOWN_API,
  GET_DEPARTMENT_FUNCTIONS_API,
  GET_USER_POSITION_DROPDOWN_API,
  GET_DEPARTMENT_DROPDOWN_API,
  GET_USER_INFO_PAGE_API,
  DELETE_WORKFLOWSTEP_API,
  GET_WORKFLOWSTEP_ENTITY_API,
  UPDATE_WORKFLOWSTEP_API,
  GET_STEP_FIELD_PERMISSION_LIST_API,
  UPDATE_STEP_FIELD_PERMISSION_API,
  UPDATE_ALL_STEP_FIELD_PERMISSION_API
} from '@/config/api/formbusiness/form-workflow/workflowstep.js'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const DEBOUNCE_MS = 300
let userSearchTimer = null

const FORM_URLENCODED_CONFIG = {
  headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
}

const showMessage = (message, type = 'error') => {
  ElMessage({
    message,
    type,
    plain: true,
    showClose: true
  })
}

const buildFormParams = (params) => {
  const formParams = new URLSearchParams()
  Object.entries(params).forEach(([key, value]) => {
    formParams.append(key, value ?? '')
  })
  return formParams
}

const createEmptyOrgUpsert = () => ({ deptLeaveId: '', positionId: '' })
const createEmptyOrgFunction = () => ({ departmentLevelId: '', departmentFunctions: '', positionId: '' })
const departmentFunctionsOptions = ref([])
const createEmptyDeptUserUpsert = () => ({ departmentId: '', positionId: '' })
const createEmptyUserUpsert = () => ({ userIds: [] })
const createEmptyCustomUpsert = () => ({ guidance: '', logicalExplanation: '' })
const createEmptyAddReviewUpsert = () => ({ sortOrder: 1 })

const loading = ref(false)
const workflowStepList = ref([])
const formGroupOptions = ref([])
const formTypeOptions = ref([])

const searchForm = reactive({
  formGroupId: '',
  formTypeId: ''
})

const addStepDialogVisible = ref(false)
const addStepDialogLoading = ref(false)
const addStepSubmitting = ref(false)
const isEditMode = ref(false)
const currentStepId = ref('')
const addStepFormRef = ref(null)
const dialogFormTypeOptions = ref([])
const assignmentOptions = ref([])
const reviewModeOptions = ref([])
// 加审步骤只能用单审；指定员工支持单审、或审、会审
const isReviewOnlyAssignment = (assignmentCode) => assignmentCode === 'AddReview'
const visibleReviewModeOptions = computed(() => {
  if (isReviewOnlyAssignment(addStepForm.assignmentCode)) {
    return reviewModeOptions.value.filter(item => item.reviewModeCode === 'Review')
  }
  return reviewModeOptions.value
})
const departmentLevelOptions = ref([])
const userPositionOptions = ref([])
const departmentTreeOptions = ref([])
const userSelectDialogVisible = ref(false)
const pendingUsers = ref([])
const selectedUsers = ref([])
const isSingleUserSelection = computed(() => addStepForm.reviewModeCode === 'Review')
const userLabel = (user) => [user.userNo, user.userName].filter(Boolean).join(' / ') || String(user.userId)
const userSearchForm = reactive({ userNo: '', userName: '' })
const userTableData = ref([])
const userTableTotal = ref(0)
const userTableLoading = ref(false)
const userPageIndex = ref(1)
const userPageSize = ref(20)
const fieldPermissionDialogVisible = ref(false)
const stepFieldPermissionList = ref([])
const stepFieldPermissionLoading = ref(false)
const fieldPermissionSubmitting = ref(false)
const overwriteAllSubmitting = ref(false)
const fieldPermissionStepId = ref('')
const fieldPermissionFormTypeId = ref('')
const addStepForm = reactive({
  formGroupId: '',
  formTypeId: '',
  stepNameCn: '',
  stepNameEn: '',
  assignmentCode: '',
  reviewModeCode: '',
  isReminderEnabled: 0,
  reminderIntervalMinutes: 0,
  sortOrder: 1,
  isStartStep: 0,
  stepOrgUpsert: createEmptyOrgUpsert(),
  stepOrgFunctionUpsert: createEmptyOrgFunction(),
  stepDeptUserUpsert: createEmptyDeptUserUpsert(),
  stepUserUpsert: createEmptyUserUpsert(),
  stepCustomUpsert: createEmptyCustomUpsert(),
  stepAddReviewUpsert: createEmptyAddReviewUpsert()
})
const validateAssignedUsers = (_rule, value, callback) => {
  if (addStepForm.isStartStep === 0 && addStepForm.assignmentCode === 'AssignedUser') {
    if (!Array.isArray(value) || !value.length) return callback(new Error(t('formbusiness.workflowstep.pleaseSelectUser')))
    if (isSingleUserSelection.value && value.length !== 1) return callback(new Error(t('formbusiness.workflowstep.singleUserOnly')))
  }
  callback()
}

const addStepRules = {
  'stepOrgFunctionUpsert.departmentLevelId': [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectDepartmentLevel'), trigger: 'change' }],
  'stepOrgFunctionUpsert.departmentFunctions': [{ required: true, message: () => t('systembasicmgmt.departmentInfo.pleaseSelectDepartmentFunctions'), trigger: 'change' }],
  'stepOrgFunctionUpsert.positionId': [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectPosition'), trigger: 'change' }],
  'stepUserUpsert.userIds': [{ validator: validateAssignedUsers, trigger: 'change' }],
  formGroupId: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectFormGroup'), trigger: 'change' }],
  formTypeId: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectFormType'), trigger: 'change' }],
  stepNameCn: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseInputStepNameCn'), trigger: 'blur' }],
  stepNameEn: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseInputStepNameEn'), trigger: 'blur' }],
  assignmentCode: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectAssignment'), trigger: 'change' }],
  reviewModeCode: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectReviewMode'), trigger: 'change' }],
  isStartStep: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectIsStartStep'), trigger: 'change' }],
  isReminderEnabled: [{ required: true, message: () => t('formbusiness.workflowstep.pleaseSelectIsReminderEnabled'), trigger: 'change' }],
  reminderIntervalMinutes: [
    { required: true, message: () => t('formbusiness.workflowstep.pleaseInputReminderInterval'), trigger: 'blur' },
    { type: 'number', min: 0, max: 9999, message: () => t('formbusiness.workflowstep.reminderIntervalRange'), trigger: 'blur' }
  ]
}

const resetStepAssignmentUpserts = () => {
  addStepForm.stepOrgUpsert = createEmptyOrgUpsert()
  addStepForm.stepOrgFunctionUpsert = createEmptyOrgFunction()
  addStepForm.stepDeptUserUpsert = createEmptyDeptUserUpsert()
  addStepForm.stepUserUpsert = createEmptyUserUpsert()
  addStepForm.stepCustomUpsert = createEmptyCustomUpsert()
  addStepForm.stepAddReviewUpsert = createEmptyAddReviewUpsert()
}

const resetUserPickerState = () => {
  userSelectDialogVisible.value = false
  pendingUsers.value = []
  selectedUsers.value = []
  userSearchForm.userNo = ''
  userSearchForm.userName = ''
  userTableData.value = []
  userTableTotal.value = 0
  userPageIndex.value = 1
  userPageSize.value = 20
}

const loadDepartmentFunctionsOptions = async () => {
  try {
    const response = await post(GET_DEPARTMENT_FUNCTIONS_API, {})
    departmentFunctionsOptions.value = response.data || []
  } catch (error) {
    departmentFunctionsOptions.value = []
    reportError(error)
  }
}

const loadAssignmentRelatedOptions = async (assignmentCode) => {
  if (assignmentCode === 'OrgFunction') {
    await Promise.all([loadDepartmentLevelOptions(), loadDepartmentFunctionsOptions(), loadUserPositionOptions()])
  } else if (assignmentCode === 'Org') {
    await Promise.all([loadDepartmentLevelOptions(), loadUserPositionOptions()])
  } else if (assignmentCode === 'DeptUser') {
    await Promise.all([loadDepartmentTreeOptions(), loadUserPositionOptions()])
  }
}

const fetchFormTypeDropdown = async (formGroupId) => {
  const response = await post(
    GET_FORMTYPE_DROPDOWN_API,
    buildFormParams({ formGroupId }),
    FORM_URLENCODED_CONFIG
  )

  return response.data || []
}

const resetAddStepDialogState = () => {
  addStepForm.formGroupId = ''
  addStepForm.formTypeId = ''
  addStepForm.stepNameCn = ''
  addStepForm.stepNameEn = ''
  addStepForm.assignmentCode = ''
  addStepForm.reviewModeCode = ''
  addStepForm.isStartStep = 0
  addStepForm.isReminderEnabled = 0
  addStepForm.reminderIntervalMinutes = 0
  addStepForm.sortOrder = 1
  resetStepAssignmentUpserts()
  resetUserPickerState()
  dialogFormTypeOptions.value = []
  departmentLevelOptions.value = []
  userPositionOptions.value = []
  departmentTreeOptions.value = []
}

const getFormGroupOptions = async () => {
  try {
    const response = await post(GET_FORMGROUP_DROPDOWN_API, {})

    formGroupOptions.value = response.data || []
    if (formGroupOptions.value.length > 0 && !searchForm.formGroupId) {
      searchForm.formGroupId = formGroupOptions.value[0].formGroupId
      await getFormTypeOptions(searchForm.formGroupId)
    }
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.getFormGroupFailed'))
  }
}

// 不论是否有数据，最终都会调用 getWorkflowStepList 走一遍 loading 流程
const getFormTypeOptions = async (formGroupId) => {
  if (!formGroupId) {
    formTypeOptions.value = []
    searchForm.formTypeId = ''
    await getWorkflowStepList()
    return
  }
  try {
    const response = await post(
      GET_FORMTYPE_DROPDOWN_API,
      buildFormParams({ formGroupId }),
      FORM_URLENCODED_CONFIG
    )

    formTypeOptions.value = response.data || []
    searchForm.formTypeId = formTypeOptions.value.length > 0
      ? formTypeOptions.value[0].formTypeId
      : ''
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.getFormTypeFailed'))
    formTypeOptions.value = []
    searchForm.formTypeId = ''
  }
  await getWorkflowStepList()
}

// 最小 loading 显示时间，避免接口太快导致动画一闪而过
const MIN_LOADING_DURATION = 300

const getWorkflowStepList = async () => {
  loading.value = true
  const loadingStart = Date.now()
  try {
    if (!searchForm.formTypeId) {
      workflowStepList.value = []
      return
    }
    const formData = new FormData()
    formData.append('formTypeId', String(searchForm.formTypeId))
    const response = await post(GET_WORKFLOWSTEP_LIST_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true
    })

    workflowStepList.value = response.data || []
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.getFailed'))
    workflowStepList.value = []
  } finally {
    const elapsed = Date.now() - loadingStart
    if (elapsed < MIN_LOADING_DURATION) {
      await new Promise(resolve => setTimeout(resolve, MIN_LOADING_DURATION - elapsed))
    }
    loading.value = false
  }
}

const handleFormGroupChange = (val) => {
  getFormTypeOptions(val)
}

const handleFormTypeChange = () => {
  getWorkflowStepList()
}

const handleEditFieldPermission = async (step) => {
  fieldPermissionStepId.value = step.stepId
  fieldPermissionFormTypeId.value = step.formTypeId || searchForm.formTypeId || ''
  stepFieldPermissionList.value = []
  fieldPermissionDialogVisible.value = true
  await loadStepFieldPermissions(fieldPermissionFormTypeId.value, fieldPermissionStepId.value)
}

const loadStepFieldPermissions = async (formTypeId, stepId) => {
  if (!formTypeId || !stepId) {
    stepFieldPermissionList.value = []
    return
  }
  stepFieldPermissionLoading.value = true
  try {
    const response = await post(
      GET_STEP_FIELD_PERMISSION_LIST_API,
      buildFormParams({ formTypeId, stepId }),
      FORM_URLENCODED_CONFIG
    )

    stepFieldPermissionList.value = (response.data || []).map((item) => ({
      stepId: item.stepId ?? stepId,
      fieldId: item.fieldId,
      fieldName: item.fieldName,
      isVisible: Number(item.isVisible) === 1 ? 1 : 0,
      isDisabled: Number(item.isVisible) === 1 ? (Number(item.isDisabled) === 1 ? 1 : 0) : 1 // 不显示时强制禁用
    }))
  } catch (error) {
    stepFieldPermissionList.value = []
    reportError(error, t('formbusiness.workflowstep.getFieldPermissionFailed'))
  } finally {
    stepFieldPermissionLoading.value = false
  }
}

// 全选/全不选；关闭显示时强制禁用
const toggleAllPermission = (field, value) => {
  stepFieldPermissionList.value.forEach((row) => {
    row[field] = value
    if (field === 'isVisible' && value === 0) row.isDisabled = 1
  })
}

const onFieldVisibleChange = (row) => {
  if (row.isVisible === 0) row.isDisabled = 1
}

const submitFieldPermission = async () => {
  if (!stepFieldPermissionList.value.length) {
    fieldPermissionDialogVisible.value = false
    return
  }
  fieldPermissionSubmitting.value = true
  try {
    const payload = stepFieldPermissionList.value.map((row) => ({
      stepId: row.stepId || fieldPermissionStepId.value,
      fieldId: row.fieldId,
      isVisible: row.isVisible,
      isDisabled: row.isDisabled
    }))
    await post(UPDATE_STEP_FIELD_PERMISSION_API, payload)

    showMessage(t('formbusiness.workflowstep.updateFieldPermissionSuccess'), 'success')
    fieldPermissionDialogVisible.value = false
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.updateFieldPermissionFailed'))
  } finally {
    fieldPermissionSubmitting.value = false
  }
}

// 用当前弹窗内的栏位权限设置覆盖该表单类别下所有步骤（不区分 stepId）
const handleOverwriteAllStepFieldPermission = async () => {
  if (!stepFieldPermissionList.value.length || !fieldPermissionFormTypeId.value) return

  try {
    await ElMessageBox.confirm(
      t('formbusiness.workflowstep.overwriteAllFieldPermissionConfirm'),
      t('common.tip'),
      { type: 'warning' }
    )
  } catch {
    return
  }

  overwriteAllSubmitting.value = true
  try {
    const payload = stepFieldPermissionList.value.map((row) => ({
      fieldId: row.fieldId,
      isVisible: row.isVisible,
      isDisabled: row.isDisabled
    }))
    const response = await post(
      UPDATE_ALL_STEP_FIELD_PERMISSION_API,
      payload,
      { params: { formTypeId: fieldPermissionFormTypeId.value } }
    )

    showMessage(response.message || t('formbusiness.workflowstep.overwriteAllFieldPermissionSuccess'), 'success')
    fieldPermissionDialogVisible.value = false
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.overwriteAllFieldPermissionFailed'))
  } finally {
    overwriteAllSubmitting.value = false
  }
}

const handleFieldPermissionDialogClose = () => {
  stepFieldPermissionList.value = []
  fieldPermissionStepId.value = ''
  fieldPermissionFormTypeId.value = ''
  stepFieldPermissionLoading.value = false
}

const handleEditStep = async (step) => {
  isEditMode.value = true
  currentStepId.value = step.stepId
  addStepDialogVisible.value = true
  addStepDialogLoading.value = true

  const formGroupId = searchForm.formGroupId || ''

  try {
    const [, , entityRes, formTypes] = await Promise.all([
      loadAssignmentOptions(),
      loadReviewModeOptions(),
      post(GET_WORKFLOWSTEP_ENTITY_API, buildFormParams({ stepId: step.stepId }), FORM_URLENCODED_CONFIG),
      formGroupId ? fetchFormTypeDropdown(formGroupId) : Promise.resolve([])
    ])

    if (entityRes.data) {
      const data = entityRes.data

      addStepForm.formGroupId = formGroupId
      dialogFormTypeOptions.value = formTypes
      addStepForm.formTypeId = data.formTypeId || ''
      addStepForm.stepNameCn = data.stepNameCn || ''
      addStepForm.stepNameEn = data.stepNameEn || ''
      addStepForm.isStartStep = Number(data.isStartStep ?? 0)
      const assignmentCode = data.assignment || step.assignment || ''
      addStepForm.assignmentCode = assignmentCode
      addStepForm.reviewModeCode = data.reviewMode ?? data.approveMode ?? ''
      addStepForm.isReminderEnabled = Number(data.isReminderEnabled ?? 0)
      addStepForm.reminderIntervalMinutes = data.reminderIntervalMinutes ?? 0
      addStepForm.sortOrder = data.sortOrder ?? 1

      resetStepAssignmentUpserts()

      if (assignmentCode === 'Org') {
        const dto = data.workflowStepOrg || data.workflowStepOrgDto
        if (dto) {
          addStepForm.stepOrgUpsert.deptLeaveId = dto.deptLeaveId || ''
          addStepForm.stepOrgUpsert.positionId = dto.positionId || ''
        }
      } else if (assignmentCode === 'OrgFunction') {
        const config = data.workflowStepOrgFunction
        if (config) {
          addStepForm.stepOrgFunctionUpsert.departmentLevelId = config.departmentLevelId
          addStepForm.stepOrgFunctionUpsert.departmentFunctions = config.departmentFunctions
          addStepForm.stepOrgFunctionUpsert.positionId = config.positionId
        }
      } else if (assignmentCode === 'DeptUser') {
        const dto = data.workflowStepDeptUser || data.workflowStepDeptUserDto
        if (dto) {
          addStepForm.stepDeptUserUpsert.departmentId = dto.departmentId || ''
          addStepForm.stepDeptUserUpsert.positionId = dto.positionId || ''
        }
      } else if (assignmentCode === 'AssignedUser') {
        const users = data.workflowStepUser || []
        selectedUsers.value = users.map(user => ({ ...user, userId: String(user.userId) }))
        addStepForm.stepUserUpsert.userIds = selectedUsers.value.map(user => user.userId)
      } else if (assignmentCode === 'Custom') {
        const dto = data.workflowStepCustom || data.workflowStepCustomDto
        if (dto) {
          addStepForm.stepCustomUpsert.guidance = dto.guidance || ''
          addStepForm.stepCustomUpsert.logicalExplanation = dto.logicalExplanation || ''
        }
      } else if (assignmentCode === 'AddReview') {
        const dto = data.workflowStepAddReview || data.workflowStepAddReviewDto
        if (dto) {
          addStepForm.stepAddReviewUpsert.sortOrder = dto.sortOrder ?? 1
        }
      }

      await loadAssignmentRelatedOptions(assignmentCode)
    } else {
      showMessage(entityRes?.message || t('formbusiness.workflowstep.getFailed'), 'error')
    }
  } catch (error) {
    addStepDialogVisible.value = false

    reportError(error, t('formbusiness.workflowstep.getFailed'))
  } finally {
    // 下拉数据与回填值都就绪后再清校验、收起遮罩，避免请求期间短暂显示必填红字
    nextTick(() => addStepFormRef.value?.clearValidate())
    addStepDialogLoading.value = false
  }
}

const deleteStepLoading = ref(false)
const handleDeleteStep = async (step) => {
  try {
    await ElMessageBox.confirm(
      t('formbusiness.workflowstep.deleteStepConfirm'),
      t('common.tip'),
      { type: 'warning' }
    )
  } catch {
    return
  }
  deleteStepLoading.value = true
  try {
    await post(
      DELETE_WORKFLOWSTEP_API,
      buildFormParams({ stepId: step.stepId }),
      FORM_URLENCODED_CONFIG
    )

    showMessage(t('formbusiness.workflowstep.deleteStepSuccess'), 'success')
    await getWorkflowStepList()
  } catch (error) {
    reportError(error, t('formbusiness.workflowstep.deleteStepFailed'))
  } finally {
    deleteStepLoading.value = false
  }
}

const getAssignmentTagType = (assignment) => {
  const map = {
    Org: 'primary',
    DeptUser: 'warning',
    AssignedUser: 'danger',
    Custom: 'success',
    AddReview: 'info'
  }
  return map[assignment] ?? 'info'
}

const onAssignmentChange = (assignmentCode) => {
  resetStepAssignmentUpserts()
  resetUserPickerState()
  loadAssignmentRelatedOptions(assignmentCode)
  if (assignmentCode === 'AddReview') {
    addStepForm.reminderIntervalMinutes = 1
  }
  if (isReviewOnlyAssignment(assignmentCode)) {
    addStepForm.reviewModeCode = 'Review'
  }
}

const filterDeptTreeNode = (value, data) => {
  if (!value || !data || !data.departmentName) return true
  return data.departmentName.includes(value)
}

const loadDepartmentLevelOptions = async () => {
  try {
    const response = await post(GET_DEPARTMENT_LEVEL_DROPDOWN_API, {})

    departmentLevelOptions.value = response.data || []
    if (addStepForm.assignmentCode === 'Org' && departmentLevelOptions.value.length > 0 && !addStepForm.stepOrgUpsert.deptLeaveId) {
      addStepForm.stepOrgUpsert.deptLeaveId = departmentLevelOptions.value[0].departmentLevelId
    }
  } catch (error) {
    reportError(error)

    departmentLevelOptions.value = []
  }
}

const loadUserPositionOptions = async () => {
  try {
    const response = await post(GET_USER_POSITION_DROPDOWN_API, {})

    userPositionOptions.value = response.data || []
    if (userPositionOptions.value.length > 0) {
      if (addStepForm.assignmentCode === 'Org') {
        if (!addStepForm.stepOrgUpsert.positionId) {
          addStepForm.stepOrgUpsert.positionId = userPositionOptions.value[0].positionId
        }
      } else if (addStepForm.assignmentCode === 'DeptUser') {
        if (!addStepForm.stepDeptUserUpsert.positionId) {
          addStepForm.stepDeptUserUpsert.positionId = userPositionOptions.value[0].positionId
        }
      }
    }
  } catch (error) {
    reportError(error)

    userPositionOptions.value = []
  }
}

const loadDepartmentTreeOptions = async () => {
  try {
    const res = await post(GET_DEPARTMENT_DROPDOWN_API, {})

    const raw = Array.isArray(res.data) ? res.data : []
    const validateDepartment = (dept) => {
      if (!dept || dept.departmentId === undefined || dept.departmentId === null ||
            dept.departmentName === undefined || dept.departmentName === null) {
        return false
      }
      if (dept.departmentChildList && Array.isArray(dept.departmentChildList)) {
        dept.departmentChildList = dept.departmentChildList.filter(validateDepartment)
      }
      return true
    }
    departmentTreeOptions.value = raw.filter(validateDepartment)
    if (departmentTreeOptions.value.length > 0) {
      const firstEnabled = departmentTreeOptions.value.find(item => !item.disabled)
      if (firstEnabled) {
        if (addStepForm.assignmentCode === 'DeptUser' && !addStepForm.stepDeptUserUpsert.departmentId) {
          addStepForm.stepDeptUserUpsert.departmentId = firstEnabled.departmentId
        }
      }
    }
  } catch (error) {
    reportError(error)

    departmentTreeOptions.value = []
  }
}

const loadUserInfoPage = async () => {
  userTableLoading.value = true
  try {
    const res = await post(GET_USER_INFO_PAGE_API, {
      userNo: userSearchForm.userNo || '',
      userName: userSearchForm.userName || '',
      pageIndex: String(userPageIndex.value),
      pageSize: String(userPageSize.value),
      totalCount: '0'
    })

    userTableData.value = Array.isArray(res.data) ? res.data : []
    userTableTotal.value = Number(res.totalCount) || 0
  } catch (error) {
    reportError(error)

    userTableData.value = []
    userTableTotal.value = 0
  } finally {
    userTableLoading.value = false
  }
}

const handleSearchUser = () => {
  if (userSearchTimer) clearTimeout(userSearchTimer)
  userTableLoading.value = true
  userSearchTimer = setTimeout(() => {
    userPageIndex.value = 1
    loadUserInfoPage()
  }, DEBOUNCE_MS)
}

const openUserSelectDialog = () => {
  userSearchForm.userNo = ''
  userSearchForm.userName = ''
  userPageIndex.value = 1
  pendingUsers.value = selectedUsers.value.map(user => ({ ...user }))
  userSelectDialogVisible.value = true
  loadUserInfoPage()
}

const handleResetUserSearch = () => {
  userSearchForm.userNo = ''
  userSearchForm.userName = ''
  handleSearchUser()
}

const isPendingUser = (row) => pendingUsers.value.some(user => String(user.userId) === String(row.userId))
const removePendingUser = (row) => {
  pendingUsers.value = pendingUsers.value.filter(user => String(user.userId) !== String(row.userId))
}

function handleUserRowClick(row) {
  if (!row?.userId) return
  const user = { ...row, userId: String(row.userId) }
  if (isSingleUserSelection.value) {
    pendingUsers.value = [user]
  } else if (isPendingUser(row)) {
    removePendingUser(row)
  } else {
    pendingUsers.value.push(user)
  }
}

const confirmUserSelect = () => {
  if (!pendingUsers.value.length) return
  if (isSingleUserSelection.value && pendingUsers.value.length !== 1) {
    showMessage(t('formbusiness.workflowstep.singleUserOnly'), 'warning')
    return
  }
  selectedUsers.value = pendingUsers.value.map(user => ({ ...user }))
  addStepForm.stepUserUpsert.userIds = selectedUsers.value.map(user => user.userId)
  addStepFormRef.value?.clearValidate('stepUserUpsert.userIds')
  userSelectDialogVisible.value = false
}

const onReviewModeChange = () => {
  if (isSingleUserSelection.value && selectedUsers.value.length > 1) {
    selectedUsers.value = []
    pendingUsers.value = []
    addStepForm.stepUserUpsert.userIds = []
    showMessage(t('formbusiness.workflowstep.singleUserReselect'), 'warning')
  }
}

const handleUserPageChange = (page) => {
  userPageIndex.value = page
  loadUserInfoPage()
}

const handleUserSizeChange = (size) => {
  userPageSize.value = size
  userPageIndex.value = 1
  loadUserInfoPage()
}

const openAddStepDialog = async () => {
  isEditMode.value = false
  currentStepId.value = ''
  addStepDialogVisible.value = true
  addStepDialogLoading.value = true
  resetAddStepDialogState()
  addStepFormRef.value?.resetFields()

  // 优先带入当前查询条件已选中的表单组/类别，找不到时才回退到第一个选项
  const formGroupId = searchForm.formGroupId || (formGroupOptions.value.length > 0 ? formGroupOptions.value[0].formGroupId : '')

  try {
    const [, , formTypes] = await Promise.all([
      loadAssignmentOptions(),
      loadReviewModeOptions(),
      formGroupId ? fetchFormTypeDropdown(formGroupId) : Promise.resolve([])
    ])

    if (assignmentOptions.value.length > 0) {
      addStepForm.assignmentCode = assignmentOptions.value[0].assignmentCode
    }
    if (reviewModeOptions.value.length > 0) {
      addStepForm.reviewModeCode = reviewModeOptions.value[0].reviewModeCode
    }
    if (formGroupId) {
      addStepForm.formGroupId = formGroupId
      dialogFormTypeOptions.value = formTypes
      if (dialogFormTypeOptions.value.length > 0) {
        const queriedFormType = formGroupId === searchForm.formGroupId
          ? dialogFormTypeOptions.value.find(item => item.formTypeId === searchForm.formTypeId)
          : null
        addStepForm.formTypeId = queriedFormType ? queriedFormType.formTypeId : dialogFormTypeOptions.value[0].formTypeId
      }
      await loadAssignmentRelatedOptions(addStepForm.assignmentCode)
    }
  } finally {
    // 下拉数据与默认值都就绪后再清校验、收起遮罩，避免请求期间短暂显示必填红字
    nextTick(() => addStepFormRef.value?.clearValidate())
    addStepDialogLoading.value = false
  }
}

const loadAssignmentOptions = async () => {
  try {
    const response = await post(GET_ASSIGNMENT_DROPDOWN_API, {})

    assignmentOptions.value = response.data || []
  } catch (error) {
    reportError(error)

    assignmentOptions.value = []
  }
}

const loadReviewModeOptions = async () => {
  try {
    const response = await post(GET_REVIEW_MODE_DROPDOWN_API, {})

    const raw = response.data || []
    reviewModeOptions.value = raw.map((item) => ({
      reviewModeCode: item.reviewModeCode ?? item.approveModeCode,
      reviewModeName: item.reviewModeName ?? item.approveModeName
    }))
  } catch (error) {
    reportError(error)

    reviewModeOptions.value = []
  }
}

// 仅加载弹窗用的表单类别下拉，不影响页面筛选
const onAddStepFormGroupChange = async (formGroupId) => {
  if (!formGroupId) {
    dialogFormTypeOptions.value = []
    addStepForm.formTypeId = ''
    return
  }
  addStepDialogLoading.value = true
  try {
    const formTypes = await fetchFormTypeDropdown(formGroupId)
    // 选项与默认值必须同批赋值：el-select 会在 modelValue 变化时触发一次 change 校验，
    // 若先置空再赋值，中间那次校验会让必填提示闪现一下
    dialogFormTypeOptions.value = formTypes
    addStepForm.formTypeId = formTypes.length > 0 ? formTypes[0].formTypeId : ''
  } catch {
    dialogFormTypeOptions.value = []
    addStepForm.formTypeId = ''
  } finally {
    addStepDialogLoading.value = false
  }
}

const handleAddStepDialogClose = () => {
  resetUserPickerState()
  addStepFormRef.value?.resetFields()
  dialogFormTypeOptions.value = []
  addStepDialogLoading.value = false
}

const submitAddStep = async () => {
  if (!addStepFormRef.value) return
  await addStepFormRef.value.validate(async (valid) => {
    if (!valid) return
    addStepSubmitting.value = true
    try {
      const payload = emptyToNull({
        stepId: isEditMode.value ? currentStepId.value : '',
        formGroupId: addStepForm.formGroupId,
        formTypeId: addStepForm.formTypeId,
        stepNameCn: addStepForm.stepNameCn,
        stepNameEn: addStepForm.stepNameEn,
        isStartStep: addStepForm.isStartStep,
        assignment: addStepForm.assignmentCode,
        reviewMode: addStepForm.reviewModeCode,
        isReminderEnabled: addStepForm.isReminderEnabled,
        reminderIntervalMinutes: addStepForm.reminderIntervalMinutes,
        sortOrder: addStepForm.sortOrder,
        stepOrgUpsert: { ...addStepForm.stepOrgUpsert },
        stepOrgFunctionUpsert: { ...addStepForm.stepOrgFunctionUpsert },
        stepDeptUserUpsert: { ...addStepForm.stepDeptUserUpsert },
        stepUserUpsert: { ...addStepForm.stepUserUpsert },
        stepCustomUpsert: { ...addStepForm.stepCustomUpsert },
        stepAddReviewUpsert: { ...addStepForm.stepAddReviewUpsert }
      }, addStepRules, ['stepId'])
      const response = await post(
        isEditMode.value ? UPDATE_WORKFLOWSTEP_API : INSERT_WORKFLOWSTEP_API,
        payload
      )

      showMessage(
        response.message || (isEditMode.value ? t('formbusiness.workflowstep.editStepSuccess') : t('formbusiness.workflowstep.addStepSuccess')),
        'success'
      )
      addStepDialogVisible.value = false
      if (searchForm.formTypeId === addStepForm.formTypeId) {
        await getWorkflowStepList()
      }
    } catch (error) {
      reportError(error, isEditMode.value
        ? t('formbusiness.workflowstep.editStepFailed')
        : t('formbusiness.workflowstep.addStepFailed'))
    } finally {
      addStepSubmitting.value = false
    }
  })
}

onMounted(async () => {
  await getFormGroupOptions()
})

onUnmounted(() => {
  if (userSearchTimer) clearTimeout(userSearchTimer)
})
</script>

  <style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.el-tag.org-function-tag {
  --el-tag-bg-color: #9066cc;
  --el-tag-border-color: var(--el-tag-bg-color);
  --el-tag-text-color: #fff;
}

.add-step-form .assignment-divider {
  /* 与相邻 .form-row 的 margin-bottom(18px) 保持一致，使分割线上下间距在 margin 折叠后视觉相等 */
  margin: 18px 0;
}

.dialog-form .form-row .el-form-item.half-width-item {
  flex: 0 0 calc(50% - 10px);
}

.field-permission-toolbar {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 12px 24px;
  margin-bottom: 16px;
}
.field-permission-toolbar-row {
  display: flex;
  align-items: center;
  gap: 12px;
}
.field-permission-toolbar-label {
  color: var(--el-text-color-regular);
}

.field-permission-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
}

.assigned-user-tags {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}

.selected-user-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  max-height: 80px;
  overflow-y: auto;
  margin-bottom: 12px;
}

.user-select-body {
  height: 450px;
  display: flex;
  flex-direction: column;
}

.user-select-table-wrap {
  flex: 1;
  min-height: 0;
  margin-bottom: 16px;
}

.dialog-footer-row {
  padding-top: 0;
}

</style>

<!-- 部门树下拉（Org/DeptUser/User）挂载到 body，需单独样式，参考 userinfo.vue -->
<style>
.workflowstep-dept-tree-popper {
  width: auto !important;
  min-width: 320px !important;
}
.workflowstep-dept-tree-popper .el-select-dropdown__wrap,
.workflowstep-dept-tree-popper .el-scrollbar__view,
.workflowstep-dept-tree-popper .el-tree {
  width: 100% !important;
  min-width: 100% !important;
}
.workflowstep-dept-tree-popper .el-tree-node__content {
  height: 36px;
  line-height: 36px;
  padding-left: 12px;
  width: 100% !important;
  min-width: 100% !important;
}
</style>
