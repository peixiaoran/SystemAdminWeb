<template>
  <div
    class="leave-form-page"
    v-loading.fullscreen.lock="formActionLoading"
    :element-loading-text="t('common.loading')"
  >
    <el-config-provider :locale="elementPlusLocale">
    <FormSkeleton v-if="loading && !resultState.visible" />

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
        <p class="forbidden-result__eyebrow">{{ t('formbusiness.publicform.forbiddenReviewEyebrow') }}</p>
        <h2 class="forbidden-result__title">{{ t('formbusiness.publicform.forbiddenReviewTitle') }}</h2>
        <p class="forbidden-result__desc">{{ t('formbusiness.publicform.forbiddenReviewSubTitle') }}</p>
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
          <template v-else>
            <span class="result-subtitle-text">{{ t(resultState.subTitleKey) }}</span>
            <p v-if="resultState.automatic" class="result-automatic-hint">{{ t('common.automaticApprovalHint') }}</p>
          </template>
        </template>
        <template #extra>
          <div class="result-actions">
            <el-button v-if="resultState.automatic" type="primary" class="result-approve-again" @click="onApproveAgain">{{ t('common.approveAgain') }}</el-button>
            <span class="result-back-link" @click="closeCurrentPage">[ {{ t('formbusiness.sealapplication.backToFormPending') }} ]</span>
            <span v-if="resultState.variant === 'standard' && form.formId" class="result-back-link" @click="viewFormDetail">[ {{ t('formbusiness.sealapplication.viewFormDetail') }} ]</span>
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

      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px" class="leave-form" :validate-on-rule-change="false"
               :scroll-to-error="false">

        <!-- 表头信息 -->
        <el-row :gutter="16" class="basic-info-row" style="justify-content: flex-start;">
          <el-col v-if="isStepFieldVisible('FormNo')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.formNo')" prop="formNo">
              <el-input v-model="form.formNo" :disabled="!isStepFieldEditable('FormNo')" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('ApplyDate')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applyDate')" prop="applyDate">
              <el-input v-model="form.applyDate" :disabled="!isStepFieldEditable('ApplyDate')" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row
          :gutter="16"
          align="middle"
          class="basic-info-row"
        >
          <el-col v-if="isStepFieldVisible('UserNo')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantUserNo')" prop="applicantUserNo">
              <el-input v-model="form.applicantUserNo" :disabled="!isStepFieldEditable('UserNo')" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('UserName')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantUserName')" prop="applicantUserName">
              <el-input v-model="form.applicantUserName" :disabled="!isStepFieldEditable('UserName')" />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('Department')" :span="8">
            <el-form-item :label="t('formbusiness.sealapplication.applicantDeptName')" prop="applicantDeptName">
              <el-tooltip :content="String(form.applicantDeptName || '')" :disabled="!form.applicantDeptName" placement="top">
                <span style="display: block; width: 100%; min-width: 0;">
                  <el-input v-model="form.applicantDeptName" :disabled="!isStepFieldEditable('Department')" />
                </span>
              </el-tooltip>
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider></el-divider>

        <el-row v-if="isStepFieldVisible('SealCompany')" :gutter="16">
          <el-col :span="16">
            <el-form-item
              :label="t('formbusiness.sealapplication.sealCompany')"
              prop="sealCompany"
              :class="{ 'is-submit-required': isStepFieldEditable('SealCompany') }"
            >
              <el-select
                v-model="form.sealCompany"
                filterable
                clearable
                :disabled="!isStepFieldEditable('SealCompany')"
                :placeholder="t('formbusiness.sealapplication.pleaseSelectSealCompany')"
              >
                <el-option
                  v-for="item in companyOptions"
                  :key="item.code"
                  :label="item.name"
                  :value="item.code"
                />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealDocName')" :gutter="16">
          <el-col :span="24">
            <el-form-item
              :label="t('formbusiness.sealapplication.sealDocName')"
              prop="sealDocName"
              :class="{ 'is-submit-required': isStepFieldEditable('SealDocName') }"
            >
              <el-input
                v-model="form.sealDocName"
                type="textarea"
                :rows="3"
                :disabled="!isStepFieldEditable('SealDocName')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputSealDocName')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealCategory')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealCategory')">
              <div class="checkbox-row">
                <el-checkbox v-model="form.sealOfficial" :disabled="!isStepFieldEditable('SealCategory')">{{ t('formbusiness.sealapplication.sealOfficial') }}</el-checkbox>
                <el-checkbox v-model="form.sealStamp" :disabled="!isStepFieldEditable('SealCategory')">{{ t('formbusiness.sealapplication.sealStamp') }}</el-checkbox>
                <el-checkbox v-model="form.sealSigningBar" :disabled="!isStepFieldEditable('SealCategory')">{{ t('formbusiness.sealapplication.sealSigningBar') }}</el-checkbox>
                <el-checkbox v-model="form.sealContract" :disabled="!isStepFieldEditable('SealCategory')">{{ t('formbusiness.sealapplication.sealContract') }}</el-checkbox>
                <el-checkbox v-model="form.sealOther" :disabled="!isStepFieldEditable('SealCategory')">{{ t('formbusiness.sealapplication.sealOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="form.sealOther && isStepFieldVisible('SealCategory')" :gutter="16">
          <el-col :span="24">
            <el-form-item
              :label="t('formbusiness.sealapplication.sealOtherDesc')"
              prop="sealOtherDesc"
              :class="{ 'is-submit-required': isStepFieldEditable('SealCategory') }"
            >
              <el-input
                v-model="form.sealOtherDesc"
                :disabled="!isStepFieldEditable('SealCategory')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputSealOtherDesc')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-divider content-position="center" class="section-divider">{{ t('formbusiness.sealapplication.sealPurpose') }}</el-divider>

        <el-row v-if="isStepFieldVisible('Counterparty')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.counterparty')" prop="counterparty" :class="{ 'is-submit-required': isStepFieldEditable('Counterparty') }">
              <el-input
                v-model="form.counterparty"
                type="textarea"
                :rows="2"
                :disabled="!isStepFieldEditable('Counterparty')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputCounterparty')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isStepFieldVisible('SealReason')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.sealReason')" prop="sealReason" :class="{ 'is-submit-required': isStepFieldEditable('SealReason') }">
              <el-input
                v-model="form.sealReason"
                type="textarea"
                :rows="2"
                :disabled="!isStepFieldEditable('SealReason')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputSealReason')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="isStepFieldVisible('IsContract')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.isContract')" prop="isContract" :class="{ 'is-submit-required': isStepFieldEditable('IsContract') }">
              <el-radio-group
                v-model="form.isContract"
                :disabled="!isStepFieldEditable('IsContract')"
                @change="handleContractChange"
              >
                <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
          <el-col v-if="isContract && isStepFieldVisible('SealLocation')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.sealLocation')" prop="sealLocationLocal" :class="{ 'is-submit-required': isStepFieldEditable('SealLocation') }">
              <div class="checkbox-row">
                <el-checkbox v-model="form.sealLocationLocal" :disabled="!isStepFieldEditable('SealLocation')">{{ t('formbusiness.sealapplication.sealLocationLocal') }}</el-checkbox>
                <el-checkbox v-model="form.sealLocationTaipei" :disabled="!isStepFieldEditable('SealLocation')">{{ t('formbusiness.sealapplication.sealLocationTaipei') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isContract && isStepFieldVisible('ContractType')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.contractType')" prop="contractTypeConfidential" :class="{ 'is-submit-required': isStepFieldEditable('ContractType') }">
              <div class="checkbox-row">
                <el-checkbox v-model="form.contractTypeConfidential" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeConfidential') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeSales" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeSales') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeLease" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeLease') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeMaintenance" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeMaintenance') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeFixedAsset" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeFixedAsset') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeContracting" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeContracting') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeLabor" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeLabor') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeSupplier" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeSupplier') }}</el-checkbox>
                <el-checkbox v-model="form.contractTypeOther" :disabled="!isStepFieldEditable('ContractType')">{{ t('formbusiness.sealapplication.contractTypeOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="isNonContract && isStepFieldVisible('NonContractType')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.nonContractType')" prop="nonContractAcceptance" :class="{ 'is-submit-required': isStepFieldEditable('NonContractType') }">
              <div class="checkbox-row">
                <el-checkbox v-model="form.nonContractAcceptance" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractAcceptance') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractCustoms" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractCustoms') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractPacking" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractPacking') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractInvoice" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractInvoice') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractStatement" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractStatement') }}</el-checkbox>
                <el-checkbox v-model="form.nonContractOther" :disabled="!isStepFieldEditable('NonContractType')">{{ t('formbusiness.sealapplication.nonContractOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="showSupplierFields && isStepFieldVisible('SupplierCode')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.supplierCode')" prop="supplierCode">
              <el-input
                v-model="form.supplierCode"
                maxlength="60"
                :disabled="!isStepFieldEditable('SupplierCode')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputSupplierCode')"
              />
            </el-form-item>
          </el-col>
          <el-col v-if="showSupplierFields && isStepFieldVisible('PurchaseOrderNo')" :span="12">
            <el-form-item
              :label="t('formbusiness.sealapplication.purchaseOrderNo')"
              prop="purchaseOrderNo"
              :class="{ 'is-submit-required': isStepFieldEditable('PurchaseOrderNo') }"
            >
              <el-input
                v-model="form.purchaseOrderNo"
                maxlength="60"
                :disabled="!isStepFieldEditable('PurchaseOrderNo')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputPurchaseOrderNo')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col v-if="isContract && isStepFieldVisible('LegalNo')" :span="12">
            <el-form-item
              :label="t('formbusiness.sealapplication.legalNo')"
              prop="legalNo"
              :class="{ 'is-submit-required': isStepFieldEditable('LegalNo') }"
            >
              <el-input
                v-model="form.legalNo"
                maxlength="60"
                :disabled="!isStepFieldEditable('LegalNo')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputLegalNo')"
              />
            </el-form-item>
          </el-col>
          <el-col v-if="isStepFieldVisible('VoidOrderNo')" :span="12">
            <el-form-item :label="t('formbusiness.sealapplication.voidOrderNo')" prop="voidOrderNo">
              <el-input
                v-model="form.voidOrderNo"
                maxlength="60"
                :disabled="!isStepFieldEditable('VoidOrderNo')"
                :placeholder="t('formbusiness.sealapplication.pleaseInputVoidOrderNo')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <template v-if="isContract && isStepFieldVisible('ContractContent')">
          <el-divider content-position="center" class="section-divider">{{ t('formbusiness.sealapplication.contractContent') }}</el-divider>

          <el-row :gutter="16">
            <el-col :span="24">
              <el-form-item :label="t('formbusiness.sealapplication.contractSubject')" prop="contractSubject" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-input
                  v-model="form.contractSubject"
                  type="textarea"
                  :rows="2"
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :placeholder="t('formbusiness.sealapplication.pleaseInputContractSubject')"
                />
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.contractYears')" prop="contractYears" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-input v-model="form.contractYears" :disabled="!isStepFieldEditable('ContractContent')">
                  <template #append>{{ t('formbusiness.sealapplication.yearsUnit') }}</template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="16">
              <el-form-item :label="t('formbusiness.sealapplication.contractPeriod')" prop="contractStartDate" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <div class="date-range-row">
                  <el-date-picker
                    v-model="form.contractStartDate"
                    type="date"
                    value-format="YYYY-MM-DD"
                    :disabled="!isStepFieldEditable('ContractContent')"
                    :placeholder="t('formbusiness.sealapplication.pleaseSelectStartDate')"
                    style="flex: 1;"
                  />
                  <span class="date-range-separator">~</span>
                  <el-date-picker
                    v-model="form.contractEndDate"
                    type="date"
                    value-format="YYYY-MM-DD"
                    :disabled="!isStepFieldEditable('ContractContent')"
                    :placeholder="t('formbusiness.sealapplication.pleaseSelectEndDate')"
                    style="flex: 1;"
                  />
                </div>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item
                :label="t('formbusiness.sealapplication.contractQuantity')"
                prop="contractQuantity"
                :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }"
              >
                <el-input
                  v-model="form.contractQuantity"
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :placeholder="t('formbusiness.sealapplication.pleaseInputContractQuantity')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.contractPrice')" prop="contractPriceType" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-radio-group v-model="form.contractPriceType" :disabled="!isStepFieldEditable('ContractContent')">
                  <el-radio value="Monthly">{{ t('formbusiness.sealapplication.priceMonthly') }}</el-radio>
                  <el-radio value="Total">{{ t('formbusiness.sealapplication.priceTotal') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="20" class="seal-amount-row">
            <el-col :span="8">
              <el-form-item
                :label="t('formbusiness.sealapplication.currency')"
                prop="currency"
                :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }"
              >
                <el-select
                  v-model="form.currency"
                  filterable
                  clearable
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :placeholder="t('formbusiness.sealapplication.pleaseSelectCurrency')"
                >
                  <el-option
                    v-for="item in currencyOptions"
                    :key="item.code"
                    :label="item.name"
                    :value="item.code"
                  />
                </el-select>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.amountExclTax')" prop="amountExclTax" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-input
                  v-model="form.amountExclTax"
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :formatter="formatAmountInput"
                  :parser="parseAmountInput"
                >
                  <template #append>{{ t('formbusiness.sealapplication.currencyUnit') }}</template>
                </el-input>
              </el-form-item>
            </el-col>
            <el-col :span="8">
              <el-form-item :label="t('formbusiness.sealapplication.amountInclTax')" prop="amountInclTax" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-input
                  v-model="form.amountInclTax"
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :formatter="formatAmountInput"
                  :parser="parseAmountInput"
                >
                  <template #append>{{ t('formbusiness.sealapplication.currencyUnit') }}</template>
                </el-input>
              </el-form-item>
            </el-col>
          </el-row>

          <el-row :gutter="16">
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.guarantee')" prop="guarantee" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-input
                  v-model="form.guarantee"
                  maxlength="60"
                  :disabled="!isStepFieldEditable('ContractContent')"
                  :placeholder="t('formbusiness.sealapplication.pleaseInputGuarantee')"
                />
              </el-form-item>
            </el-col>
            <el-col :span="12">
              <el-form-item :label="t('formbusiness.sealapplication.acceptanceDefined')" label-width="210px" prop="acceptanceDefined" :class="{ 'is-submit-required': isStepFieldEditable('ContractContent') }">
                <el-radio-group v-model="form.acceptanceDefined" :disabled="!isStepFieldEditable('ContractContent')">
                  <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                  <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                </el-radio-group>
              </el-form-item>
            </el-col>
          </el-row>
        </template>

        <!-- 需检附资料 -->
        <el-row v-if="isStepFieldVisible('RequiredDocs')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.requiredDocs')" prop="reqDocContract" :class="{ 'is-submit-required': isStepFieldEditable('RequiredDocs') }">
              <div class="checkbox-row">
                <el-checkbox v-model="form.reqDocContract" :disabled="!isStepFieldEditable('RequiredDocs')">{{ t('formbusiness.sealapplication.reqDocContract') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocSpec" :disabled="!isStepFieldEditable('RequiredDocs')">{{ t('formbusiness.sealapplication.reqDocSpec') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocQuotation" :disabled="!isStepFieldEditable('RequiredDocs')">{{ t('formbusiness.sealapplication.reqDocQuotation') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocAcceptance" :disabled="!isStepFieldEditable('RequiredDocs')">{{ t('formbusiness.sealapplication.reqDocAcceptance') }}</el-checkbox>
                <el-checkbox v-model="form.reqDocOther" :disabled="!isStepFieldEditable('RequiredDocs')">{{ t('formbusiness.sealapplication.reqDocOther') }}</el-checkbox>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 法务确认 -->
        <el-row v-if="isStepFieldVisible('LegalConfirm')" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.legalConfirm')" :class="{ 'is-submit-required': isStepFieldEditable('LegalConfirm') }">
              <div class="legal-confirm-list">
                <el-form-item prop="legalDocsComplete" class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalDocsComplete') }}</span>
                  <el-radio-group v-model="form.legalDocsComplete" :disabled="!isStepFieldEditable('LegalConfirm')">
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item prop="legalAmountConsistent" class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalAmountConsistent') }}</span>
                  <el-radio-group v-model="form.legalAmountConsistent" :disabled="!isStepFieldEditable('LegalConfirm')">
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </el-form-item>
                <el-form-item prop="legalIsStandardContract" class="legal-confirm-item">
                  <span class="legal-confirm-label">{{ t('formbusiness.sealapplication.legalIsStandardContract') }}</span>
                  <el-radio-group v-model="form.legalIsStandardContract" :disabled="!isStepFieldEditable('LegalConfirm')">
                    <el-radio :value="true">{{ t('formbusiness.sealapplication.yes') }}</el-radio>
                    <el-radio :value="false">{{ t('formbusiness.sealapplication.no') }}</el-radio>
                  </el-radio-group>
                </el-form-item>
              </div>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 合同必备文件说明（静态提示） -->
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
              <div class="upload-section">
                <input ref="generalFileInputRef" type="file" multiple style="display: none;" @change="onGeneralFileChange" />
                <div v-if="isStepFieldVisible('Upload') && isStepFieldEditable('Upload')" class="upload-actions">
                  <el-button size="small" style="height: 28px; padding: 0 12px; font-size: 13px;" type="primary" plain :loading="uploadingGeneral" :disabled="uploadingGeneral" @click="openGeneralFilePicker">
                    <el-icon><Upload /></el-icon>
                    {{ t('formbusiness.sealapplication.uploadFile') }}
                  </el-button>
                </div>
                <el-table :data="generalAttachments" border size="small" class="attachment-table" :empty-text="t('common.noData')">
                  <el-table-column type="index" width="55" align="center" label="#" />
                  <el-table-column :label="t('formbusiness.sealapplication.fileName')" min-width="200">
                    <template #default="{ row }">
                      <span class="attachment-name" :title="row.attachmentName">{{ row.attachmentName }}</span>
                    </template>
                  </el-table-column>
                  <el-table-column :label="t('formbusiness.sealapplication.fileSize')" width="110" align="center">
                    <template #default="{ row }">{{ formatFileSize(row.attachmentSize) }}</template>
                  </el-table-column>
                  <el-table-column :label="t('common.operation')" width="180" align="center">
                    <template #default="{ row, $index }">
                      <el-button
                        type="primary"
                        link
                        size="small"
                        :loading="attachmentActionKeys.has(getAttachmentKey(row))"
                        :disabled="attachmentActionKeys.has(getAttachmentKey(row))"
                        @click="handleDownload(row)"
                      >{{ t('formbusiness.sealapplication.download') }}</el-button>
                      <el-button
                        v-if="isStepFieldEditable('Upload')"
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
            </el-form-item>
          </el-col>
        </el-row>

        <el-row v-if="form.isCustodianStep && stepFieldPermissionMap[normalizeFieldKey('PrintPdf')]?.isVisible" :gutter="16">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.printPdf')">
              <el-button size="small" style="height: 28px; padding: 0 12px; font-size: 13px;" type="warning" plain :loading="printingPdf" :disabled="!isStepFieldEditable('PrintPdf') || !form.formId" @click="printSealPdf">
                {{ t('formbusiness.sealapplication.printPdf') }}
              </el-button>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 保管人上传用印单（独立附件控件） -->
        <el-row v-if="showCustodianUpload" :gutter="16">
          <el-col :span="24">
            <el-form-item
              :label="t('formbusiness.sealapplication.custodianUpload')"
              prop="custodianAttachments"
              :error="custodianUploadMissing && !custodianAttachments.length ? t('formbusiness.sealapplication.custodianFileRequired') : ''"
              :class="{ 'is-submit-required': isStepFieldEditable('UploadCustodian') }"
            >
              <div class="upload-section">
                <div v-if="isStepFieldEditable('UploadCustodian')" class="custodian-upload-hint">{{ t('formbusiness.sealapplication.custodianUploadHint') }}</div>
                <CustodianAttachment
                  v-model="custodianAttachments"
                  :form-id="form.formId"
                  :editable="isStepFieldEditable('UploadCustodian')"
                  :can-download="canDownloadCustodian"
                />
              </div>
            </el-form-item>
          </el-col>
        </el-row>


        <!-- 加审人员：固定 5 行，顺序 1-5 -->
        <el-divider v-if="isAddReviewVisible()" class="add-review-divider"></el-divider>

        <el-row v-if="isAddReviewVisible()" :gutter="16" class="add-review-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.addReview')">
              <el-table
                ref="addReviewTableRef"
                :data="addReviewRows"
                border
                size="small"
                class="add-review-table"
                row-key="_uid"
                :empty-text="t('common.noData')"
              >
                <el-table-column v-if="isAddReviewEditable()" width="40" align="center">
                  <template #default>
                    <el-icon
                      class="add-review-drag-handle"
                      :class="{ 'is-disabled': !isAddReviewEditable() }"
                      :title="t('formbusiness.sealapplication.addReviewDragTip')"
                    >
                      <Rank />
                    </el-icon>
                  </template>
                </el-table-column>
                <el-table-column
                  prop="sortOrder"
                  :label="t('formbusiness.sealapplication.addReviewSortOrder')"
                  width="70"
                  align="center"
                />
                <el-table-column
                  prop="deptName"
                  :label="t('formbusiness.sealapplication.addReviewDepartment')"
                  min-width="180"
                  show-overflow-tooltip
                />
                <el-table-column
                  prop="userNo"
                  :label="t('formbusiness.sealapplication.addReviewUserNo')"
                  width="130"
                />
                <el-table-column
                  prop="userName"
                  :label="t('formbusiness.sealapplication.addReviewUserName')"
                  width="190"
                  show-overflow-tooltip
                />
                <el-table-column v-if="isAddReviewEditable()" :label="t('common.operation')" width="150" align="center">
                  <template #default="{ row }">
                    <el-button
                      type="primary"
                      link
                      size="small"
                      @click="openAddReviewDialog(row)"
                    >
                      {{ row.userId ? t('formbusiness.sealapplication.addReviewChange') : t('formbusiness.sealapplication.addReviewSelect') }}
                    </el-button>
                    <el-button
                      v-if="row.userId"
                      type="danger"
                      link
                      size="small"
                      :loading="addReviewClearingKeys.has(row._uid)"
                      :disabled="addReviewClearingKeys.has(row._uid)"
                      @click="clearAddReviewRow(row)"
                    >
                      {{ t('formbusiness.sealapplication.addReviewClear') }}
                    </el-button>
                  </template>
                </el-table-column>
              </el-table>
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 审核意见 -->
        <el-row v-if="isStepFieldVisible('Comments')" :gutter="16" class="approval-comment-row">
          <el-col :span="24">
            <el-form-item :label="t('formbusiness.sealapplication.approvalComment')">
              <el-input
                v-model="approvalComment"
                type="textarea"
                :rows="3"
                :disabled="!isStepFieldEditable('Comments')"
                :placeholder="t('formbusiness.sealapplication.approvalCommentPlaceholder')"
              />
            </el-form-item>
          </el-col>
        </el-row>

        <!-- 操作按钮 -->
        <el-row :gutter="16">
          <el-col :span="24">
            <el-form-item class="form-actions-form-item">
              <div class="form-actions-row">
                <div class="form-actions-buttons">
                  <el-button v-if="isStepFieldVisible('Save')" type="primary" round style="width:80px;" @click="onSubmit" :loading="saving" :disabled="formActionLoading || !isStepFieldEditable('Save')">{{ t('formbusiness.sealapplication.saveButton') }}</el-button>
                  <el-button v-if="isStepFieldVisible('Submit')" type="success" round style="width:80px;" @click="onSubmitForApproval" :loading="approving" :disabled="formActionLoading || !isStepFieldEditable('Submit')">{{ t('formbusiness.sealapplication.submitButton') }}</el-button>
                  <el-button v-if="isStepFieldVisible('Reject')" type="danger" round style="width:80px;" @click="onReject" :disabled="formActionLoading || !isStepFieldEditable('Reject')">{{ t('formbusiness.sealapplication.rejectButton') }}</el-button>
                </div>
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

    <RejectDialog
      v-model:visible="rejectDialogVisible"
      :options="rejectStepDropOptions"
      i18n-prefix="formbusiness.sealapplication"
      @confirm="handleRejectConfirm"
    />

    <el-dialog
      v-model="addReviewDialogVisible"
      :title="t('formbusiness.sealapplication.addReviewDialogTitle')"
      width="min(1100px, calc(100% - 32px))"
      :close-on-click-modal="false"
      :append-to-body="true"
      destroy-on-close
      @closed="onAddReviewDialogClosed"
      class="personnel-select-dialog"
    >
      <el-form :inline="true" class="personnel-select-filters add-review-filter-form">
        <el-form-item :label="t('formbusiness.sealapplication.applicantUserNo')">
          <el-input
            v-model="addReviewFilters.userNo"
            class="add-review-filter-input-userno"
            clearable
            :placeholder="t('formbusiness.sealapplication.applicantUserNo')"
            @input="handleAddReviewFilterInput"
            @keyup.enter="handleAddReviewSearch"
            @clear="handleAddReviewFilterInput"
          />
        </el-form-item>
        <el-form-item :label="t('formbusiness.sealapplication.applicantUserName')">
          <el-input
            v-model="addReviewFilters.userName"
            class="add-review-filter-input-compact"
            clearable
            :placeholder="t('formbusiness.sealapplication.applicantUserName')"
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
          <el-table-column prop="userNo" :label="t('formbusiness.sealapplication.applicantUserNo')" min-width="110" align="center" />
          <el-table-column prop="userName" :label="t('formbusiness.sealapplication.applicantUserName')" min-width="120" align="left" show-overflow-tooltip>
            <template #default="{ row }">
              <span>{{ row.userName }}</span>
              <el-tag v-if="getAddReviewDisabledReason(row) === 'applicant'" size="small" type="warning" class="add-review-user-tag">{{ t('formbusiness.sealapplication.addReviewTagApplicant') }}</el-tag>
              <el-tag v-else-if="getAddReviewDisabledReason(row) === 'duplicate'" size="small" type="info" class="add-review-user-tag">{{ t('formbusiness.sealapplication.addReviewTagAdded') }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column :label="t('formbusiness.sealapplication.addReviewDepartment')" min-width="160" align="left" show-overflow-tooltip>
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
              @size-change="handleAddReviewSizeChange"
              @current-change="handleAddReviewPageChange"
            />
          </div>
          <div class="dialog-footer-actions">
            <el-button @click="addReviewDialogVisible = false">{{ t('common.cancel') }}</el-button>
            <el-button type="primary" :disabled="!selectedAddReviewUser" @click="confirmAddReviewUser">{{ t('common.confirm') }}</el-button>
          </div>
        </div>
      </template>
    </el-dialog>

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
import { reactive, ref, computed, onMounted, onBeforeUnmount, nextTick, watch } from 'vue'
import i18n from '@/i18n'
import { ElMessageBox } from 'element-plus'
import { ElMessage, ElNotification, reportError } from '@/utils/message'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import { Lock, Upload, Rank } from '@element-plus/icons-vue'
import Sortable from 'sortablejs'
import ReviewLogCard from '../components/reviewlogcard.vue'
import FormSkeleton from '../components/formskeleton.vue'
import WorkflowDrawer from '../components/workflowdrawer.vue'
import RejectDialog from '../components/rejectdialog.vue'
import { useFormReviewActions, useFormMailEntry, scrollToInvalidField } from '@/composables/useFormReviewActions'
import service, { post } from '@/utils/request'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import {
  GET_SEAL_DROP_API,
  INIT_SEALAPPLICATION_API,
  GET_SEALAPPLICATION_API,
  SAVE_SEALAPPLICATION_API,
  VALIDATE_SEALAPPLICATION_API,
  PRINT_SEALAPPLICATION_PDF_API,
  UPLOAD_FILE_API,
  DELETE_FILE_API,
  GET_FULL_REVIEW_FLOW_API,
  GET_ADD_REVIEW_USER_PAGE_API,
  INSERT_FORM_ADD_REVIEW_API,
  UPDATE_FORM_ADD_REVIEW_API,
  DELETE_FORM_ADD_REVIEW_API
} from '@/config/api/formbusiness/forms/sealapplication'
import CustodianAttachment from './components/custodianattachment.vue'
import { UPLOAD_API_TIMEOUT } from '@/config/api/base'
import { MODULE_API } from '@/config/api/modulemenu/menu'
import { resolveFileUrl, downloadFileFromUrl } from '@/utils/fileUrl'
import { useRoute, useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { usePMenuStore } from '@/stores/pmenu'

const { t, locale } = i18n.global

const REGEX_CODE_WITH_DASH = /^[A-Za-z0-9\s-]+$/
const REGEX_CODE_WITH_CHINESE = /^[A-Za-z0-9\u4e00-\u9fa5]+$/
const REGEX_PO_NO = /^[A-Za-z0-9\u4e00-\u9fa5\s-]+$/
const REGEX_NUMBER = /^-?\d+(\.\d+)?$/

const elementPlusLocale = computed(() => (locale.value === 'en-US' ? en : zhCn))

const formRef = ref(null)
const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const pmenuStore = usePMenuStore()

const loading = ref(true)
const saving = ref(false)
const printingPdf = ref(false)

const workflowDrawerVisible = ref(false)
const workflowDrawerLoading = ref(false)
const workflowOverview = reactive({
  formId: '',
  rejectCount: 0,
  stepReviewList: []
})

const resultState = reactive({
  visible: false,
  automatic: false,
  variant: 'standard',
  detailMessage: '',
  status: 'success',
  titleKey: 'formbusiness.sealapplication.approvalResultTitle',
  subTitleKey: 'formbusiness.sealapplication.approvalResultSubTitle'
})

const approvalComment = ref('')
const reviewRecordList = ref([])
const stepFieldPermissionMap = ref({})

const companyOptions = ref([])
const currencyOptions = ref([])

const {
  approving,
  rejecting,
  rejectDialogVisible,
  rejectStepDropOptions,
  submitApproval,
  fetchRejectStepDrop,
  onReject,
  handleRejectConfirm
} = useFormReviewActions({
  getFormId: () => form.formId,
  getStepId: () => form.currentStepId,
  approvalComment,
  resultState,
  i18nPrefix: 'formbusiness.sealapplication',
  showResult,
  showForbiddenResult,
  showBadRequestResult,
  showFormActionNotice
})
const formActionLoading = computed(() => saving.value || approving.value || rejecting.value)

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
// 未配置流程步骤时默认显示保管人上传控件；配置流程后仅在保管人步骤或已有用印单时显示
const showCustodianUpload = computed(() =>
  (isStepFieldVisible('UploadCustodian') || isStepFieldVisible('DownloadCustodian')) &&
  (!form.currentStepId || form.isCustodianStep || custodianAttachments.value.length > 0)
)
const canDownloadCustodian = computed(() =>
  isStepFieldVisible('DownloadCustodian') && isStepFieldEditable('DownloadCustodian')
)

function requiredSealField (messageKey, fieldKey = 'ContractContent', hasValue = value => value != null && String(value).trim() !== '') {
  return {
    validator: (rule, value, callback) => {
      if ((fieldKey !== 'ContractContent' || isContract.value) &&
          isStepFieldVisible(fieldKey) && isStepFieldEditable(fieldKey) && !hasValue(value)) {
        callback(new Error(t(`formbusiness.sealapplication.${messageKey}`)))
        return
      }
      callback()
    },
    trigger: ['blur', 'change']
  }
}

// 送审校验规则；草稿不校验
const submitRules = {
  legalDocsComplete: [requiredSealField('legalConfirmRequired', 'LegalConfirm', value => typeof value === 'boolean')],
  legalAmountConsistent: [requiredSealField('legalConfirmRequired', 'LegalConfirm', value => typeof value === 'boolean')],
  legalIsStandardContract: [requiredSealField('legalConfirmRequired', 'LegalConfirm', value => typeof value === 'boolean')],
  counterparty: [requiredSealField('counterpartyRequired', 'Counterparty')],
  sealReason: [requiredSealField('sealReasonRequired', 'SealReason')],
  isContract: [requiredSealField('isContractRequired', 'IsContract', value => typeof value === 'boolean')],
  sealLocationLocal: [requiredSealField('sealLocationRequired', 'SealLocation', () =>
    !isContract.value || form.sealLocationLocal || form.sealLocationTaipei)],
  contractTypeConfidential: [requiredSealField('contractTypeRequired', 'ContractType', () =>
    !isContract.value || form.contractTypeConfidential || form.contractTypeSales || form.contractTypeLease ||
    form.contractTypeMaintenance || form.contractTypeFixedAsset || form.contractTypeContracting ||
    form.contractTypeLabor || form.contractTypeSupplier || form.contractTypeOther)],
  nonContractAcceptance: [requiredSealField('nonContractTypeRequired', 'NonContractType', () =>
    !isNonContract.value || form.nonContractAcceptance || form.nonContractCustoms || form.nonContractPacking ||
    form.nonContractInvoice || form.nonContractStatement || form.nonContractOther)],
  contractSubject: [requiredSealField('contractSubjectRequired')],
  contractYears: [requiredSealField('contractYearsRequired')],
  contractStartDate: [requiredSealField('contractPeriodRequired', 'ContractContent', () => !!form.contractStartDate && !!form.contractEndDate)],
  contractPriceType: [requiredSealField('contractPriceTypeRequired')],
  acceptanceDefined: [requiredSealField('acceptanceDefinedRequired', 'ContractContent', value => typeof value === 'boolean')],
  reqDocContract: [requiredSealField('requiredDocsRequired', 'RequiredDocs', () =>
    form.reqDocContract || form.reqDocSpec || form.reqDocQuotation || form.reqDocAcceptance || form.reqDocOther)],
  sealCompany: [
    { required: true, message: t('formbusiness.sealapplication.sealCompanyRequired'), trigger: 'change' }
  ],
  sealDocName: [
    { required: true, message: t('formbusiness.sealapplication.sealDocNameRequired'), trigger: 'blur' }
  ],
  sealOtherDesc: [
    {
      validator: (rule, value, callback) => {
        if (form.sealOther && !String(value || '').trim()) {
          callback(new Error(t('formbusiness.sealapplication.sealOtherDescRequired')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  legalNo: [
    {
      validator: (rule, value, callback) => {
        if (!isContract.value) {
          callback()
          return
        }
        if (!value) {
          callback(new Error(t('formbusiness.sealapplication.legalNoRequired')))
          return
        }
        if (!REGEX_CODE_WITH_DASH.test(value)) {
          callback(new Error(t('formbusiness.sealapplication.legalNoInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  supplierCode: [
    {
      validator: (rule, value, callback) => {
        const s = String(value || '').trim()
        if (s && !REGEX_CODE_WITH_CHINESE.test(s)) {
          callback(new Error(t('formbusiness.sealapplication.supplierCodeInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  purchaseOrderNo: [
    {
      validator: (rule, value, callback) => {
        if (!showSupplierFields.value) {
          callback()
          return
        }
        const s = String(value || '').trim()
        if (!s) {
          callback(new Error(t('formbusiness.sealapplication.purchaseOrderNoRequired')))
          return
        }
        if (!REGEX_PO_NO.test(s)) {
          callback(new Error(t('formbusiness.sealapplication.purchaseOrderNoInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  voidOrderNo: [
    {
      validator: (rule, value, callback) => {
        const s = String(value || '').trim()
        if (s && !REGEX_CODE_WITH_DASH.test(s)) {
          callback(new Error(t('formbusiness.sealapplication.voidOrderNoInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  guarantee: [
    requiredSealField('guaranteeRequired'),
    {
      validator: (rule, value, callback) => {
        const s = String(value || '').trim()
        if (isContract.value && s && !REGEX_CODE_WITH_CHINESE.test(s)) {
          callback(new Error(t('formbusiness.sealapplication.guaranteeInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  currency: [
    {
      validator: (rule, value, callback) => {
        if (isContract.value && !value) {
          callback(new Error(t('formbusiness.sealapplication.currencyRequired')))
          return
        }
        callback()
      },
      trigger: 'change'
    }
  ],
  contractQuantity: [
    requiredSealField('contractQuantityRequired'),
    {
      validator: (rule, value, callback) => {
        const s = String(value ?? '').trim()
        if (isContract.value && s !== '' && !REGEX_NUMBER.test(s)) {
          callback(new Error(t('formbusiness.sealapplication.quantityInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  amountExclTax: [
    requiredSealField('amountExclTaxRequired'),
    {
      validator: (rule, value, callback) => {
        if (isContract.value && !isValidAmountText(value)) {
          callback(new Error(t('formbusiness.sealapplication.amountInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ],
  amountInclTax: [
    requiredSealField('amountInclTaxRequired'),
    {
      validator: (rule, value, callback) => {
        if (isContract.value && !isValidAmountText(value)) {
          callback(new Error(t('formbusiness.sealapplication.amountInvalid')))
          return
        }
        callback()
      },
      trigger: 'blur'
    }
  ]
}
const isSubmitScenario = ref(false)
const rules = computed(() => (isSubmitScenario.value ? submitRules : {}))

// 附件
const generalFileInputRef = ref(null)
const uploadingGeneral = ref(false)
const generalAttachments = ref([])
const custodianAttachments = ref([])
const custodianUploadMissing = ref(false)
const attachmentActionKeys = reactive(new Set())

/* ---------------- 加审人员 ---------------- */

const ADD_REVIEW_MAX_ROWS = 5
// 后端加审字典存在 AddReivew 拼写，两种键都判断，避免键名不匹配时误放行
const ADD_REVIEW_FIELD_KEYS = ['AddReview', 'AddReivew']

const createAddReviewRows = () =>
  Array.from({ length: ADD_REVIEW_MAX_ROWS }, (_, idx) => ({
    _uid: `add-review-row-${idx}`, // 仅供 Vue/Sortable 识别“这是同一个人”，拖拽时随对象整体搬运、从不重新计算
    sortOrder: idx + 1,
    userId: '',
    userNo: '',
    userName: '',
    deptName: '',
    persisted: false, // 后端该顺序已有记录 → 走 Update，否则走 Insert
    dirty: false      // 本地有改动，待随表单保存一并同步
  }))

const addReviewRows = ref(createAddReviewRows())
const addReviewDialogVisible = ref(false)
const addReviewTargetSortOrder = ref(0)
const addReviewUserList = ref([])
const addReviewListLoading = ref(false)
const selectedAddReviewUser = ref(null)
const selectedAddReviewUserId = ref('')
const addReviewFilters = reactive({ userNo: '', userName: '' })
const addReviewPagination = reactive({ pageIndex: 1, pageSize: 10, totalCount: 0 })
const ADD_REVIEW_SEARCH_DEBOUNCE_MS = 300
let addReviewSearchTimer = null
let addReviewListRequestId = 0

// 权限键缺失时 isStepFieldVisible/Editable 默认返回 true，故用 every：任一拼写判否即生效
function isAddReviewVisible () {
  return ADD_REVIEW_FIELD_KEYS.every((key) => isStepFieldVisible(key))
}

function isAddReviewEditable () {
  return ADD_REVIEW_FIELD_KEYS.every((key) => isStepFieldEditable(key))
}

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
      row.persisted = true
      row.dirty = false
    }
  }
  addReviewRows.value = rows
}

async function fetchAddReviewUserList () {
  const requestId = ++addReviewListRequestId
  addReviewListLoading.value = true
  try {
    const res = await post(GET_ADD_REVIEW_USER_PAGE_API, {
      formId: String(form.formId || ''),
      userNo: addReviewFilters.userNo || '',
      userName: addReviewFilters.userName || '',
      pageIndex: String(addReviewPagination.pageIndex),
      pageSize: String(addReviewPagination.pageSize),
      totalCount: String(addReviewPagination.totalCount || 0)
    }, { silentForbiddenError: false })

    if (requestId !== addReviewListRequestId) return

    addReviewUserList.value = Array.isArray(res.data) ? res.data : []
    addReviewPagination.totalCount = Number(res.totalCount) || 0
  } catch (error) {
    reportError(error)

    if (requestId !== addReviewListRequestId) return
    addReviewUserList.value = []
    addReviewPagination.totalCount = 0
  } finally {
    if (requestId === addReviewListRequestId) {
      addReviewListLoading.value = false
    }
  }
}

function clearAddReviewSearchTimer () {
  if (addReviewSearchTimer) {
    clearTimeout(addReviewSearchTimer)
    addReviewSearchTimer = null
  }
}

function scheduleAddReviewListFetch () {
  clearAddReviewSearchTimer()
  addReviewListLoading.value = true
  addReviewSearchTimer = setTimeout(() => {
    addReviewSearchTimer = null
    fetchAddReviewUserList()
  }, ADD_REVIEW_SEARCH_DEBOUNCE_MS)
}

function fetchAddReviewUserListImmediate () {
  clearAddReviewSearchTimer()
  return fetchAddReviewUserList()
}

function handleAddReviewFilterInput () {
  addReviewPagination.pageIndex = 1
  scheduleAddReviewListFetch()
}

function handleAddReviewSearch () {
  addReviewPagination.pageIndex = 1
  fetchAddReviewUserListImmediate()
}

function handleAddReviewReset () {
  addReviewFilters.userNo = ''
  addReviewFilters.userName = ''
  addReviewPagination.pageIndex = 1
  fetchAddReviewUserListImmediate()
}

function handleAddReviewPageChange () {
  fetchAddReviewUserListImmediate()
}

function handleAddReviewSizeChange () {
  addReviewPagination.pageIndex = 1
  fetchAddReviewUserListImmediate()
}

/** 加审人不可选的原因：applicant=申请人本人；duplicate=已在其他加审行中（当前正在更换的行除外）；空串=可选 */
function getAddReviewDisabledReason (user) {
  if (!user) return ''
  const userNo = String(user.userNo ?? '').trim().toLowerCase()
  const applicantNo = String(form.applicantUserNo ?? '').trim().toLowerCase()
  if (userNo && applicantNo && userNo === applicantNo) return 'applicant'
  const duplicated = addReviewRows.value.some(
    (r) => r.sortOrder !== addReviewTargetSortOrder.value && r.userId && String(r.userId) === String(user.userId)
  )
  return duplicated ? 'duplicate' : ''
}

function notifyAddReviewDisabled (reason) {
  const key = reason === 'applicant' ? 'addReviewApplicantUser' : 'addReviewDuplicateUser'
  showFormActionNotice(t(`formbusiness.sealapplication.${key}`), 'warning')
}

function handleAddReviewRowClick (row) {
  if (!row?.userId) return
  const disabledReason = getAddReviewDisabledReason(row)
  if (disabledReason) {
    notifyAddReviewDisabled(disabledReason)
    return
  }
  const isSelected = String(selectedAddReviewUserId.value) === String(row.userId)
  if (isSelected) {
    selectedAddReviewUserId.value = ''
    selectedAddReviewUser.value = null
  } else {
    selectedAddReviewUserId.value = String(row.userId)
    selectedAddReviewUser.value = row
  }
}

async function openAddReviewDialog (row) {
  addReviewTargetSortOrder.value = row.sortOrder
  selectedAddReviewUserId.value = row.userId ? String(row.userId) : ''
  selectedAddReviewUser.value = row.userId
    ? { userId: row.userId, userNo: row.userNo, userName: row.userName, deptName: row.deptName }
    : null
  addReviewFilters.userNo = ''
  addReviewFilters.userName = ''
  addReviewPagination.pageIndex = 1
  addReviewPagination.totalCount = 0
  addReviewUserList.value = []
  addReviewDialogVisible.value = true
  await fetchAddReviewUserListImmediate()
}

function onAddReviewDialogClosed () {
  clearAddReviewSearchTimer()
  addReviewListRequestId += 1
  addReviewListLoading.value = false
  addReviewUserList.value = []
  addReviewPagination.totalCount = 0
  selectedAddReviewUser.value = null
  selectedAddReviewUserId.value = ''
  addReviewTargetSortOrder.value = 0
}

/** 保存单行加审人员：该顺序已落库走 Update，否则走 Insert；静默不提示 */
async function saveAddReviewRow (row, isUpdate) {
  const formId = String(form.formId || '')
  if (!formId || !row.userId) return
  try {
    // 修改接口要求数组入参，且需带上全部加审行
    if (isUpdate) {
      await saveAddReviewRowsBatch(addReviewRows.value)
      return
    }
    const payload = {
      formId,
      deptName: row.deptName || null,
      userId: String(row.userId),
      userNo: row.userNo || null,
      userName: row.userName || null,
      sortOrder: String(row.sortOrder)
    }
    await post(
      INSERT_FORM_ADD_REVIEW_API,
      payload,
      { silentForbiddenError: false }
    )

    row.persisted = true
    row.dirty = false
  } catch (error) {
    reportError(error)

    // 静默：失败时保留 dirty，保存表单时再补一次
  }
}

async function confirmAddReviewUser () {
  const user = selectedAddReviewUser.value
  const row = addReviewRows.value.find((r) => r.sortOrder === addReviewTargetSortOrder.value)
  if (!user?.userId || !row) {
    addReviewDialogVisible.value = false
    return
  }
  const disabledReason = getAddReviewDisabledReason(user)
  if (disabledReason) {
    notifyAddReviewDisabled(disabledReason)
    return
  }
  // 该顺序原本是否已有记录，须在覆盖行数据前取，用于区分新增/修改
  const isUpdate = row.persisted
  row.userId = String(user.userId)
  row.userNo = user.userNo ?? ''
  row.userName = user.userName ?? ''
  row.deptName = user.deptName ?? user.departmentName ?? ''
  row.dirty = true
  addReviewDialogVisible.value = false
  await saveAddReviewRow(row, isUpdate)
}

/** 删除某一顺序在后端的加审记录，静默失败；显式传参而非读 row，供交换内容后仍需删除旧记录的场景复用 */
async function deleteAddReviewRecord (sortOrder, userId) {
  const formId = String(form.formId || '')
  if (!formId || !userId) return
  try {
    const formData = new window.FormData()
    formData.append('formId', formId)
    formData.append('userId', String(userId))
    formData.append('sortOrder', String(sortOrder))
    await post(DELETE_FORM_ADD_REVIEW_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true,
      silentForbiddenError: false
    })
  } catch (error) {
    reportError(error)

    // 静默：删除失败不打断页面操作
  }
}

const addReviewClearingKeys = reactive(new Set())

/** 清空该行：已落库则先删除，全程静默不提示 */
async function clearAddReviewRow (row) {
  if (addReviewClearingKeys.has(row._uid)) return
  addReviewClearingKeys.add(row._uid)
  try {
    if (row.persisted && row.userId) {
      await deleteAddReviewRecord(row.sortOrder, row.userId)
    }
    row.userId = ''
    row.userNo = ''
    row.userName = ''
    row.deptName = ''
    row.persisted = false
    row.dirty = false
  } finally {
    addReviewClearingKeys.delete(row._uid)
  }
}

/** 必须真的搬动数组元素（配合 row-key="_uid"）而非只换字段，否则 Vue 会按 key 把内容纠正回原节点、顺序号乱跳；persisted 按"新位置原有记录"判定，需在重排前记下每个位置状态再套用到新位置 */
async function handleAddReviewDragEnd (oldIndex, newIndex) {
  if (!isAddReviewEditable() || oldIndex === newIndex || oldIndex == null || newIndex == null) return

  const rows = addReviewRows.value
  const previousPersistedByPosition = rows.map((r) => r.persisted)
  const previousUserIdByPosition = rows.map((r) => r.userId)

  const [movedRow] = rows.splice(oldIndex, 1)
  rows.splice(newIndex, 0, movedRow)

  const start = Math.min(oldIndex, newIndex)
  const end = Math.max(oldIndex, newIndex)
  const deleteTasks = []
  rows.forEach((row, idx) => {
    row.sortOrder = idx + 1
    if (idx < start || idx > end) return // 位置未受影响，落库状态不用动
    row.persisted = previousPersistedByPosition[idx]
    if (row.userId) {
      row.dirty = true
    } else if (row.persisted) {
      deleteTasks.push(deleteAddReviewRecord(row.sortOrder, previousUserIdByPosition[idx]).then(() => {
        row.persisted = false
        row.dirty = false
      }))
    }
  })
  await Promise.all(deleteTasks)
  await saveAddReviewRowsBatch(rows)
}

const addReviewTableRef = ref(null)
let addReviewSortableInstance = null

function destroyAddReviewSortable () {
  addReviewSortableInstance?.destroy()
  addReviewSortableInstance = null
}

/** 挂载/重新挂载拖拽：句柄限定在 .add-review-drag-handle，避免拖拽和点击更换/清空按钮冲突 */
async function setupAddReviewSortable () {
  await nextTick()
  const tbody = addReviewTableRef.value?.$el?.querySelector('.el-table__body-wrapper tbody')
  if (!tbody) return
  destroyAddReviewSortable()
  addReviewSortableInstance = Sortable.create(tbody, {
    handle: '.add-review-drag-handle',
    animation: 150,
    disabled: !isAddReviewEditable(),
    onEnd (evt) {
      handleAddReviewDragEnd(evt.oldIndex, evt.newIndex)
    }
  })
}

/** mounted 时通常仍在骨架屏阶段，加审表格还未渲染进 DOM，须等 loading 结束且权限可见后才挂载 Sortable */
const isAddReviewSectionMounted = computed(() => !loading.value && !resultState.visible && isAddReviewVisible())

watch(isAddReviewSectionMounted, (mounted) => {
  if (mounted) setupAddReviewSortable()
  else destroyAddReviewSortable()
})

watch(() => isAddReviewEditable(), (editable) => {
  addReviewSortableInstance?.option('disabled', !editable)
})

onMounted(() => {
  if (isAddReviewSectionMounted.value) setupAddReviewSortable()
})

onBeforeUnmount(() => {
  clearAddReviewSearchTimer()
  destroyAddReviewSortable()
})

/** 拖拽排序后，仅将有加审数据的行整体作为 List 一次性提交，避免逐行多次请求 */
async function saveAddReviewRowsBatch (rows) {
  const formId = String(form.formId || '')
  if (!formId) return
  const list = rows
    .filter((row) => row.userId)
    .map((row) => ({
      formId,
      deptName: row.deptName || null,
      userId: String(row.userId),
      userNo: row.userNo || null,
      userName: row.userName || null,
      sortOrder: String(row.sortOrder)
    }))
  if (!list.length) return
  try {
    await post(UPDATE_FORM_ADD_REVIEW_API, list, { silentForbiddenError: false })

    rows.forEach((row) => {
      if (row.userId) {
        row.persisted = true
        row.dirty = false
      }
    })
  } catch (error) {
    reportError(error)

    // 静默：失败时保留 dirty，保存表单时再补一次
  }
}

/** 保存表单前补发未成功落库的加审行（弹窗确定时已保存过的不会重复提交） */
async function syncAddReviewRows () {
  for (const row of addReviewRows.value) {
    if (!row.dirty || !row.userId) continue
    await saveAddReviewRow(row, row.persisted)
  }
}

function isValidAmountText (value) {
  const s = String(value ?? '').replace(/,/g, '').trim()
  if (s === '') return true
  return /^-?\d+(\.\d+)?$/.test(s)
}

function formatAmountString (raw) {
  const sign = raw.startsWith('-') ? '-' : ''
  const t = sign ? raw.slice(1) : raw
  const dot = t.indexOf('.')
  const ip = dot < 0 ? t : t.substring(0, dot)
  const dp = dot < 0 ? '' : t.substring(dot)
  return sign + ip.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + dp
}

function formatAmountDisplay (value) {
  if (value === undefined || value === null || value === '') return ''
  const raw = String(value).replace(/,/g, '').trim()
  if (!/^-?\d+(\.\d+)?$/.test(raw)) return raw
  return formatAmountString(raw)
}

function parseAmountInput (value) {
  return String(value ?? '').replace(/,/g, '')
}

function formatAmountInput (value) {
  const raw = parseAmountInput(value)
  if (!/^-?\d*(\.\d*)?$/.test(raw)) return raw
  return formatAmountString(raw)
}

function toNumberOrNull (value) {
  const s = String(value ?? '').replace(/,/g, '').trim()
  if (s === '') return null
  const n = Number(s)
  return Number.isFinite(n) ? n : null
}

function clearNonContractTypes () {
  form.nonContractAcceptance = false
  form.nonContractCustoms = false
  form.nonContractPacking = false
  form.nonContractInvoice = false
  form.nonContractStatement = false
  form.nonContractOther = false
}

function clearContractOnlyFields () {
  form.legalNo = ''
  form.supplierCode = ''
  form.purchaseOrderNo = ''
  form.contractTypeConfidential = false
  form.contractTypeSales = false
  form.contractTypeLease = false
  form.contractTypeMaintenance = false
  form.contractTypeFixedAsset = false
  form.contractTypeContracting = false
  form.contractTypeLabor = false
  form.contractTypeSupplier = false
  form.contractTypeOther = false
  form.sealLocationLocal = false
  form.sealLocationTaipei = false
  form.contractYears = ''
  form.contractStartDate = ''
  form.contractEndDate = ''
  form.contractSubject = ''
  form.contractQuantity = ''
  form.contractPriceType = ''
  form.currency = ''
  form.amountExclTax = ''
  form.amountInclTax = ''
  form.guarantee = ''
  form.acceptanceDefined = null
}

function handleContractChange (val) {
  if (val === true) {
    clearNonContractTypes()
  } else {
    clearContractOnlyFields()
  }
  nextTick(() => formRef.value?.clearValidate())
}

async function fetchSealDrop () {
  try {
    const res = await post(GET_SEAL_DROP_API, {}, { silentForbiddenError: false })
    const data = res.data || {}
    companyOptions.value = Array.isArray(data.companyList) ? data.companyList : []
    currencyOptions.value = Array.isArray(data.currencyList) ? data.currencyList : []
  } catch (error) {
    reportError(error)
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
      const disabledRaw = item.isDisabled ?? item.IsDisabled
      const isEditable = (disabledRaw !== undefined && disabledRaw !== null && disabledRaw !== '')
        ? Number(disabledRaw) !== 1
        : normalizePermissionFlag(item.isEditable ?? item.IsEditable, true)
      const isVisible = normalizePermissionFlag(item.isVisible ?? item.IsVisible, true)
      const key = normalizeFieldKey(fieldKey)
      const prev = map[key]
      // 同一 fieldKey 在权限列表中出现多次时，取更严格（更受限）的一条，避免被后一条静默覆盖
      map[key] = prev
        ? { isVisible: prev.isVisible && isVisible, isEditable: prev.isEditable && isEditable }
        : { isVisible, isEditable }
    }
  }
  stepFieldPermissionMap.value = map
}

function isStepFieldVisible (fieldKey) {
  const perm = stepFieldPermissionMap.value[normalizeFieldKey(fieldKey)]
  if (!perm) return true
  return perm.isVisible
}

function isStepFieldEditable (fieldKey) {
  const perm = stepFieldPermissionMap.value[normalizeFieldKey(fieldKey)]
  if (!perm) return true
  return perm.isEditable
}

async function bindFormData (data) {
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
  form.amountExclTax = formatAmountDisplay(data.amountExclTax)
  form.amountInclTax = formatAmountDisplay(data.amountInclTax)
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

  if (form.formId) {
    router.replace({ path: route.path, query: { ...route.query, formId: String(form.formId) } })
  }
}

async function getSealApplicationDetail (formId) {
  try {
    const res = await post(
      GET_SEALAPPLICATION_API,
      new URLSearchParams({ formId: String(formId || ''), type: 'Review' }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        silentForbiddenError: false,
        silentErrorCodes: [400, 403]
      }
    )

    await bindFormData(res.data || {})
    if (isStepFieldVisible('Reject')) {
      await fetchRejectStepDrop()
    }
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    if (error.code === 400) showBadRequestResult(error.message)
    reportError(error)
  }
}

async function initSealApplication () {
  try {
    const res = await post(
      INIT_SEALAPPLICATION_API,
      new URLSearchParams({ formTypeId: String(route.query.formTypeId || '') }),
      {
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        silentForbiddenError: false,
        silentErrorCodes: [400, 403]
      }
    )

    const raw = res.data
    if (raw == null) return
    if (typeof raw === 'object' && !Array.isArray(raw)) {
      await bindFormData(raw)
      return
    }
    form.formId = String(raw)
    await getSealApplicationDetail(form.formId)
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    if (error.code === 400) showBadRequestResult(error.message)
    reportError(error)
  }
}

function buildPayload () {
  const contractNow = isContract.value
  const nonContractNow = form.isContract === false
  return {
    formId: String(form.formId || ''),
    sealCompany: form.sealCompany || null,
    sealDocName: form.sealDocName || null,
    sealOfficial: !!form.sealOfficial,
    sealStamp: !!form.sealStamp,
    sealSigningBar: !!form.sealSigningBar,
    sealContract: !!form.sealContract,
    sealOther: !!form.sealOther,
    sealOtherDesc: form.sealOtherDesc || null,
    counterparty: form.counterparty || null,
    supplierCode: contractNow ? (form.supplierCode || null) : null,
    sealReason: form.sealReason || null,
    isContract: form.isContract,
    legalNo: contractNow ? (form.legalNo || null) : null,
    contractTypeConfidential: contractNow && !!form.contractTypeConfidential,
    contractTypeSales: contractNow && !!form.contractTypeSales,
    contractTypeLease: contractNow && !!form.contractTypeLease,
    contractTypeMaintenance: contractNow && !!form.contractTypeMaintenance,
    contractTypeFixedAsset: contractNow && !!form.contractTypeFixedAsset,
    contractTypeContracting: contractNow && !!form.contractTypeContracting,
    contractTypeLabor: contractNow && !!form.contractTypeLabor,
    contractTypeSupplier: contractNow && !!form.contractTypeSupplier,
    contractTypeOther: contractNow && !!form.contractTypeOther,
    nonContractAcceptance: nonContractNow && !!form.nonContractAcceptance,
    nonContractCustoms: nonContractNow && !!form.nonContractCustoms,
    nonContractPacking: nonContractNow && !!form.nonContractPacking,
    nonContractInvoice: nonContractNow && !!form.nonContractInvoice,
    nonContractStatement: nonContractNow && !!form.nonContractStatement,
    nonContractOther: nonContractNow && !!form.nonContractOther,
    purchaseOrderNo: contractNow ? (form.purchaseOrderNo || null) : null,
    voidOrderNo: form.voidOrderNo || null,
    sealLocationLocal: contractNow && !!form.sealLocationLocal,
    sealLocationTaipei: contractNow && !!form.sealLocationTaipei,
    contractYears: contractNow ? (form.contractYears || null) : null,
    contractStartDate: contractNow && form.contractStartDate ? form.contractStartDate : null,
    contractEndDate: contractNow && form.contractEndDate ? form.contractEndDate : null,
    contractSubject: contractNow ? (form.contractSubject || null) : null,
    contractQuantity: contractNow ? toNumberOrNull(form.contractQuantity) : null,
    contractPriceType: contractNow ? (form.contractPriceType || null) : null,
    currency: contractNow ? (form.currency || null) : null,
    amountExclTax: contractNow ? toNumberOrNull(form.amountExclTax) : null,
    amountInclTax: contractNow ? toNumberOrNull(form.amountInclTax) : null,
    guarantee: contractNow ? (form.guarantee || null) : null,
    acceptanceDefined: contractNow ? form.acceptanceDefined : null,
    reqDocContract: !!form.reqDocContract,
    reqDocSpec: !!form.reqDocSpec,
    reqDocQuotation: !!form.reqDocQuotation,
    reqDocAcceptance: !!form.reqDocAcceptance,
    reqDocOther: !!form.reqDocOther,
    legalDocsComplete: form.legalDocsComplete,
    legalAmountConsistent: form.legalAmountConsistent,
    legalIsStandardContract: form.legalIsStandardContract
  }
}

function checkNumericFields () {
  if (!isContract.value) return true
  const qty = String(form.contractQuantity ?? '').trim()
  if (qty !== '' && !REGEX_NUMBER.test(qty)) {
    showFormActionNotice(t('formbusiness.sealapplication.quantityInvalid'), 'warning')
    return false
  }
  if (!isValidAmountText(form.amountExclTax)) {
    showFormActionNotice(t('formbusiness.sealapplication.amountInvalid'), 'warning')
    return false
  }
  if (!isValidAmountText(form.amountInclTax)) {
    showFormActionNotice(t('formbusiness.sealapplication.amountInvalid'), 'warning')
    return false
  }
  return true
}

async function saveSealRequest (payload) {
  // 先同步加审人员，再保存表单；暂存与送审两条路径都经过这里
  await syncAddReviewRows()
  return post(SAVE_SEALAPPLICATION_API, payload, { silentForbiddenError: false })
}

async function validateSealBeforeAction (payload) {
  try {
    const res = await post(VALIDATE_SEALAPPLICATION_API, payload, { silentForbiddenError: false, silentErrorCodes: [403] })
    if (res.data === false) {
      showFormActionNotice(res?.message || t('formbusiness.sealapplication.submitFailed'), 'warning')
      return false
    }
    return true
  } catch (error) {
    if (error.code === 403) showForbiddenResult()
    return false
  }
}

async function onSubmit () {
  if (!checkNumericFields()) return
  saving.value = true
  try {
    const res = await saveSealRequest(buildPayload())
    isSubmitScenario.value = false
    formRef.value?.clearValidate()
    showFormActionNotice(res.message || t('common.saveSuccess'), 'success')
  } catch (error) {
    reportError(error)
  } finally {
    saving.value = false
  }
}

function checkCustodianAttachmentBeforeSubmit () {
  custodianUploadMissing.value = showCustodianUpload.value && isStepFieldEditable('UploadCustodian') && custodianAttachments.value.length === 0
  if (!custodianUploadMissing.value) return true
  scrollToInvalidField(formRef.value, 'custodianAttachments')
  return false
}

async function onSubmitForApproval () {
  if (!checkNumericFields()) return
  if (!checkCustodianAttachmentBeforeSubmit()) return
  isSubmitScenario.value = true
  await nextTick()
  const invalidFields = await new Promise((resolve) => {
    formRef.value?.validate((valid, fields) => resolve(valid ? null : fields))
  })
  if (invalidFields) {
    await scrollToInvalidField(formRef.value)
    return
  }
  try {
    await ElMessageBox.confirm(
      t('formbusiness.sealapplication.submitConfirmMessage'),
      t('formbusiness.sealapplication.submitConfirmTitle'),
      { confirmButtonText: t('common.confirm'), cancelButtonText: t('common.cancel'), type: 'warning' }
    )
  } catch {
    return
  }
  await submitApproval(async () => {
    const payload = buildPayload()
    const validated = await validateSealBeforeAction(payload)
    if (!validated) return false
    await saveSealRequest(payload)
    return true
  })
}

async function onApproveAgain () {
  const formId = String(form.formId || '')
  if (!formId) return
  isSubmitScenario.value = false
  resultState.visible = false
  resultState.automatic = false
  approvalComment.value = ''
  loading.value = true
  try {
    await getSealApplicationDetail(formId)
  } finally {
    loading.value = false
  }
}

function showResult (status, titleKey, subTitleKey) {
  resultState.variant = 'standard'
  resultState.detailMessage = ''
  resultState.visible = true
  resultState.automatic = false
  resultState.status = status
  resultState.titleKey = titleKey
  resultState.subTitleKey = subTitleKey
}

function showFormActionNotice (message, type = 'success') {
  const text = typeof message === 'string' ? message.trim() : ''
  ElNotification({
    title: '',
    message: text || (type === 'success' ? t('common.success') : t('common.operationFailed')),
    type,
    position: 'top-right'
  })
}

function showForbiddenResult () {
  resultState.variant = 'forbidden'
  resultState.detailMessage = ''
  resultState.visible = true
  resultState.status = 'warning'
  resultState.titleKey = 'formbusiness.publicform.forbiddenReviewTitle'
  resultState.subTitleKey = 'formbusiness.publicform.forbiddenReviewSubTitle'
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

function viewFormDetail () {
  const formId = String(form.formId || '')
  if (!formId) return
  const query = { formId }
  const lang = route.query.lang ?? route.query.Lang
  if (lang != null) query.lang = lang
  router.replace({ path: '/formbusiness/forms/sealapplication/sealapplication_v', query })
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

async function printSealPdf () {
  if (!form.formId || printingPdf.value) return
  printingPdf.value = true
  try {
    const data = new FormData()
    data.append('formId', String(form.formId))
    const blob = await service({
      url: PRINT_SEALAPPLICATION_PDF_API,
      method: 'post',
      data,
      headers: { 'Content-Type': 'multipart/form-data' },
      responseType: 'blob'
    })
    if (!(blob instanceof Blob) || !blob.size || !blob.type.includes('pdf')) {
      throw new Error(t('formbusiness.sealapplication.printPdfFailed'))
    }
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${form.formNo || 'seal-application'}.pdf`
    document.body.appendChild(link)
    link.click()
    link.remove()
    URL.revokeObjectURL(url)
  } catch (error) {
    reportError(error)
  } finally {
    printingPdf.value = false
  }
}

/* ---------------- 附件 ---------------- */

function openGeneralFilePicker () {
  if (uploadingGeneral.value) return
  generalFileInputRef.value?.click()
}

function onGeneralFileChange (event) {
  const files = Array.from(event?.target?.files || [])
  if (files.length > 0) {
    uploadFiles(files)
  }
}

async function uploadFiles (filesToUpload) {
  uploadingGeneral.value = true

  try {
    const formData = new window.FormData()
    formData.append('formId', String(form.formId || ''))
    for (const item of filesToUpload) {
      if (item instanceof File) {
        formData.append('files', item, item.name)
      }
    }
    const res = await post(UPLOAD_FILE_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true,
      timeout: UPLOAD_API_TIMEOUT,
      silentForbiddenError: false
    })

    const files = Array.isArray(res.data) ? res.data : []
    generalAttachments.value = [...generalAttachments.value, ...files]
    showFormActionNotice(res.message || t('formbusiness.sealapplication.uploadSuccess'), 'success')
  } catch (error) {
    reportError(error, t('formbusiness.sealapplication.uploadFailed'))
  } finally {
    uploadingGeneral.value = false
    if (generalFileInputRef.value) generalFileInputRef.value.value = ''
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
    formData.append('attachmentPath', String(file?.attachmentPath ?? ''))
    await post(DELETE_FILE_API, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
      skipDedupe: true,
      silentForbiddenError: false
    })

    generalAttachments.value.splice(idx, 1)
  } catch (error) {
    if (error.code === 400) showBadRequestResult(error.message)

    reportError(error, t('formbusiness.sealapplication.deleteFailed'))
  } finally {
    attachmentActionKeys.delete(key)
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
    const routeToken = route.query.token || route.query.Token || getLocationQueryParam('token', 'Token')
    if (routeToken) {
      const tokenFormId = await resolveTokenFormId(routeToken)
      if (!tokenFormId) return
      form.formId = tokenFormId
      await fetchSealDrop()
      await getSealApplicationDetail(tokenFormId)
      return
    }

    await fetchSealDrop()
    const routeFormId = route.query.formId || route.params?.formId
    if (routeFormId) {
      form.formId = String(routeFormId)
      await getSealApplicationDetail(form.formId)
    } else {
      await initSealApplication()
    }
  } catch (error) {
    reportError(error, t('formbusiness.messages.loadError'))
  } finally {
    loading.value = false
  }
})

</script>

<style scoped>
@import '@/assets/styles/formbusiness-form.css';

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

.result-automatic-hint {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.7;
  color: var(--el-color-warning);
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

.leave-form :deep(.el-input__wrapper),
.leave-form :deep(.el-select .el-input__wrapper),
.leave-form :deep(.el-date-editor) {
  border-color: #c0c4cc;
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

.checkbox-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 24px;
}

.date-range-row {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.date-range-separator {
  flex-shrink: 0;
  color: var(--el-text-color-secondary);
}

.legal-confirm-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  width: 100%;
}

.legal-confirm-item {
  margin-bottom: 8px;
}

.legal-confirm-item :deep(.el-form-item__content) {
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

.upload-section {
  width: 100%;
}

.upload-actions {
  margin-bottom: 10px;
}

.custodian-upload-hint {
  margin-bottom: 8px;
  font-size: 13px;
  color: #e6a23c;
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

.add-review-divider {
  margin: 30px 0 24px;
}

.add-review-table {
  width: 100%;
}

.add-review-drag-handle {
  cursor: grab;
  color: var(--el-text-color-secondary);
}

.add-review-drag-handle:active {
  cursor: grabbing;
}

/* 选人弹窗：与请假单/传签单选择加审人弹窗保持一致 */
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

.approval-comment-row {
  margin-top: 12px;
}

.approval-comment-row .el-form-item {
  margin-bottom: 6px;
}

.form-actions-form-item {
  margin-top: 24px;
}

.form-actions-form-item :deep(.el-form-item__content) {
  width: 100%;
}

.form-actions-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  gap: 12px;
  flex-wrap: wrap;
}

.form-actions-buttons {
  display: flex;
  align-items: center;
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
