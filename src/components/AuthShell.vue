<template>
  <div class="auth-page">
    <div class="auth-shell">
      <aside class="auth-brand">
        <div class="auth-brand__top">
          <svg class="auth-brand__logo" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M22 16 H44.5 q4.5 0 4.5 4.5 V24" stroke="#f2ead7" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
            <path d="M49 40 V43.5 q0 4.5 -4.5 4.5 H22" stroke="#f2ead7" stroke-width="2.4" stroke-linecap="round" opacity="0.55" />
            <rect x="6" y="8" width="16" height="16" rx="5" fill="none" stroke="#f2ead7" stroke-width="2.4" stroke-linejoin="round" opacity="0.75" />
            <path d="M10.5 13.5 H17.5 M10.5 17 H15" stroke="#f2ead7" stroke-width="1.7" stroke-linecap="round" opacity="0.75" />
            <rect x="41" y="24" width="16" height="16" rx="5" fill="#d9c79e" />
            <circle cx="45.6" cy="32" r="1.25" fill="#1b1a17" />
            <circle cx="49" cy="32" r="1.25" fill="#1b1a17" />
            <circle cx="52.4" cy="32" r="1.25" fill="#1b1a17" />
            <rect x="6" y="40" width="16" height="16" rx="5" fill="none" stroke="#f2ead7" stroke-width="2.4" stroke-linejoin="round" opacity="0.75" />
            <path d="M10.6 48 l2.8 2.8 l4.6 -5.6" stroke="#f2ead7" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" opacity="0.75" />
          </svg>
          <div class="auth-brand__name">{{ $t('login.title') }}</div>
        </div>

        <div class="auth-flow" aria-hidden="true">
          <span class="auth-flow__beam"></span>
          <div
            v-for="step in flowSteps"
            :key="step.key"
            class="auth-flow__node"
            :class="{ 'is-active': activeStep === step.index }"
          >
            <div class="auth-flow__marker">
              <el-icon><component :is="step.icon" /></el-icon>
            </div>
            <div class="auth-flow__content">
              <div class="auth-flow__title">{{ step.title }}</div>
              <div class="auth-flow__desc">{{ step.desc }}</div>
            </div>
          </div>
        </div>

        <p class="auth-brand__tagline">{{ $t('auth.tagline') }}</p>
      </aside>

      <main class="auth-panel">
        <div class="auth-panel__top">
          <slot name="top" />
        </div>
        <div class="auth-panel__body">
          <header class="auth-heading">
            <h1>{{ heading }}</h1>
            <p v-if="subtitle">{{ subtitle }}</p>
          </header>
          <slot />
        </div>
        <div class="auth-panel__foot">
          <slot name="footer" />
        </div>
      </main>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { EditPen, CircleCheck, FolderOpened } from '@element-plus/icons-vue'
import '@/assets/styles/auth.css'

defineProps({
  heading: { type: String, default: '' },
  subtitle: { type: String, default: '' },
  activeStep: { type: Number, default: 1 }
})

const { t } = useI18n()

const flowSteps = computed(() => [
  { key: 'apply', index: 1, icon: EditPen, title: t('auth.steps.apply'), desc: t('auth.steps.applyDesc') },
  { key: 'review', index: 2, icon: CircleCheck, title: t('auth.steps.review'), desc: t('auth.steps.reviewDesc') },
  { key: 'archive', index: 3, icon: FolderOpened, title: t('auth.steps.archive'), desc: t('auth.steps.archiveDesc') }
])
</script>
