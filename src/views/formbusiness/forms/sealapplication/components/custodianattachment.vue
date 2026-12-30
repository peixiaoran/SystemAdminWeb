<template>
  <div class="custodian-attachment">
    <input v-if="editable" ref="fileInputRef" type="file" multiple style="display: none;" @change="onFileChange" />
    <div v-if="editable" class="upload-actions">
      <el-button size="small" style="height: 28px; padding: 0 12px; font-size: 13px;" type="primary" plain :loading="uploading" :disabled="uploading" @click="openFilePicker">
        <el-icon><Upload /></el-icon>
        {{ t('formbusiness.sealapplication.uploadFile') }}
      </el-button>
    </div>
    <el-table :data="modelValue" border size="small" class="attachment-table" :empty-text="t('common.noData')">
      <el-table-column type="index" width="55" align="center" label="#" />
      <el-table-column :label="t('formbusiness.sealapplication.fileName')" min-width="200">
        <template #default="{ row }">
          <span class="attachment-name" :title="row.attachmentName">{{ row.attachmentName }}</span>
        </template>
      </el-table-column>
      <el-table-column :label="t('formbusiness.sealapplication.fileSize')" width="110" align="center">
        <template #default="{ row }">{{ formatFileSize(row.attachmentSize) }}</template>
      </el-table-column>
      <el-table-column v-if="editable || canDownload" :label="t('common.operation')" :width="editable && canDownload ? 180 : 120" align="center">
        <template #default="{ row, $index }">
          <el-button
            v-if="canDownload"
            type="primary"
            link
            size="small"
            :loading="attachmentActionKeys.has(getAttachmentKey(row))"
            :disabled="attachmentActionKeys.has(getAttachmentKey(row))"
            @click="handleDownload(row)"
          >{{ t('formbusiness.sealapplication.download') }}</el-button>
          <el-button
            v-if="editable"
            type="danger"
            link
            size="small"
            :loading="attachmentActionKeys.has(getAttachmentKey(row))"
            :disabled="attachmentActionKeys.has(getAttachmentKey(row))"
            @click="removeAttachment(row, $index)"
          >{{ t('formbusiness.sealapplication.deleteFile') }}</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { Upload } from '@element-plus/icons-vue'
import i18n from '@/i18n'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { UPLOAD_API_TIMEOUT } from '@/config/api/base'
import {
  UPLOAD_CUSTODIAN_ATTACHMENT_API,
  DELETE_CUSTODIAN_ATTACHMENT_API
} from '@/config/api/formbusiness/forms/sealapplication'
import { resolveFileUrl, downloadFileFromUrl } from '@/utils/fileUrl'

const { t } = i18n.global

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  formId: { type: String, default: '' },
  editable: { type: Boolean, default: true },
  canDownload: { type: Boolean, default: true }
})

const emit = defineEmits(['update:modelValue'])

const fileInputRef = ref(null)
const uploading = ref(false)
const attachmentActionKeys = reactive(new Set())

function openFilePicker () {
  if (uploading.value) return
  fileInputRef.value?.click()
}

function onFileChange (event) {
  const files = Array.from(event?.target?.files || [])
  if (files.length > 0) uploadFiles(files)
}

async function uploadFiles (filesToUpload) {
  if (!props.formId) {
    ElMessage.warning(t('formbusiness.sealapplication.workflowNeedFormId'))
    return
  }
  uploading.value = true
  try {
    const formData = new window.FormData()
    formData.append('formId', String(props.formId))
    for (const item of filesToUpload) {
      if (item instanceof File) {
        formData.append('files', item, item.name)
      }
    }
    const res = await post(UPLOAD_CUSTODIAN_ATTACHMENT_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true,
      timeout: UPLOAD_API_TIMEOUT,
      silentForbiddenError: false
    })

    const files = Array.isArray(res.data) ? res.data : []
    emit('update:modelValue', [...props.modelValue, ...files])
    ElMessage.success(res.message || t('formbusiness.sealapplication.uploadSuccess'))
  } catch (error) {
    reportError(error, t('formbusiness.sealapplication.uploadFailed'))
  } finally {
    uploading.value = false
    if (fileInputRef.value) fileInputRef.value.value = ''
  }
}

function formatFileSize (sizeKB) {
  if (!sizeKB && sizeKB !== 0) return '-'
  const size = Number(sizeKB)
  if (size < 1024) return `${size} KB`
  return `${(size / 1024).toFixed(2)} MB`
}

function getAttachmentKey (row) {
  return String(row?.attachmentId ?? '') || String(row?.attachmentPath ?? '')
}

async function handleDownload (file) {
  const url = resolveFileUrl(file?.attachmentPath)
  if (!url) return
  const key = getAttachmentKey(file)
  if (attachmentActionKeys.has(key)) return
  attachmentActionKeys.add(key)
  try {
    await downloadFileFromUrl(url, file?.attachmentName)
  } finally {
    attachmentActionKeys.delete(key)
  }
}

async function removeAttachment (file, idx) {
  const key = getAttachmentKey(file)
  if (attachmentActionKeys.has(key)) return
  attachmentActionKeys.add(key)
  try {
    const formData = new window.FormData()
    formData.append('attachmentId', String(file?.attachmentId ?? ''))
    await post(DELETE_CUSTODIAN_ATTACHMENT_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true,
      silentForbiddenError: false
    })
    emit('update:modelValue', props.modelValue.filter((_, index) => index !== idx))
  } catch (error) {
    reportError(error, t('formbusiness.sealapplication.deleteFailed'))
  } finally {
    attachmentActionKeys.delete(key)
  }
}
</script>

<style scoped>
.custodian-attachment {
  width: 100%;
}

.upload-actions {
  margin-bottom: 10px;
}

.attachment-table {
  width: 100%;
}

.attachment-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  display: inline-block;
  max-width: 100%;
  vertical-align: middle;
}
</style>
