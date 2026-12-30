<template>
  <div class="language-switcher">
    <el-dropdown @command="handleCommand" trigger="click" popper-class="language-switcher-dropdown-popper">
      <span class="language-selector">
        <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="language-icon">
          <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
        </svg>
        <span class="language-text">{{ currentLanguageLabel }}</span>
        <el-icon><ArrowDown /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item v-for="(label, value) in languages" :key="value" :command="value" :class="{ 'active': locale === value }">
            <span>{{ label }}</span>
            <el-icon v-if="locale === value"><Check /></el-icon>
          </el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { updateRouteTitle } from '@/utils/updateRouteTitle'
import { ArrowDown, Check } from '@element-plus/icons-vue'

const { t, locale } = useI18n()

// 获取所有支持的语言选项
const languages = computed(() => {
  return {
    'zh-CN': t('login.languages.zh-CN'),
    'en-US': t('login.languages.en-US')
  }
})

// 获取当前语言标签
const currentLanguageLabel = computed(() => {
  return languages.value[locale.value] || languages.value['zh-CN']
})

// 切换语言
const handleCommand = (command) => {
  if (command !== locale.value) {
    locale.value = command
    localStorage.setItem('language', command)
    
    // 更新路由标题
    updateRouteTitle()
    
    // 刷新页面以更新用户名显示
    window.location.reload()
  }
}
</script>

<style scoped>
.language-switcher {
  display: inline-block;
}

.language-selector {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 0 12px;
  height: 32px;
  border-radius: 4px;
}

.language-icon {
  margin-right: 1px;
  width: 16px;
  height: 16px;
  color: #606266;
}

.language-text {
  margin: 0 4px;
  font-size: 14px;
}
</style>

<!-- 语言下拉菜单弹层（挂载到 body，需用 popper-class 限定） -->
<style>
.language-switcher-dropdown-popper.el-popper.el-dropdown__popper {
  
  padding: 4px;
  border: 1px solid #eceef2;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12), 0 2px 8px rgba(15, 23, 42, 0.06);
}

.language-switcher-dropdown-popper .el-popper__arrow {
  display: none;
}

.language-switcher-dropdown-popper .el-dropdown-menu {
  padding: 0;
  border: none;
  background: transparent;
}

.language-switcher-dropdown-popper .el-dropdown-menu__item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 7px 12px;
  margin: 1px 0;
  border-radius: 6px;
  font-size: 13.5px;
  font-weight: 500;
  line-height: 18px;
  color: #1f2937;
  transition: background-color 0.15s ease;
}

.language-switcher-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):hover,
.language-switcher-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):focus {
  background-color: #f3f4f6;
  color: #1f2937;
}

.language-switcher-dropdown-popper .el-dropdown-menu__item.active {
  color: #1f2937;
  font-weight: 600;
}

.language-switcher-dropdown-popper .el-dropdown-menu__item i,
.language-switcher-dropdown-popper .el-dropdown-menu__item svg {
  flex-shrink: 0;
  margin-right: 0;
  color: #4b5563;
  font-size: 14px;
}
</style>

