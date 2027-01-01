<template>
  <div class="conventional-table-container">
    <el-card class="conventional-card">
      <el-form :inline="true" class="conventional-filter-form" role="search" @submit.prevent>
        <el-form-item>
          <el-button :icon="Filter" @click="openFilter">{{ label('filterQuery') }}</el-button>
          <el-button @click="reset">{{ $t('common.reset') }}</el-button>
        </el-form-item>
        <div class="form-right-button excel-actions">
          <el-button :disabled="saving" @click="openImportDialog">{{ label('importExcel') }}</el-button>
          <el-button type="success" :loading="downloading === 'export'" :disabled="!!downloading || importing"
                     @click="download('export')">
            {{ label('exportExcel') }}
          </el-button>
          <el-button type="primary" :disabled="!balanceTypes.length || saving" @click="openEditor()">{{ label('add') }}</el-button>
        </div>
      </el-form>

      <el-dialog v-model="filterDialogVisible" :title="label('filterQuery')" width="min(700px, 94vw)"
                 append-to-body destroy-on-close>
        <el-form :model="draft" label-width="90px" class="balance-filter" @submit.prevent="applyFilter">
          <el-form-item :label="label('year')">
            <el-date-picker v-model="draft.year" type="year" value-format="YYYY" style="width: 100%"
                            :placeholder="$t('common.pleaseSelect')" />
          </el-form-item>
          <el-form-item :label="label('type')">
            <el-select v-model="draft.leaveType" filterable clearable>
              <el-option v-for="type in filterTypes" :key="type.leaveType" :value="type.leaveType" :label="type.leaveTypeName" />
            </el-select>
          </el-form-item>
          <el-form-item :label="label('userNo')">
            <el-input v-model.trim="draft.userNo" clearable :placeholder="label('inputNo')" @keyup.enter="applyFilter" />
          </el-form-item>
          <el-form-item :label="label('userName')">
            <el-input v-model.trim="draft.userName" clearable :placeholder="label('inputName')" @keyup.enter="applyFilter" />
          </el-form-item>
        </el-form>
        <template #footer>
          <el-button @click="Object.assign(draft, defaultFilters(), { year: '' })">{{ label('clearAll') }}</el-button>
          <el-button type="primary" @click="applyFilter">{{ $t('common.confirm') }}</el-button>
        </template>
      </el-dialog>

      <div class="table-container">
        <el-table v-loading="loading" :data="rows" border stripe class="conventional-table"
                  :header-cell-style="{ background: '#f5f7fa' }" :empty-text="$t('common.noData')">
          <el-table-column prop="year" :label="label('year')" :width="isEnglish ? 70 : 90" align="center" />
          <el-table-column prop="departmentName" :label="label('department')" :min-width="isEnglish ? 220 : 164" show-overflow-tooltip />
          <el-table-column prop="userNo" :label="label('userNo')" :min-width="isEnglish ? 128 : 124" show-overflow-tooltip />
          <el-table-column prop="userName" :label="label('userName')" :min-width="isEnglish ? 170 : 132" show-overflow-tooltip />
          <el-table-column v-for="code in visibleTypes" :key="code" align="center"
                           :label="isEnglish ? label('hoursGroup', { type: typeName(code) }) : typeName(code)">
            <el-table-column v-for="column in hourColumns" :key="column.key"
                             :label="label(isEnglish ? 'columns.' + column.key : column.key)"
                             align="right" :min-width="isEnglish ? column.enWidth : 106">
              <template #default="{ row }">
                <template v-if="row.details[code]?.recordCount === 1">{{ column.value(row.details[code]) }}</template>
                <el-tag v-else-if="column.key === 'render' && row.details[code]" type="warning" size="small"
                        :title="label('duplicate', { count: row.details[code].recordCount })">
                  {{ isEnglish ? label('duplicateShort') : label('duplicate', { count: row.details[code].recordCount }) }}
                </el-tag>
                <span v-else>—</span>
              </template>
            </el-table-column>
          </el-table-column>
          <el-table-column :label="$t('common.operation')" width="168" fixed="right" align="center">
            <template #default="{ row }">
              <el-button size="small" :disabled="saving" @click="openEditor(row)">{{ $t('common.edit') }}</el-button>
              <el-dropdown trigger="click" :disabled="saving || !row.removable.length" @command="code => remove(row, code)">
                <el-button size="small" type="danger" :disabled="saving || !row.removable.length">
                  {{ $t('common.delete') }} ▾
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item v-for="code in row.removable" :key="code" :command="code">
                      {{ typeName(code) }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <div class="pagination-wrapper">
        <el-pagination v-model:current-page="page.index" v-model:page-size="page.size" :total="page.total"
                       :page-sizes="[10, 20, 50, 100]" layout="total, sizes, prev, pager, next, jumper"
                       @change="loadRows" />
      </div>
    </el-card>

    <el-dialog v-model="importDialogVisible" :title="label('importExcel')" width="min(580px, 94vw)"
               append-to-body destroy-on-close :close-on-click-modal="false"
               :show-close="!importing" :close-on-press-escape="!importing">
      <div class="import-dialog-body">
        <div class="import-actions">
          <el-button :loading="downloading === 'template'" :disabled="!!downloading || importing"
                     @click="download('template')">
            {{ label('template') }}
          </el-button>
          <input ref="picker" type="file" accept=".xlsx" hidden @change="selectImportFile" />
          <el-button :disabled="importing" @click="picker.click()">{{ label('chooseFile') }}</el-button>
        </div>
        <p v-if="importFile" class="import-file-name" aria-live="polite">{{ importFile.name }}</p>
        <p>{{ label('importHint') }}</p>
      </div>
      <template #footer>
        <el-button :disabled="importing" @click="importDialogVisible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="importing" :disabled="!importFile || saving" @click="importExcel">
          {{ label('startImport') }}
        </el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="visible" :title="label(original ? 'edit' : 'add')"
               :width="original ? 'min(920px, 94vw)' : 'min(760px, 94vw)'"
               append-to-body destroy-on-close :close-on-click-modal="false" :show-close="!saving" :close-on-press-escape="!saving">
      <el-form :model="form" label-width="auto" :disabled="saving" @submit.prevent="save">
        <template v-if="original">
          <div class="employee-summary">
            <div><span>{{ label('employee') }}</span>{{ employeeName(original) }}</div>
            <div><span>{{ label('year') }}</span>{{ form.year }}</div>
          </div>
          <section v-for="item in form.items" :key="item.leaveType" class="leave-section">
            <el-divider content-position="left">
              <strong>{{ typeName(item.leaveType) }}</strong>
            </el-divider>
            <span v-if="!item.recordCount">{{ label('missing') }}</span>
            <el-tag v-else-if="item.recordCount > 1" type="warning">
              {{ label('duplicate', { count: item.recordCount }) }}
            </el-tag>
            <div v-else class="leave-hours">
              <el-form-item :label="label('render')">
                <el-input-number v-model="item.renderHours" :min="0" :max="9999.99" :precision="2"
                                 :aria-label="typeName(item.leaveType) + ' ' + label('render')" />
              </el-form-item>
              <el-form-item :label="label('used')">{{ item.used }}</el-form-item>
              <el-form-item :label="label('remaining')">
                {{ item.renderHours == null ? '—' : difference(item.renderHours, item.used) }}
              </el-form-item>
            </div>
          </section>
          <el-alert v-if="belowUsed" type="error" :closable="false" style="margin-top: 16px"
                    :title="label('hoursError')" />
        </template>
        <div v-else class="add-balance">
          <el-form-item class="employee-field" :label="label('employee')" required>
            <el-select v-model="form.userId" filterable remote clearable :remote-method="searchEmployees"
                       :loading="searching" :placeholder="label('keyword')">
              <el-option v-for="person in employees" :key="person.userId" :label="employeeName(person)" :value="person.userId" />
            </el-select>
          </el-form-item>
          <el-form-item :label="label('year')" required>
            <el-date-picker v-model="form.year" type="year" value-format="YYYY" :clearable="false" style="width: 100%" />
          </el-form-item>
          <el-form-item :label="label('type')" required>
            <el-select v-model="form.leaveType">
              <el-option v-for="type in balanceTypes" :key="type.leaveType" :value="type.leaveType" :label="type.leaveTypeName" />
            </el-select>
          </el-form-item>
          <el-form-item :label="label('render')" required>
            <el-input-number v-model="form.renderHours" :min="0" :max="9999.99" :precision="2" />
          </el-form-item>
          <el-form-item :label="label('remaining')">{{ form.renderHours ?? '—' }}</el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button :disabled="saving" @click="visible = false">{{ $t('common.cancel') }}</el-button>
        <el-button type="primary" :loading="saving" :disabled="!canSave" @click="save">{{ $t('common.save') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { ElMessageBox } from 'element-plus'
import { Filter } from '@element-plus/icons-vue'
import { ElMessage, reportError } from '@/utils/message'
import { post, postBlob } from '@/utils/request'
import { LEAVE_BALANCE_API as api } from '@/config/api/hr/basic-info/leavebalance'

const { t, locale } = useI18n()
const isEnglish = computed(() => locale.value === 'en-US')
const label = (key, params) => t(`hr.balance.${key}`, params)
const currentYear = () => String(new Date().getFullYear())
const defaultFilters = () => ({ year: currentYear(), userNo: '', userName: '', leaveType: '' })
const filters = reactive(defaultFilters())
const draft = reactive(defaultFilters())
const filterDialogVisible = ref(false)
const picker = ref(null)
const importDialogVisible = ref(false)
const importFile = ref(null)
const importing = ref(false)
const downloading = ref('')
const page = reactive({ index: 1, size: 20, total: 0 })
const rows = ref([])
const types = ref([])
const loading = ref(false)
const codes = ['Sick', 'Annual', 'Personal']
const filterTypes = computed(() => types.value.filter(type => ['Annual', 'Personal'].includes(type.leaveType)))
const balanceTypes = computed(() => types.value.filter(type => ['Sick', 'Annual'].includes(type.leaveType)))
const visibleTypes = computed(() => filters.leaveType ? [filters.leaveType] :
  codes.filter(code => code !== 'Personal' || rows.value.some(row => row.details.Personal)))
const typeName = code => types.value.find(item => item.leaveType === code)?.leaveTypeName ||
  (codes.includes(code) ? label(code.toLowerCase()) : code)
const employeeName = person => [person.userNo, person.userName, person.departmentName].filter(Boolean).join(' · ')
const difference = (a, b) => Number((a - b).toFixed(2))
const usedHours = row => difference(row.renderHours, row.remainingHours)
const hourColumns = [
  { key: 'render', enWidth: 94, value: row => row.renderHours },
  { key: 'used', enWidth: 76, value: usedHours },
  { key: 'remaining', enWidth: 108, value: row => row.remainingHours }
]

function openFilter() {
  Object.assign(draft, filters)
  filterDialogVisible.value = true
}

function applyFilter() {
  Object.assign(filters, draft)
  filterDialogVisible.value = false
  search()
}

function queryParams() {
  return { ...filters, year: Number(filters.year) || null }
}

async function download(action) {
  if (downloading.value) return
  downloading.value = action
  try {
    const response = await postBlob(api[action], action === 'export' ? queryParams() : null, { timeout: 120000 })
    const url = URL.createObjectURL(response.data)
    const link = document.createElement('a')
    link.href = url
    link.download = label(action === 'export' ? 'exportName' : 'templateName') + '.xlsx'
    link.click()
    setTimeout(() => URL.revokeObjectURL(url), 1000)
  } catch (error) {
    reportError(error)
  } finally {
    downloading.value = ''
  }
}

function openImportDialog() {
  importFile.value = null
  importDialogVisible.value = true
}

function selectImportFile(event) {
  const file = event.target.files[0]
  event.target.value = ''
  if (!file || importing.value) return
  importFile.value = null
  if (!/\.xlsx$/i.test(file.name) || !file.size || file.size > 5 * 1024 * 1024) {
    ElMessage.warning(label('fileError'))
    return
  }
  importFile.value = file
}

async function importExcel() {
  const file = importFile.value
  if (!file || saving.value) return
  saving.value = true
  importing.value = true
  try {
    const body = new FormData()
    body.append('file', file)
    const result = await post(api.import, body, { timeout: 120000, skipDedupe: true })
    importDialogVisible.value = false
    ElMessage.success(label('imported', { count: result.data }))
    search()
  } catch (error) {
    reportError(error)
  } finally {
    importing.value = false
    saving.value = false
  }
}

let listRequest = 0
async function loadRows() {
  const request = ++listRequest
  loading.value = true
  try {
    const result = await post(api.page, {
      ...queryParams(), pageIndex: page.index, pageSize: page.size
    })
    if (request !== listRequest) return
    rows.value = result.data.map(row => {
      const details = Object.fromEntries(row.balances.map(item => [item.leaveType, item]))
      const removable = codes.filter(code => (!filters.leaveType || code === filters.leaveType) &&
        details[code]?.recordCount === 1 && usedHours(details[code]) === 0)
      return { ...row, details, removable }
    })
    page.total = result.totalCount
  } catch (error) {
    if (request === listRequest) reportError(error)
  } finally {
    if (request === listRequest) loading.value = false
  }
}

function search() {
  page.index = 1
  loadRows()
}

function reset() {
  Object.assign(filters, defaultFilters())
  search()
}

const visible = ref(false)
const saving = ref(false)
const original = ref(null)
const form = ref({})
const editableItems = computed(() => (form.value.items || []).filter(item => item.recordCount === 1))
const belowUsed = computed(() => editableItems.value.some(item => item.renderHours < item.used))
const canSave = computed(() => {
  if (saving.value || !form.value.userId || !form.value.year) return false
  if (!original.value) return !!form.value.leaveType && Number.isFinite(form.value.renderHours)
  return editableItems.value.length > 0 && !belowUsed.value &&
    editableItems.value.every(item => Number.isFinite(item.renderHours))
})
const employees = ref([])
const searching = ref(false)
let employeeRequest = 0

async function searchEmployees(query) {
  const request = ++employeeRequest
  const keyword = query.trim()
  employees.value = []
  searching.value = !!keyword
  if (!keyword) return
  try {
    const result = await post(api.employees, new URLSearchParams({ keyword }))
    if (request === employeeRequest) employees.value = result.data
  } catch (error) {
    if (request === employeeRequest) reportError(error)
  } finally {
    if (request === employeeRequest) searching.value = false
  }
}

function snapshot(row, leaveType) {
  const detail = row.details[leaveType]
  return {
    userId: row.userId, year: row.year, leaveType,
    originalRenderHours: detail?.renderHours, originalRemainingHours: detail?.remainingHours
  }
}

function openEditor(row) {
  original.value = row || null
  searchEmployees('')
  if (row) {
    const items = codes.filter(code => code !== 'Personal' || row.details.Personal).map(code => {
      const detail = row.details[code]
      return {
        ...snapshot(row, code),
        recordCount: detail?.recordCount,
        renderHours: detail?.renderHours,
        used: detail?.recordCount === 1 ? usedHours(detail) : null
      }
    })
    form.value = { userId: row.userId, year: String(row.year), items }
  } else {
    form.value = {
      userId: '', year: filters.year || currentYear(),
      leaveType: balanceTypes.value.some(type => type.leaveType === filters.leaveType) ? filters.leaveType : '',
      renderHours: undefined
    }
  }
  visible.value = true
}

async function save() {
  if (!canSave.value) return
  saving.value = true
  try {
    if (original.value) {
      const changes = editableItems.value.filter(item => item.renderHours !== item.originalRenderHours)
      if (changes.length) {
        await post(api.update, changes.map(item => ({
          ...snapshot(original.value, item.leaveType), renderHours: item.renderHours
        })))
      }
    } else {
      await post(api.insert, { ...form.value, year: Number(form.value.year) })
    }
    visible.value = false
    ElMessage.success(t('common.saveSuccess'))
    if (!original.value) {
      Object.assign(filters, { year: form.value.year, leaveType: form.value.leaveType,
        userName: '', userNo: employees.value.find(person => person.userId === form.value.userId)?.userNo || '' })
      page.index = 1
    }
    await loadRows()
  } catch (error) {
    reportError(error)
  } finally {
    saving.value = false
  }
}

async function remove(row, code) {
  try {
    await ElMessageBox.confirm(label('deleteConfirm', {
      employee: employeeName(row), year: row.year, type: typeName(code)
    }), t('common.warning'), { type: 'warning', confirmButtonText: t('common.delete'), cancelButtonText: t('common.cancel') })
    saving.value = true
    await post(api.delete, snapshot(row, code))
    ElMessage.success(label('deleted'))
    if ((filters.leaveType || row.balances.length === 1) && rows.value.length === 1 && page.index > 1) page.index--
    await loadRows()
  } catch (error) {
    if (error !== 'cancel' && error !== 'close') reportError(error)
  } finally {
    saving.value = false
  }
}

onMounted(async () => {
  loadRows()
  try {
    types.value = (await post(api.types)).data
  } catch (error) {
    reportError(error)
  }
})
</script>

<style scoped>
@import '@/assets/styles/conventionalTablePage.css';

.conventional-table-container { min-width: 0; }
.conventional-filter-form { row-gap: 12px; }
.excel-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.excel-actions .el-button { margin-left: 0; }
.import-dialog-body { padding-block: 12px; }
.import-actions { display: flex; flex-wrap: wrap; gap: 12px; }
.import-actions .el-button { margin-left: 0; }
.import-file-name { overflow-wrap: anywhere; }

.balance-filter,
.add-balance {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  column-gap: 24px;
}

.table-container { min-width: 0; }
.conventional-table .el-dropdown { margin-left: 10px; vertical-align: middle; }

.add-balance .employee-field { grid-column: 1 / -1; }
.add-balance .el-form-item { min-width: 0; }
.add-balance .el-input-number { width: 100%; }

@media (max-width: 720px) {
  .balance-filter, .add-balance { grid-template-columns: minmax(0, 1fr); }
}

.employee-summary,
.leave-hours {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px 32px;
  color: var(--el-text-color-primary);
}

.employee-summary { justify-content: space-between; padding: 4px 12px; }
.employee-summary span { margin-right: 12px; color: var(--el-text-color-secondary); }
.leave-section { padding: 0 12px 6px; }
.leave-section .el-divider { margin: 24px 0 20px; }
.leave-hours { font-variant-numeric: tabular-nums; }
.leave-hours .el-form-item { flex: 1 0 auto; margin-bottom: 0; }
.leave-hours .el-input-number { width: 184px; }
</style>
