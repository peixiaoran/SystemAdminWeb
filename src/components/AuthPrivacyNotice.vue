<template>
  <div class="auth-privacy">
    <p class="auth-privacy-text">
      {{ $t('privacy.noticePrefix') }}<button type="button" class="auth-link-button" @click="visible = true">{{ $t('privacy.linkText') }}</button>{{ $t('privacy.noticeSuffix') }}
    </p>

    <el-dialog
      v-model="visible"
      :title="$t('privacy.title')"
      width="640px"
      append-to-body
      class="privacy-dialog"
    >
      <div class="privacy-body">
        <p class="privacy-updated">{{ $t('privacy.updatedAt') }}</p>
        <p class="privacy-intro">{{ $t('privacy.intro') }}</p>
        <section v-for="key in sectionKeys" :key="key" class="privacy-section">
          <h3>{{ $t(`privacy.sections.${key}.title`) }}</h3>
          <p>{{ $t(`privacy.sections.${key}.body`) }}</p>
        </section>
      </div>
      <template #footer>
        <el-button class="privacy-close-button" @click="visible = false">{{ $t('common.close') }}</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref } from 'vue'

const visible = ref(false)
const sectionKeys = ['collection', 'usage', 'storage', 'sharing', 'rights', 'contact']
</script>

<style scoped>
.auth-privacy {
  margin-top: 22px;
  padding-top: 18px;
  border-top: 1px solid #eeeeee;
}

.auth-privacy-text {
  margin: 0;
  font-size: 12px;
  line-height: 1.7;
  color: #8c8c8c;
  text-align: center;
  white-space: nowrap;
}
</style>

<style>
.privacy-dialog {
  max-width: calc(100vw - 32px);
  border-radius: 20px;
}

.privacy-dialog .el-dialog__title {
  font-weight: 600;
  color: #111111;
}

.privacy-body {
  max-height: 60vh;
  overflow-y: auto;
  padding-right: 4px;
}

.privacy-updated {
  margin: 0 0 12px;
  font-size: 12px;
  color: #8c8c8c;
}

.privacy-intro {
  margin: 0 0 18px;
  font-size: 14px;
  line-height: 1.8;
  color: #333333;
}

.privacy-section {
  margin-bottom: 16px;
}

.privacy-section h3 {
  margin: 0 0 6px;
  font-size: 15px;
  font-weight: 600;
  color: #111111;
}

.privacy-section p {
  margin: 0;
  font-size: 14px;
  line-height: 1.8;
  color: #444444;
}

.privacy-close-button {
  min-width: 88px;
  border: none;
  border-radius: 12px;
  background: #111111;
  color: #ffffff;
}

.privacy-close-button:hover,
.privacy-close-button:focus-visible {
  background: #2b2b2b;
  color: #ffffff;
}
</style>
