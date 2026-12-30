<template>
  <div class="leave-form-page">
    <el-config-provider :locale="elementPlusLocale">
    <FormSkeleton v-if="loading && !resultState.visible" readonly />

    <el-card
      v-else-if="resultState.visible"
      class="leave-form-card result-card"
      :class="{ 'result-card--forbidden': resultState.variant === 'forbidden' }"
      shadow="never"
    >
      <div v-if="resultState.variant === 'forbidden'" class="forbidden-result">
        <div class="forbidden-result__visual" aria-hidden="true">
          <span class="forbidden-result__orbit forbidden-result__orbit--one"></span>
          <span class="forbidden-result__orbit forbidden-result__orbit--two"></span>
          <span class="forbidden-result__icon-wrap">
            <el-icon class="forbidden-result__icon"><Lock /></el-icon>
          </span>
        </div>
        <p class="forbidden-result__eyebrow">{{ t('formbusiness.publicform.forbiddenViewEyebrow') }}</p>
        <h2 class="forbidden-result__title">{{ t('formbusiness.publicform.forbiddenViewTitle') }}</h2>
        <p class="forbidden-result__desc">{{ t('formbusiness.publicform.forbiddenViewSubTitle') }}</p>
        <span class="result-back-link" @click="closeCurrentPage">[ {{ t('formbusiness.sealapplication.backToFormPending') }} ]</span>
      </div>
      <el-result
        v-else
        class="result-content"
        :class="{ 'result-content--bad-request': resultState.variant === 'badRequest' }"
        :icon="resultState.status"
        :title="resultState.variant === 'badRequest' ? resultState.detailMessage : t(resultState.titleKey)"
      >
        <template #sub-title>
          <p v-if="resultState.variant === 'badRequest'" class="sealapplication-bad-request-desc">
            {{ t('formbusiness.sealapplication.badRequestHint') }}
          </p>
          <span v-else class="result-subtitle-text">{{ t(resultState.subTitleKey) }}</span>
        </template>
        <template #extra>
          <div class="result-actions">
            <span class="result-back-link" @click="closeCurrentPage">[ {{ t('formbusiness.sealapplication.backToFormPending') }} ]</span>
          </div>
        </template>
      </el-result>
    </el-card>

    <template v-else>
    <el-card class="leave-form-card" shadow="never">
      <div class="form-title-row">
        <h2 class="form-title">{{ t('formbusiness.sealapplication.formTitle') }}</h2>
      </div>
      <el-divider style="margin: 22px 0;"></el-divider>

      <el-form label-width="100px" class="leave-form">

        <el-row :gutter="16" class="basic-info-row" style="justify-content: flex-start;">
          <el-col v-if="isStepFieldVisible('FormNo')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.formNo')">
              <KeywordHighlightField :value="form.formNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('ApplyDate')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applyDate')">
              <KeywordHighlightField :value="form.applyDate" :keyword="searchKeyword" :prefix-icon="Calendar" style="width: 100%;" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row
          :gutter="16"
          align="middle"
          class="basic-info-row"
        >
          <el-col v-if="isStepFieldVisible('UserNo')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantUserNo')">
              <KeywordHighlightField :value="form.applicantUserNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('UserName')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantUserName')">
              <KeywordHighlightField :value="form.applicantUserName" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('Department')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantDeptName')">
              <el-tooltip :content="String(form.applicantDeptName || '')" :disabled="!form.applicantDeptName" placement="top">
                <span style="display: block; width: 100%; min-width: 0;">
                  <KeywordHighlightField :value="form.applicantDeptName" :keyword="searchKeyword" style="width: 100%;" />
                </span>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider></el-divider>

        <el-row v-if="isStepFieldVisible('SealCompany')" :gutter="16">
          <el-col :span="16">
            <el-form-item :label="t('formbusiness.sealapplication.sealCompany')">
              <el-select v-model="form.sealCompany" disabled :placeholder="t('formbusiness.sealapplication.pleaseSelectSealCompany')">
                <el-option v-if="form.sealCompany" :label="form.sealCompanyName || form.sealCompany" :value="form.sealCompany" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealDocName')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealDocName')">
              <KeywordHighlightField :value="form.sealDocName" :keyword="searchKeyword" multiline :rows="3" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealCategory')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealCategory')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.sealOfficial" disabled>{{ t('formbusiness.sealapplication.sealOfficial') }}</el-checkbox>
                <el-checkbox v-model="form.sealStamp" disabled>{{ t('formbusiness.sealapplication.sealStamp') }}</el-checkbox>
                <el-checkbox v-model="form.sealSigningBar" disabled>{{ t('formbusiness.sealapplication.sealSigningBar') }}</el-checkbox>
                <el-checkbox v-model="form.sealContract" disabled>{{ t('formbusiness.sealapplication.sealContract') }}</el-checkbox>
                <el-checkbox v-model="form.sealOther" disabled>{{ t('formbusiness.sealapplication.sealOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="form.sealOther && isStepFieldVisible('SealCategory')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealOtherDesc')">
              <KeywordHighlightField :value="form.sealOtherDesc" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center" class="section-divider">{{ t('formbusiness.sealapplication.sealPurpose') }}</el-divider>

        <el-row v-if="isStepFieldVisible('Counterparty')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.counterparty')">
              <KeywordHighlightField :value="form.counterparty" :keyword="searchKeyword" multiline :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealReason')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealReason')">
              <KeywordHighlightField :value="form.sealReason" :keyword="searchKeyword" multiline :rows="2" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="isStepFieldVisible('IsContract')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.isContract')">
              <el-radio-group v-model="form.isContract" disabled>
                <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="isContract && isStepFieldVisible('SealLocation')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.sealLocation')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.sealLocationLocal" disabled>{{ t('formbusiness.sealapplication.sealLocationLocal') }}</el-checkbox>
                <el-checkbox v-model="form.sealLocationTaipei" disabled>{{ t('formbusiness.sealapplication.sealLocationTaipei') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isContract && isStepFieldVisible('ContractType')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.contractType')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.contractTypeConfidential" disabled>{{ t('formbusiness.sealapplication.contractTypeConfidential') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeSales" disabled>{{ t('formbusiness.sealapplication.contractTypeSales') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeLease" disabled>{{ t('formbusiness.sealapplication.contractTypeLease') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeMaintenance" disabled>{{ t('formbusiness.sealapplication.contractTypeMaintenance') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeFixedAsset" disabled>{{ t('formbusiness.sealapplication.contractTypeFixedAsset') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeContracting" disabled>{{ t('formbusiness.sealapplication.contractTypeContracting') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeLabor" disabled>{{ t('formbusiness.sealapplication.contractTypeLabor') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeSupplier" disabled>{{ t('formbusiness.sealapplication.contractTypeSupplier') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeOther" disabled>{{ t('formbusiness.sealapplication.contractTypeOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isNonContract && isStepFieldVisible('NonContractType')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.nonContractType')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.nonContractAcceptance" disabled>{{ t('formbusiness.sealapplication.nonContractAcceptance') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractCustoms" disabled>{{ t('formbusiness.sealapplication.nonContractCustoms') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractPacking" disabled>{{ t('formbusiness.sealapplication.nonContractPacking') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractInvoice" disabled>{{ t('formbusiness.sealapplication.nonContractInvoice') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractStatement" disabled>{{ t('formbusiness.sealapplication.nonContractStatement') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractOther" disabled>{{ t('formbusiness.sealapplication.nonContractOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="showSupplierFields && isStepFieldVisible('SupplierCode')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.supplierCode')">
              <KeywordHighlightField :value="form.supplierCode" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="showSupplierFields && isStepFieldVisible('PurchaseOrderNo')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.purchaseOrderNo')">
              <KeywordHighlightField :value="form.purchaseOrderNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="isContract && isStepFieldVisible('LegalNo')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.legalNo')">
              <KeywordHighlightField :value="form.legalNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('VoidOrderNo')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.voidOrderNo')">
              <KeywordHighlightField :value="form.voidOrderNo" :keyword="searchKeyword" />
            </el-form-item>
          </el-col>
        </el-row>

        <template v-if="isContract && isStepFieldVisible('ContractContent')">
          <el-divider content-position="center" class="section-divider">{{ t('formbusiness.sealapplication.contractContent') }}</el-divider>

          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item :label="t('formbusiness.sealapplication.contractSubject')">
                <KeywordHighlightField :value="form.contractSubject" :keyword="searchKeyword" multiline :rows="2" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.contractYears')">
                <KeywordHighlightField :value="contractYearsText" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item :label="t('formbusiness.sealapplication.contractPeriod')">
                <KeywordHighlightField :value="contractPeriodText" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.contractQuantity')">
                <KeywordHighlightField :value="contractQuantityText" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.contractPrice')">
                <el-radio-group v-model="form.contractPriceType" disabled>
                  <el-radio value="Monthly">{{ t('formbusiness.sealapplication.priceMonthly') }}</el-radio>
                  <el-radio value="Total">{{ t('formbusiness.sealapplication.priceTotal') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" class="seal-amount-row">
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.currency')">
                <el-select v-model="form.currency" disabled :placeholder="t('formbusiness.sealapplication.pleaseSelectCurrency')">
                  <el-option v-if="form.currency" :label="form.currencyName || form.currency" :value="form.currency" />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.amountExclTax')">
                <KeywordHighlightField :value="amountExclTaxText" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.amountInclTax')">
                <KeywordHighlightField :value="amountInclTaxText" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.guarantee')">
                <KeywordHighlightField :value="form.guarantee" :keyword="searchKeyword" />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.acceptanceDefined')" label-width="210px">
                <el-radio-group v-model="form.acceptanceDefined" disabled>
                  <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                  <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <el-row v-if="isStepFieldVisible('RequiredDocs')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.requiredDocs')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.reqDocContract" disabled>{{ t('formbusiness.sealapplication.reqDocContract') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocSpec" disabled>{{ t('formbusiness.sealapplication.reqDocSpec') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocQuotation" disabled>{{ t('formbusiness.sealapplication.reqDocQuotation') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocAcceptance" disabled>{{ t('formbusiness.sealapplication.reqDocAcceptance') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocOther" disabled>{{ t('formbusiness.sealapplication.reqDocOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('LegalConfirm')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.legalConfirm')">
              <div class="legal-confirm-list">
                <div class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalDocsComplete') }}</span>
                  <el-radio-group v-model="form.legalDocsComplete" disabled>
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </div>
                <div class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalAmountConsistent') }}</span>
                  <el-radio-group v-model="form.legalAmountConsistent" disabled>
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </div>
                <div class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalIsStandardContract') }}</span>
                  <el-radio-group v-model="form.legalIsStandardContract" disabled>
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <div v-if="isStepFieldVisible('LegalConfirm')" class="legal-note-box">
          <div class="legal-note-title">{{ t('formbusiness.sealapplication.legalNoteTitle') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote1') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote2') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote3') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote4') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote5') }}</div>
          <div class="legal-note-line">{{ t('formbusiness.sealapplication.legalNote6') }}</div>
        </div>

        <!-- 普通附件 -->
        <el-row v-if="isStepFieldVisible('Upload') || generalAttachments.length > 0" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.attachments')">
              <el-table :data="generalAttachments" border size="small" class="attachment-table" :empty-text="t('common.noData')">
                <el-table-column type="index" width="55" align="center" label="#" />
                <el-table-column :label="t('formbusiness.sealapplication.fileName')" min-width="220">
                  <template #default="{ row }">
                    <span class="attachment-name" :title="row.attachmentName" v-html="highlightKeywordHtml(row.attachmentName, searchKeyword)"></span>
                  </template>
                </el-table-column>
                <el-table-column :label="t('formbusiness.sealapplication.fileSize')" width="110" align="center">
                  <template #default="{ row }">{{ formatFileSize(row.attachmentSize) }}</template>
                </el-table-column>
                <el-table-column :label="t('common.operation')" width="120" align="center">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      link
                      size="small"
                      :loading="attachmentActionKeys.has(getAttachmentKey(row))"
                      :disabled="attachmentActionKeys.has(getAttachmentKey(row))"
                      @click="handleDownload(row)"
                    >{{ t('formbusiness.sealapplication.download') }}</el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 保管人用印单（独立附件控件，只读） -->
        <el-row v-if="showCustodianUpload" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.custodianUpload')">
              <CustodianAttachment
                v-model="custodianAttachments"
                :form-id="form.formId"
                :editable="false"
                :can-download="canDownloadCustodian"
              />
            </el-form-item>
          </el-col>
        </el-row>


        <!-- 加审人员：固定 5 行，顺序 1-5（查看页只读，无操作列） -->
        <el-divider v-if="isAddReviewVisible()" class="add-review-divider"></el-divider>

        <el-row v-if="isAddReviewVisible()" :gutter="16" class="add-review-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.addReview')">
              <el-table :data="addReviewRows" border size="small" class="add-review-table" :empty-text="t('common.noData')">
                <el-table-column
                  prop="sortOrder"
                  :label="t('formbusiness.sealapplication.addReviewSortOrder')"
                  width="70"
                  align="center"
                />
                <el-table-column
                  :label="t('formbusiness.sealapplication.addReviewDepartment')"
                  min-width="180"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.deptName, searchKeyword)"></span>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="t('formbusiness.sealapplication.addReviewUserNo')"
                  width="130"
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.userNo, searchKeyword)"></span>
                  </template>
                </el-table-column>
                <el-table-column
                  :label="t('formbusiness.sealapplication.addReviewUserName')"
                  width="190"
                  show-overflow-tooltip
                >
                  <template #default="{ row }">
                    <span v-html="highlightKeywordHtml(row.userName, searchKeyword)"></span>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item class="form-actions-form-item">
              <div class="form-actions-row">
                <div v-if="String(form.formStatus ?? '').trim().toLowerCase() !== 'approved'" class="workflow-view-entry">
                  <div class="workflow-view-hint">
                    <span class="workflow-view-hint-text">{{ t('formbusiness.sealapplication.viewFullWorkflowHint') }}</span>
                  </div>
                  <el-tooltip :content="t('formbusiness.sealapplication.viewFullWorkflow')" placement="top">
                    <span
                      class="workflow-view-icon"
                      :class="{ 'is-disabled': !form.formId }"
                      @click="openWorkflowDrawer"
                    >
                      <el-icon class="workflow-standard-icon"><Share /></el-icon>
                    </span>
                  </el-tooltip>
                </div>
              </div>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
    </el-card>

    <ReviewLogCard :records="reviewRecordList" i18n-prefix="formbusiness.sealapplication" :show-user-sub-row="false" />

    </template>

    <WorkflowDrawer
      :visible="workflowDrawerVisible"
      @update:visible="workflowDrawerVisible = $event"
      :loading="workflowDrawerLoading"
      :overview="workflowOverview"
      i18n-prefix="formbusiness.sealapplication"
    />
    </el-config-provider>
  </div>
</template>

<script setup>
import { Share } from '@element-plus/icons-vue'
import { reactive, ref, computed, onMounted } from 'vue'
import i18n from '@/i18n'
import { ElMessage, reportError } from '@/utils/message'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import { Lock, Calendar } from '@element-plus/icons-vue'
import ReviewLogCard from '../components/reviewlogcard.vue'
import FormSkeleton from '../components/formskeleton.vue'
import WorkflowDrawer from '../components/workflowdrawer.vue'
import KeywordHighlightField from '../components/keywordhighlightfield.vue'
import CustodianAttachment from './components/custodianattachment.vue'
import { post } from '@/utils/request'
import { useFormMailEntry } from '@/composables/useFormReviewActions'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import { MODULE_API } from '@/config/api/modulemenu/menu'
import { GET_SEALAPPLICATION_API, GET_FULL_REVIEW_FLOW_API } from '@/config/api/formbusiness/forms/sealapplication'
import { resolveFileUrl, downloadFileFromUrl } from '@/utils/fileUrl'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePMenuStore } from '@/stores/pmenu'
import { resolveRouteKeyword, highlightKeywordHtml } from '@/utils/keywordHighlight'
import '@/assets/styles/keywordHighlight.css'

const { t, locale } = i18n.global


const elementPlusLocale = computed(() => (locale.value === 'en-US' ? en : zhCn))

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const pmenuStore = usePMenuStore()

const searchKeyword = ref('')
const loading = ref(true)

const workflowDrawerVisible = ref(false)
const workflowDrawerLoading = ref(false)
const workflowOverview = reactive({
  formId: '',
  rejectCount: 0,
  stepReviewList: []
})

const resultState = reactive({
  visible: false,
  variant: 'standard',
  detailMessage: '',
  status: 'success',
  titleKey: 'formbusiness.sealapplication.approvalResultTitle',
  subTitleKey: 'formbusiness.sealapplication.approvalResultSubTitle'
})

const reviewRecordList = ref([])
const generalAttachments = ref([])
const custodianAttachments = ref([])
const attachmentActionKeys = reactive(new Set())
const stepFieldPermissionMap = ref({})

/* ---------------- 加审人员（查看页只读） ---------------- */

const ADD_REVIEW_MAX_ROWS = 5
// 后端加审字典存在 AddReivew 拼写，两种键都判断，避免键名不匹配时误放行
const ADD_REVIEW_FIELD_KEYS = ['AddReview', 'AddReivew']

const createAddReviewRows = () =>
  Array.from({ length: ADD_REVIEW_MAX_ROWS }, (_, idx) => ({
    sortOrder: idx + 1,
    userId: '',
    userNo: '',
    userName: '',
    deptName: ''
  }))

const addReviewRows = ref(createAddReviewRows())

/** 详情反填：按 sortOrder 归位，顺序缺失或越界则顺延填入空行 */
function applyAddReviewList (list) {
  const rows = createAddReviewRows()
  if (Array.isArray(list)) {
    for (const item of list) {
      if (!item) continue
      const userId = item.userId
      if (userId == null || String(userId) === '') continue
      const sortOrder = Number(item.sortOrder)
      const row = (Number.isInteger(sortOrder) && sortOrder >= 1 && sortOrder <= ADD_REVIEW_MAX_ROWS)
        ? rows[sortOrder - 1]
        : rows.find((r) => !r.userId)
      if (!row) continue
      row.userId = String(userId)
      row.userNo = item.userNo ?? ''
      row.userName = item.userName ?? ''
      row.deptName = item.deptName ?? ''
    }
  }
  addReviewRows.value = rows
}

// 权限键缺失时 isStepFieldVisible 默认返回 true，故用 every：任一拼写判否即隐藏
function isAddReviewVisible () {
  return ADD_REVIEW_FIELD_KEYS.every((key) => isStepFieldVisible(key))
}

const form = reactive({
  formId: '',
  currentStepId: '',
  formNo: '',
  formStatus: '',
  formStatusName: '',
  applyDate: '',
  applicantUserNo: '',
  applicantUserName: '',
  applicantDeptName: '',
  sealCompany: '',
  sealCompanyName: '',
  sealDocName: '',
  sealOfficial: false,
  sealStamp: false,
  sealSigningBar: false,
  sealContract: false,
  sealOther: false,
  sealOtherDesc: '',
  counterparty: '',
  supplierCode: '',
  sealReason: '',
  isContract: null,
  legalNo: '',
  contractTypeConfidential: false,
  contractTypeSales: false,
  contractTypeLease: false,
  contractTypeMaintenance: false,
  contractTypeFixedAsset: false,
  contractTypeContracting: false,
  contractTypeLabor: false,
  contractTypeSupplier: false,
  contractTypeOther: false,
  nonContractAcceptance: false,
  nonContractCustoms: false,
  nonContractPacking: false,
  nonContractInvoice: false,
  nonContractStatement: false,
  nonContractOther: false,
  purchaseOrderNo: '',
  voidOrderNo: '',
  sealLocationLocal: false,
  sealLocationTaipei: false,
  contractYears: '',
  contractStartDate: '',
  contractEndDate: '',
  contractSubject: '',
  contractQuantity: '',
  contractPriceType: '',
  currency: '',
  currencyName: '',
  amountExclTax: '',
  amountInclTax: '',
  guarantee: '',
  acceptanceDefined: null,
  reqDocContract: false,
  reqDocSpec: false,
  reqDocQuotation: false,
  reqDocAcceptance: false,
  reqDocOther: false,
  legalDocsComplete: null,
  legalAmountConsistent: null,
  legalIsStandardContract: null,
  isCustodianStep: false
})

const isContract = computed(() => form.isContract === true)
const isNonContract = computed(() => form.isContract === false)
const showSupplierFields = computed(() => isContract.value && (form.contractTypeFixedAsset || form.contractTypeContracting))
const showCustodianUpload = computed(() =>
  (isStepFieldVisible('UploadCustodian') || isStepFieldVisible('DownloadCustodian')) &&
  (!form.currentStepId || form.isCustodianStep || custodianAttachments.value.length > 0)
)
const canDownloadCustodian = computed(() => isStepFieldVisible('DownloadCustodian'))

const contractYearsText = computed(() => {
  if (!form.contractYears) return ''
  return `${form.contractYears} ${t('formbusiness.sealapplication.yearsUnit')}`
})

const contractPeriodText = computed(() => {
  if (!form.contractStartDate && !form.contractEndDate) return ''
  return `${form.contractStartDate || ''} ~ ${form.contractEndDate || ''}`
})

const contractQuantityText = computed(() => (form.contractQuantity != null && form.contractQuantity !== '' ? String(form.contractQuantity) : ''))

const amountExclTaxText = computed(() => formatAmountWithUnit(form.amountExclTax))
const amountInclTaxText = computed(() => formatAmountWithUnit(form.amountInclTax))

function formatAmountWithUnit (value) {
  if (value === undefined || value === null || value === '') return ''
  const raw = String(value).replace(/,/g, '').trim()
  if (!/^-?\d+(\.\d+)?$/.test(raw)) return raw
  const sign = raw.startsWith('-') ? '-' : ''
  const unsigned = sign ? raw.slice(1) : raw
  const dot = unsigned.indexOf('.')
  const ip = dot < 0 ? unsigned : unsigned.substring(0, dot)
  const dp = dot < 0 ? '' : unsigned.substring(dot)
  const formatted = sign + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + dp
  return `${formatted} ${t('formbusiness.sealapplication.currencyUnit')}`
}

async function fetchFullReviewFlow () {
  const formId = String(form.formId || '')
  if (!formId) return
  workflowDrawerLoading.value = true
  try {
    const formData = new window.FormData()
    formData.append('formId', formId)
    formData.append('ReviewUserId', String(userStore.userId || ''))
    const res = await post(GET_FULL_REVIEW_FLOW_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      silentForbiddenError: false,
      silentErrorCodes: [400, 403]
    })

    const data = res.data || {}
    workflowOverview.formId = data.formId || ''
    workflowOverview.rejectCount = Number(data.rejectCount) || 0
    workflowOverview.stepReviewList = Array.isArray(data.stepReviewList)
      ? data.stepReviewList
      : (Array.isArray(data.stepReviewFlowList) ? data.stepReviewFlowList : [])
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    if (error.code === 400) showBadRequestResult(error.message)

    workflowDrawerVisible.value = false

    reportError(error, t('formbusiness.sealapplication.workflowLoadFailed'))
  } finally {
    workflowDrawerLoading.value = false
  }
}

function openWorkflowDrawer () {
  if (!form.formId) {
    ElMessage.warning(t('formbusiness.sealapplication.workflowNeedFormId'))
    return
  }
  workflowDrawerVisible.value = true
  fetchFullReviewFlow()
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

function normalizeFieldKey (fieldKey) {
  return String(fieldKey ?? '').replace(/\s+/g, '')
}

function normalizePermissionFlag (val, defaultValue = true) {
  if (val === undefined || val === null || val === '') return defaultValue
  return Number(val) === 1
}

function applyStepFieldPermissions (list) {
  const map = {}
  if (Array.isArray(list)) {
    for (const item of list) {
      const fieldKey = item?.fieldName ?? item?.FieldName ?? item?.fieldKey ?? item?.FieldKey
      if (!fieldKey) continue
      const isVisible = normalizePermissionFlag(item.isVisible ?? item.IsVisible, true)
      const key = normalizeFieldKey(fieldKey)
      const prev = map[key]
      // 同一 fieldKey 在权限列表中出现多次时，取更严格（更受限）的一条，避免被后一条静默覆盖
      map[key] = { isVisible: prev ? (prev.isVisible && isVisible) : isVisible, isEditable: false }
    }
  }
  stepFieldPermissionMap.value = map
}

function isStepFieldVisible (fieldKey) {
  const perm = stepFieldPermissionMap.value[normalizeFieldKey(fieldKey)]
  if (!perm) return true
  return perm.isVisible
}

function bindFormData (data) {
  form.formId = data.formId != null ? String(data.formId) : ''
  form.currentStepId = data.currentStepId != null ? String(data.currentStepId) : ''
  form.formNo = data.formNo || ''
  form.formStatus = data.formStatus || ''
  form.formStatusName = data.formStatusName || ''
  form.applyDate = data.applicantDate || ''
  form.applicantUserNo = data.applicantUserNo || ''
  form.applicantUserName = data.applicantUserName || ''
  form.applicantDeptName = data.applicantDeptName || ''

  form.sealCompany = data.sealCompany || ''
  form.sealCompanyName = data.sealCompanyName || ''
  form.sealDocName = data.sealDocName || ''
  form.sealOfficial = !!data.sealOfficial
  form.sealStamp = !!data.sealStamp
  form.sealSigningBar = !!data.sealSigningBar
  form.sealContract = !!data.sealContract
  form.sealOther = !!data.sealOther
  form.sealOtherDesc = data.sealOtherDesc || ''
  form.counterparty = data.counterparty || ''
  form.supplierCode = data.supplierCode || ''
  form.sealReason = data.sealReason || ''
  form.isContract = data.isContract === true ? true : (data.isContract === false ? false : null)
  form.legalNo = data.legalNo || ''
  form.contractTypeConfidential = !!data.contractTypeConfidential
  form.contractTypeSales = !!data.contractTypeSales
  form.contractTypeLease = !!data.contractTypeLease
  form.contractTypeMaintenance = !!data.contractTypeMaintenance
  form.contractTypeFixedAsset = !!data.contractTypeFixedAsset
  form.contractTypeContracting = !!data.contractTypeContracting
  form.contractTypeLabor = !!data.contractTypeLabor
  form.contractTypeSupplier = !!data.contractTypeSupplier
  form.contractTypeOther = !!data.contractTypeOther
  form.nonContractAcceptance = !!data.nonContractAcceptance
  form.nonContractCustoms = !!data.nonContractCustoms
  form.nonContractPacking = !!data.nonContractPacking
  form.nonContractInvoice = !!data.nonContractInvoice
  form.nonContractStatement = !!data.nonContractStatement
  form.nonContractOther = !!data.nonContractOther
  form.purchaseOrderNo = data.purchaseOrderNo || ''
  form.voidOrderNo = data.voidOrderNo || ''
  form.sealLocationLocal = !!data.sealLocationLocal
  form.sealLocationTaipei = !!data.sealLocationTaipei
  form.contractYears = data.contractYears || ''
  form.contractStartDate = data.contractStartDate || ''
  form.contractEndDate = data.contractEndDate || ''
  form.contractSubject = data.contractSubject || ''
  form.contractQuantity = data.contractQuantity != null ? String(data.contractQuantity) : ''
  form.contractPriceType = data.contractPriceType || ''
  form.currency = data.currency || ''
  form.currencyName = data.currencyName || ''
  form.amountExclTax = data.amountExclTax != null ? String(data.amountExclTax) : ''
  form.amountInclTax = data.amountInclTax != null ? String(data.amountInclTax) : ''
  form.guarantee = data.guarantee || ''
  form.acceptanceDefined = data.acceptanceDefined === true ? true : (data.acceptanceDefined === false ? false : null)
  form.reqDocContract = !!data.reqDocContract
  form.reqDocSpec = !!data.reqDocSpec
  form.reqDocQuotation = !!data.reqDocQuotation
  form.reqDocAcceptance = !!data.reqDocAcceptance
  form.reqDocOther = !!data.reqDocOther
  form.legalDocsComplete = data.legalDocsComplete === true ? true : (data.legalDocsComplete === false ? false : null)
  form.legalAmountConsistent = data.legalAmountConsistent === true ? true : (data.legalAmountConsistent === false ? false : null)
  form.legalIsStandardContract = data.legalIsStandardContract === true ? true : (data.legalIsStandardContract === false ? false : null)
  form.isCustodianStep = !!data.isCustodianStep

  generalAttachments.value = Array.isArray(data.attachment) ? data.attachment.filter(Boolean) : []
  custodianAttachments.value = Array.isArray(data.custodianAttachment) ? data.custodianAttachment.filter(Boolean) : []

  applyStepFieldPermissions(
    data.stepFieldPermission ??
      data.stepFieldPermissionList ??
      data.StepFieldPermissionList ??
      data.StepFieldPermission
  )

  applyAddReviewList(data.addReview)

  const reviewRecords = data.reviewRecord
  if (Array.isArray(reviewRecords)) {
    reviewRecordList.value = [...reviewRecords].sort((a, b) => {
      const ta = a.reviewDateTime ? new Date(a.reviewDateTime).getTime() : 0
      const tb = b.reviewDateTime ? new Date(b.reviewDateTime).getTime() : 0
      return ta - tb
    })
  }

}

async function getSealApplicationDetail (formId) {
  try {
    const res = await post(
      GET_SEALAPPLICATION_API,
      new URLSearchParams({ formId: String(formId || ''), type: String(route.query.type || 'View') }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        silentForbiddenError: false,
        silentErrorCodes: [400, 403]
      }
    )

    bindFormData(res.data || {})
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    if (error.code === 400) showBadRequestResult(error.message)
    reportError(error)
  }
}

function showForbiddenResult () {
  resultState.variant = 'forbidden'
  resultState.detailMessage = ''
  resultState.visible = true
  resultState.status = 'warning'
  resultState.titleKey = 'formbusiness.publicform.forbiddenViewTitle'
  resultState.subTitleKey = 'formbusiness.publicform.forbiddenViewSubTitle'
}

function showBadRequestResult (message) {
  const msg = typeof message === 'string' ? message.trim() : ''
  resultState.variant = 'badRequest'
  resultState.detailMessage = msg || t('formbusiness.sealapplication.badRequestFallbackMessage')
  resultState.visible = true
  resultState.status = 'warning'
  resultState.titleKey = ''
  resultState.subTitleKey = ''
}

const FORM_PENDING_ROUTE_PATH = '/formbusiness/form-operate/formpending'
const FORMBUSINESS_MODULE_PATH = 'formbusiness'

function isPopupWindow () {
  try {
    return !!(window.opener && !window.opener.closed)
  } catch {
    return !!window.opener
  }
}

function notifyOpenerRefreshFormPending () {
  try {
    if (!window.opener || window.opener.closed) return
    window.opener.postMessage({ type: 'FORM_PENDING_REFRESH' }, window.location.origin)
  } catch {
    /* opener 跨域或不可用时忽略 */
  }
}

async function ensureFormbusinessModuleSelected () {
  if (
    pmenuStore.currentModuleId &&
    pmenuStore.currentModulePath === FORMBUSINESS_MODULE_PATH
  ) {
    return true
  }
  try {
    const res = await post(MODULE_API.GET_MODULES)

    const list = Array.isArray(res.data) ? res.data : []
    const matched = list.find((m) => {
      const seg = String(m?.path || '').split('/').filter(Boolean)[0]
      return seg === FORMBUSINESS_MODULE_PATH
    })
    if (!matched) return false
    const nameCn =
      matched.moduleNameCn || matched.ModuleNameCn || matched.moduleNameCh || matched.ModuleNameCh ||
      matched.moduleName || matched.ModuleName || ''
    const nameEn =
      matched.moduleNameEn || matched.ModuleNameEn || matched.moduleName || matched.ModuleName || ''
    pmenuStore.setCurrentPMenu(
      String(matched.moduleId || ''),
      nameCn || nameEn || FORMBUSINESS_MODULE_PATH,
      FORMBUSINESS_MODULE_PATH,
      nameCn,
      nameEn
    )
    return !!matched.moduleId
  } catch (error) {
    reportError(error)

    return false
  }
}

async function closeCurrentPage () {
  if (isPopupWindow()) {
    notifyOpenerRefreshFormPending()
    window.close()
    return
  }
  const ok = await ensureFormbusinessModuleSelected()
  if (ok) {
    router.push(FORM_PENDING_ROUTE_PATH)
  } else {
    router.push('/module-select')
  }
}

const { syncRouteLanguage, resolveTokenFormId } = useFormMailEntry({
  route,
  router,
  showForbiddenResult,
  showBadRequestResult
})

onMounted(async () => {
  try {
    await syncRouteLanguage()
    searchKeyword.value = resolveRouteKeyword(route)
    const routeToken = route.query.token || route.query.Token || getLocationQueryParam('token', 'Token')
    if (routeToken) {
      const tokenFormId = await resolveTokenFormId(routeToken)
      if (!tokenFormId) return
      form.formId = tokenFormId
      await getSealApplicationDetail(tokenFormId)
      return
    }

    const routeFormId = route.query.formId || route.params?.formId
    if (routeFormId) {
      form.formId = String(routeFormId)
      await getSealApplicationDetail(form.formId)
    }
  } catch (error) {
    reportError(error, t('formbusiness.messages.loadError'))
  } finally {
    loading.value = false
  }
})

</script>

<style scoped>
.leave-form-page {
  position: relative;
  padding: 16px;
  height: 100%;
  overflow-y: scroll;
  box-sizing: border-box;
}

.review-log-card.leave-form-card {
  margin-top: 10px;
}

.leave-form-card {
  max-width: 1000px;
  margin: 0 auto;
  border: 1.5px solid #c0c4cc;
  border-radius: 12px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.04);
  background: #ffffff;
  overflow: visible;
}

.leave-form-card :deep(.el-card__body) {
  overflow: visible;
}

.result-card {
  min-height: calc(100vh - 32px);
  border: none;
  box-shadow: none;
}

.result-card :deep(.el-card__body) {
  flex: 1;
  width: 100%;
  box-sizing: border-box;
}

.result-card--forbidden {
  border: none;
  background:
    radial-gradient(circle at 18% 22%, rgba(245, 158, 11, 0.1), transparent 36%),
    radial-gradient(circle at 82% 18%, rgba(59, 130, 246, 0.08), transparent 32%),
    linear-gradient(180deg, #fffdf8 0%, #ffffff 52%, #f8fbff 100%);
}

.forbidden-result {
  width: 100%;
  max-width: 480px;
  margin: 0 auto;
  padding: 48px 24px 40px;
  text-align: center;
}

.forbidden-result__visual {
  position: relative;
  width: 120px;
  height: 120px;
  margin: 0 auto 28px;
}

.forbidden-result__orbit {
  position: absolute;
  border-radius: 50%;
  pointer-events: none;
}

.forbidden-result__orbit--one {
  inset: 0;
  border: 1px solid rgba(245, 158, 11, 0.22);
}

.forbidden-result__orbit--two {
  inset: 14px;
  border: 1px solid rgba(37, 99, 235, 0.12);
}

.forbidden-result__icon-wrap {
  position: absolute;
  inset: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background: linear-gradient(145deg, #fff7ed, #eff6ff);
  box-shadow:
    0 10px 28px rgba(146, 64, 14, 0.12),
    inset 0 1px 0 rgba(255, 255, 255, 0.9);
}

.forbidden-result__icon {
  font-size: 34px;
  color: #b45309;
}

.forbidden-result__eyebrow {
  margin: 0 0 10px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: #d97706;
}

.forbidden-result__title {
  margin: 0 0 12px;
  font-size: 22px;
  font-weight: 700;
  line-height: 1.35;
  color: #1e293b;
}

.forbidden-result__desc {
  max-width: 400px;
  margin: 0 auto 28px;
  font-size: 14px;
  line-height: 1.75;
  color: #64748b;
}

.result-back-link {
  color: var(--el-color-primary);
  cursor: pointer;
  font-size: 14px;
  letter-spacing: 0.5px;
  transition: opacity 0.2s ease;
}

.result-back-link:hover {
  opacity: 0.75;
}

.result-content {
  width: 100%;
}

.result-content :deep(.el-result__subtitle) {
  max-width: 640px;
}

.result-subtitle-text {
  display: block;
  font-size: 15px;
  line-height: 1.7;
  color: var(--el-text-color-regular);
}

.result-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 16px 40px;
}

.result-content--bad-request :deep(.el-result__title) {
  max-width: 560px;
  margin-left: auto;
  margin-right: auto;
  text-align: center;
  font-size: 16px;
  font-weight: 500;
  line-height: 1.6;
  color: #303133;
  word-break: break-word;
  white-space: pre-wrap;
}

.result-content--bad-request :deep(.el-result__subtitle) {
  margin-top: 14px;
}

.sealapplication-bad-request-desc {
  max-width: 520px;
  margin: 0 auto;
  text-align: center;
  font-size: 13px;
  line-height: 1.6;
  color: #909399;
}

.form-title-row {
  text-align: center;
  margin-bottom: 24px;
}

.form-title {
  font-size: 20px;
  font-weight: bold;
  color: #303133;
  margin: 0;
}

.leave-form {
  padding: 0 20px;
}

.leave-form :deep(.el-form-item) {
  align-items: center;
}

.leave-form :deep(.el-form-item__label) {
  text-align: left;
  white-space: normal;
  word-break: break-word;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  line-height: 1.2;
}

.leave-form :deep(.el-select) {
  width: 100%;
}

.checkbox-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 24px;
}

.section-divider {
  margin: 30px 0 48px;
}

.section-divider :deep(.el-divider__text) {
  padding: 0 16px;
  font-weight: 600;
  color: #606266;
}

.basic-info-row .el-form-item {
  margin-bottom: 0;
}

.basic-info-row + .basic-info-row {
  margin-top: 18px;
}

.legal-confirm-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.legal-confirm-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 4px;
}

.legal-confirm-label {
  line-height: 1.5;
}

.legal-note-box {
  margin: 4px 0 20px 100px;
  padding: 12px 16px;
  border: 1px dashed #dcdfe6;
  border-radius: 6px;
  background: #fafafa;
  color: #606266;
  font-size: 13px;
  line-height: 1.8;
}

.legal-note-title {
  font-weight: 600;
  margin-bottom: 4px;
  color: #303133;
}

.add-review-divider {
  margin: 30px 0 24px;
}

.add-review-table {
  width: 100%;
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

.form-actions-form-item {
  margin-top: 16px;
}

.form-actions-form-item :deep(.el-form-item__content) {
  width: 100%;
}

.form-actions-row {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  width: 100%;
  gap: 12px;
  flex-wrap: wrap;
}

.workflow-view-entry {
  display: inline-flex;
  align-items: center;
  gap: 12px;
  flex-shrink: 0;
}

.workflow-view-hint {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

.workflow-view-hint-text {
  font-size: 14px;
  color: var(--el-text-color-secondary);
  line-height: 1.5;
  letter-spacing: 0.3px;
}

.workflow-view-icon {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  flex-shrink: 0;
}

.workflow-view-icon .workflow-standard-icon {
  font-size: 22px;
  width: 22px;
  height: 22px;
  display: block;
}

.workflow-view-icon.is-disabled {
  opacity: 0.4;
  cursor: not-allowed;
  pointer-events: none;
}
</style>
