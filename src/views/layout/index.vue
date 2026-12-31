<template>
  <div class="app-container">
    <!-- 侧边菜单 -->
    <el-aside :width="isCollapse ? '64px' : '230px'" class="aside-container">
      <div class="logo-container">
        <div class="logo-content" v-if="!isCollapse">
          <el-icon class="logo-icon"><Operation /></el-icon>
          <h1 class="logo-text">{{ $t('common.systemTitle') }}</h1>
        </div>
        <el-icon v-else class="logo-mini"><Operation /></el-icon>
      </div>

      <!-- 菜单组件 -->
      <el-menu
        v-if="menuList.length > 0"
        ref="menuRef"
        :default-active="activeMenu"
        :default-openeds="openedMenus"
        :collapse="isCollapse"
        :unique-opened="false"
        router
        class="el-menu-vertical"
        @select="handleMenuSelect"
        @open="handleMenuOpen"
        @close="handleMenuClose"
      >
        <template v-for="menu in menuList" :key="menu.menuId">
          <!-- 一级菜单（有子菜单） -->
          <el-sub-menu v-if="menu.menuChildList && menu.menuChildList.length > 0" :index="menu.path || menu.menuId">
            <template #title>
              <el-icon><component :is="menu.menuIcon || 'Menu'" :key="menu.menuIcon || 'Menu'" /></el-icon>
              <span>{{ menu.menuName }}</span>
            </template>

            <!-- 二级菜单 -->
            <el-menu-item
              v-for="subMenu in menu.menuChildList"
              :key="subMenu.menuId"
              :index="getFormattedPath(subMenu.path)"
              :class="{'custom-active': isMenuActive(subMenu.path)}"
              @click="handleMenuClick(subMenu)"
            >
              <el-icon><component :is="subMenu.menuIcon || 'Document'" :key="subMenu.menuIcon || 'Document'" /></el-icon>
              <span>{{ subMenu.menuName }}</span>
            </el-menu-item>
          </el-sub-menu>

          <!-- 一级菜单（无子菜单） -->
          <el-menu-item v-else :index="menu.path" class="top-level-menu-item" @click="handleMenuClick(menu)">
            <el-icon><component :is="menu.menuIcon || 'Menu'" :key="menu.menuIcon || 'Menu'" /></el-icon>
            <span>{{ menu.menuName }}</span>
          </el-menu-item>
        </template>
      </el-menu>
    </el-aside>

    <!-- 主要内容区 -->
    <el-container class="main-container">
      <!-- 顶部导航栏 -->
      <el-header class="header">
        <div class="breadcrumb">
          <div class="collapse-btn-header" @click="toggleCollapse">
            <el-icon v-if="isCollapse"><Expand /></el-icon>
            <el-icon v-else><Fold /></el-icon>
          </div>

          <el-breadcrumb separator="/">
            <el-breadcrumb-item>{{ $t('common.home') }}</el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentSystemName">{{ currentSystemName }}</el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="right-menu">
          <!-- 返回首页按钮，使用SVG -->
          <div class="home-button" @click="returnToModuleSelect">
            <svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="2" fill="none" stroke-linecap="round" stroke-linejoin="round" class="icon">
              <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
              <polyline points="9 22 9 12 15 12 15 22"></polyline>
            </svg>
            <span>{{ $t('common.backToHome') }}</span>
          </div>

          <!-- 语言切换下拉菜单 -->
          <el-dropdown trigger="click" class="language-dropdown" popper-class="layout-dropdown-popper layout-language-popper">
            <div class="language-selector">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" class="icon">
                <path d="M12.87 15.07l-2.54-2.51.03-.03c1.74-1.94 2.98-4.17 3.71-6.53H17V4h-7V2H8v2H1v1.99h11.17C11.5 7.92 10.44 9.75 9 11.35 8.07 10.32 7.3 9.19 6.69 8h-2c.73 1.63 1.73 3.17 2.98 4.56l-5.09 5.02L4 19l5-5 3.11 3.11.76-2.04zM18.5 10h-2L12 22h2l1.12-3h4.75L21 22h2l-4.5-12zm-2.62 7l1.62-4.33L19.12 17h-3.24z"/>
              </svg>
              <span class="language-text">{{ currentLanguageLabel }}</span>
              <el-icon class="el-icon-arrow-down"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="(label, value) in languages"
                  :key="value"
                  :class="{ active: locale === value }"
                  @click="handleLanguageChange(value)">
                  <span>{{ label }}</span>
                  <el-icon v-if="locale === value"><Check /></el-icon>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>

          <el-dropdown trigger="click" popper-class="layout-dropdown-popper">
            <div class="avatar-wrapper">
              <el-avatar
                size="small"
                :src="userAvatar"
                :alt="username" />
              <span class="username">{{ username }}</span>
              <el-icon class="el-icon-arrow-down"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item @click="goPersonalInfo">
                  <el-icon><User /></el-icon>
                  <span>{{ $t('common.personalInfo') }}</span>
                </el-dropdown-item>
                <el-dropdown-item class="dropdown-item-divided" @click="userStore.logout()">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
                    <path d="M17 7l-1.41 1.41L18.17 11H8v2h10.17l-2.58 2.59L17 17l5-5zM4 5h8V3H4c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h8v-2H4V5z"/>
                  </svg>
                  <span>{{ $t('common.safeLogout') }}</span>
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 标签栏 -->
      <div class="tags-view-container">
        <el-tabs
          v-model="activeTabName"
          type="card"
          @tab-click="handleTabClick"
          @tab-remove="removeTab"
        >
          <el-tab-pane
            v-for="tab in visitedTabs"
            :key="tab.path"
            :label="tab.title"
            :name="tab.path"
            closable
          >
            <template #label>
              <div @contextmenu.prevent="(e) => handleContextMenu(e, tab)" class="tab-label">
                <el-icon class="tab-icon" v-if="tab.icon"><component :is="tab.icon" /></el-icon>
                <span>{{ tab.title }}</span>
              </div>
            </template>
          </el-tab-pane>
        </el-tabs>

        <!-- 右键菜单 -->
        <div v-show="contextMenuVisible" ref="contextMenuRef" :style="contextMenuStyle" class="context-menu">
          <div class="context-menu-item" @click="refreshSelectedTag">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" class="menu-icon">
              <path d="M17.65 6.35C16.2 4.9 14.21 4 12 4c-4.42 0-7.99 3.58-7.99 8s3.57 8 7.99 8c3.73 0 6.84-2.55 7.73-6h-2.08c-.82 2.33-3.04 4-5.65 4-3.31 0-6-2.69-6-6s2.69-6 6-6c1.66 0 3.14.69 4.22 1.78L13 11h7V4l-2.35 2.35z"/>
            </svg>
            {{ $t('common.refreshPage') }}
          </div>
          <div class="context-menu-item" @click="closeSelectedTag">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" class="menu-icon">
              <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
            </svg>
            {{ $t('common.closeCurrentTab') }}
          </div>
          <div class="context-menu-item" @click="closeOthersTags">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" class="menu-icon">
              <path d="M15.5 14h-.79l-.28-.27C15.41 12.59 16 11.11 16 9.5 16 5.91 13.09 3 9.5 3S3 5.91 3 9.5 5.91 16 9.5 16c1.61 0 3.09-.59 4.23-1.57l.27.28v.79l5 4.99L20.49 19l-4.99-5zm-6 0C7.01 14 5 11.99 5 9.5S7.01 5 9.5 5 14 7.01 14 9.5 11.99 14 9.5 14z"/>
              <circle cx="9.5" cy="9.5" r="1"/>
            </svg>
            {{ $t('common.closeOtherTabs') }}
          </div>
          <div class="context-menu-item" @click="closeAllTags">
            <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" class="menu-icon">
              <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/>
            </svg>
            {{ $t('common.closeAllTabs') }}
          </div>
        </div>
      </div>

      <!-- 主要内容区域  -->
      <el-main class="main-content">
        <router-view v-slot="{ Component, route }">
          <transition name="page-slide" mode="out-in">
            <keep-alive :include="keepAliveIncludes">
              <component
                :is="getComponentName(Component, route.path)"
                :key="getViewKey(route.path)"
                class="router-view-component" />
            </keep-alive>
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, onBeforeUnmount, nextTick, watch, computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage, reportError } from '@/utils/message'
import { post } from '@/utils/request'
import { MENU_API } from '@/config/api/modulemenu/menu'
import { MODULE_API } from '@/config/api/modulemenu/menu'
import { useUserStore } from '@/stores/user'
import { usePMenuStore } from '@/stores/pmenu'
import { Fold, Expand, ArrowDown, Operation, User, Check } from '@element-plus/icons-vue'
import { useI18n } from 'vue-i18n'
import { resolveFileUrl } from '@/utils/fileUrl'
import defaultAvatar from '@/assets/images/default-avatar.svg'

// 状态
const router = useRouter()
const route = useRoute()
const userStore = useUserStore()
const pmenuStore = usePMenuStore()
const { t, locale } = useI18n()
const isCollapse = ref(false)
const menuList = ref([])
const menuRef = ref(null)
const OPENED_MENUS_KEY = 'menu-openeds'
const readOpenedMenus = () => {
  try {
    const raw = JSON.parse(localStorage.getItem(OPENED_MENUS_KEY) || '[]')
    return Array.isArray(raw) ? raw.filter(item => typeof item === 'string') : []
  } catch {
    return []
  }
}
const openedMenus = ref(readOpenedMenus())
const saveOpenedMenus = () => {
  try {
    localStorage.setItem(OPENED_MENUS_KEY, JSON.stringify(openedMenus.value))
  } catch {
    // 静默处理错误
  }
}
const handleMenuOpen = (index) => {
  if (!openedMenus.value.includes(index)) {
    openedMenus.value.push(index)
    saveOpenedMenus()
  }
}
const handleMenuClose = (index) => {
  openedMenus.value = openedMenus.value.filter(item => item !== index)
  saveOpenedMenus()
}
const username = computed(() => userStore.getDisplayName)
const userAvatar = computed(() => {
  const avatar = userStore.avatar
  return avatar ? resolveFileUrl(avatar) : defaultAvatar
})
const currentSystemName = computed(() => {
  // 优先用多语言字段
  if (locale.value === 'en-US') {
    return pmenuStore.currentModuleNameEn || pmenuStore.currentModuleName || ''
  } else {
    return pmenuStore.currentModuleNameCn || pmenuStore.currentModuleName || ''
  }
})

// 标签相关状态
const activeTabName = ref('')
const visitedTabs = ref([])
const cachedTabs = ref([])

// keep-alive 缓存名：由路由路径转换成只含字母数字和下划线的稳定名称
const toCacheName = (path) => String(path || '').replace(/[^a-zA-Z0-9]/g, '_')

// 正在刷新的标签路径：临时移出缓存名单，让 keep-alive 销毁旧实例
const refreshingPath = ref('')
// 每个标签的视图版本号：自增后改变组件 key，强制重新创建实例
const refreshSeeds = reactive({})

// 计算属性：根据当前打开的标签动态生成缓存列表
const keepAliveIncludes = computed(() => {
  return visitedTabs.value
    // 刷新中的标签暂不参与缓存，保证旧实例被真正销毁
    .filter(tab => tab.path !== refreshingPath.value)
    .map(tab => toCacheName(tab.path))
})

// router-view 的 key：刷新时版本号变化即可重建组件实例
const getViewKey = (path) => `${path}#${refreshSeeds[path] || 0}`

// router-view 插槽给出的是 vnode（不是组件定义），而 keep-alive 是按「组件定义的 name」匹配 include 的，
// 所以缓存名必须写到 vnode.type 上；写到 vnode 本身不会生效，会导致页面完全不被缓存、每次切回都重新加载
const getComponentName = (Component, path) => {
  if (!Component) return null

  const cacheName = toCacheName(path)
  const componentDef = Component.type || Component

  if (componentDef && typeof componentDef === 'object' && componentDef.name !== cacheName) {
    componentDef.name = cacheName
  }

  return Component
}

// 监听语言变化，更新标签标题 - 使用防抖优化性能
let languageChangeTimer = null
watch(() => locale.value, () => {
  // 使用防抖避免频繁更新
  if (languageChangeTimer) clearTimeout(languageChangeTimer)
  languageChangeTimer = setTimeout(() => {
    // 更新所有标签的标题
    visitedTabs.value.forEach((tab, index) => {
      if (tab.titleKey && tab.titleKey.startsWith('route.')) {
        visitedTabs.value[index].title = t(tab.titleKey)
      }
    })
    // 更新页面标题
    const currentRoute = router.currentRoute.value
    if (currentRoute.meta.title) {
      document.title = t(currentRoute.meta.title) + ' - ' + t('common.systemTitle')
    }
  }, 100)
}, { immediate: true })

const currentLanguageLabel = computed(() => {
  const languageMap = {
    'zh-CN': '中文简体',
    'en-US': 'English'
  }
  return languageMap[locale.value] || languageMap[localStorage.getItem('language')] || '中文简体'
})

const languages = computed(() => ({
  'zh-CN': t('login.languages.zh-CN'),
  'en-US': t('login.languages.en-US')
}))

// 兼容字段：部分接口使用 moduleNameCh/moduleNameEN 等不同字段名
const normalizeModuleNames = (m) => {
  const nameCn = m?.moduleNameCn
  const nameEn = m?.moduleNameEn
  return { nameCn, nameEn }
}

// 确保当前模块的中英文名都有值（用于面包屑模块名随语言切换）
const ensureCurrentModuleNames = async () => {
  const moduleId = pmenuStore.currentModuleId
  if (!moduleId) return

  // 如果已经有中英文名，就不重复请求
  // 注意：任一缺失都会导致面包屑无法随语言切换，因此只要缺一个就补齐
  if (pmenuStore.currentModuleNameCn && pmenuStore.currentModuleNameEn) return

  try {
    const res = await post(MODULE_API.GET_MODULES)

    const list = Array.isArray(res?.data) ? res.data : []
    const matched = list.find((x) => String(x?.moduleId) === String(moduleId))
    if (!matched) return

    const { nameCn, nameEn } = normalizeModuleNames(matched)
    const display = locale.value === 'en-US' ? (nameEn || nameCn) : (nameCn || nameEn)

    pmenuStore.setCurrentPMenu(
      String(moduleId),
      display,
      pmenuStore.currentModulePath,
      nameCn,
      nameEn
    )
  } catch (e) {
    reportError(e)

    void e
  }
}

const handleLanguageChange = (lang) => {
  // 如果语言没有变化，不执行切换
  if (locale.value === lang) {
    return
  }

  // 设置新语言
  locale.value = lang
  localStorage.setItem('language', lang)

  // 企业标准：语言切换后整页刷新，确保所有组件/路由/缓存文本完全按新语言重新渲染
  // 注意：不再使用 `?_logout=...`，保持 URL 干净；hash 路由会保留当前页面位置
  setTimeout(() => {
    window.location.reload()
  }, 0)
}

const NOT_FOUND_ROUTE_NAMES = ['NotFound', 'not-found', '404']
const isNotFoundRoute = (matchedRoute) => {
  if (!matchedRoute) return false
  if (matchedRoute.name && NOT_FOUND_ROUTE_NAMES.includes(String(matchedRoute.name))) {
    return true
  }
  return matchedRoute.matched?.some(record => record.path?.includes(':pathMatch')) ?? false
}

// 错误页/特殊页：永远不应出现在标签栏中（即使历史 localStorage 里有也要清理）
const NO_TAG_PATH_SET = new Set(['/403', '/404'])
const FORBIDDEN_SOURCE_PATH_KEY = '__forbidden_source_path__'
const shouldSkipTagForPath = (path) => {
  if (!path) return true
  if (NO_TAG_PATH_SET.has(path)) return true
  try {
    const resolved = router.resolve(path)
    if (!resolved) return true
    if (isNotFoundRoute(resolved)) return true
    return Boolean(resolved.meta?.noTag)
  } catch (e) {
    // resolve 失败时也跳过
    void e
    return true
  }
}

const getForbiddenSourcePath = () => {
  try {
    return sessionStorage.getItem(FORBIDDEN_SOURCE_PATH_KEY) || ''
  } catch (e) {
    void e
    return ''
  }
}

const clearForbiddenSourcePath = () => {
  try {
    sessionStorage.removeItem(FORBIDDEN_SOURCE_PATH_KEY)
  } catch (e) {
    void e
  }
}

const purgeTabByPath = (path) => {
  if (!path) return
  const beforeLen = visitedTabs.value.length
  visitedTabs.value = visitedTabs.value.filter(tab => tab.path !== path)
  if (beforeLen !== visitedTabs.value.length) {
    const tabName = path.replace(/\//g, '-')
    cachedTabs.value = cachedTabs.value.filter(n => n !== tabName)
    // 如果正好清掉的是当前活动标签，避免残留一个无效的 active 值
    if (activeTabName.value === path) {
      activeTabName.value = visitedTabs.value[visitedTabs.value.length - 1]?.path || ''
    }
    saveTabsToStorage(true)
  }
}

// 格式化路径辅助函数
const getFormattedPath = (path) => {
  if (!path) return '';

  // 移除.vue后缀
  let formattedPath = path.endsWith('.vue') ? path.replace('.vue', '') : path;

  // 确保路径以/开头
  if (!formattedPath.startsWith('/')) {
    formattedPath = '/' + formattedPath;
  }

  return formattedPath;
}

// 当前激活的菜单路径
const activeMenu = ref(route.path);

// 检查菜单项是否激活
const isMenuActive = (menuPath) => {
  const formattedMenuPath = getFormattedPath(menuPath);
  return activeMenu.value === formattedMenuPath;
}

// 处理菜单选择
const handleMenuSelect = (index) => {
  activeMenu.value = index;

  // 检查点击的菜单路径是否对应一个标签
  const isPathInTabs = visitedTabs.value.some(tab => tab.path === index);

  if (isPathInTabs) {
    // 如果菜单路径已存在标签，更新活动标签
    activeTabName.value = index;

    // 保存当前活动标签到本地存储
    saveTabsToStorage();
  } else {
    // 如果不存在对应标签，尝试获取路由信息
    const matchedRoute = router.resolve(index);

    // 检查是否是有效路由且没有noTag标记
    if (matchedRoute && matchedRoute.matched && matchedRoute.matched.length > 0) {
      if (isNotFoundRoute(matchedRoute)) {
        return;
      }
      const hasNoTagMark = matchedRoute.meta && matchedRoute.meta.noTag;

      // 如果路由不应该有标签，则不处理
      if (hasNoTagMark) {
        return;
      }

      // 获取路由标题和图标
      const routeTitleKey = matchedRoute.meta?.title || '未命名页面';
      const routeTitle = routeTitleKey.startsWith('route.') ? t(routeTitleKey) : routeTitleKey;
      const routeIcon = matchedRoute.meta?.icon || 'Document';

      // 添加新标签
      visitedTabs.value.push({
        title: routeTitle,
        titleKey: routeTitleKey,
        path: index,
        icon: routeIcon,
        name: index.replace(/\//g, '-')
      });

      // 添加到缓存列表
      const componentName = index.replace(/\//g, '-');
      if (!cachedTabs.value.includes(componentName)) {
        cachedTabs.value.push(componentName);
      }

      // 更新活动标签
      activeTabName.value = index;

      // 保存标签状态
      saveTabsToStorage();
    }
  }
}

// 保存标签到本地存储 - 使用防抖优化性能
let saveTabsTimer = null
let menuExpandTimer = null
let menuClickTimer = null
const saveTabsToStorage = (immediate = false) => {
  if (saveTabsTimer) clearTimeout(saveTabsTimer)
  const persist = () => {
    try {
      const tabsData = {
        visitedTabs: visitedTabs.value,
        activeTabName: activeTabName.value,
        cachedTabs: cachedTabs.value
      }
      localStorage.setItem('tabs-store', JSON.stringify(tabsData))
    } catch {
      // 静默处理错误
    }
  }
  // 关闭/刷新等低频操作立即写入，避免防抖窗口内刷新页面丢失状态
  if (immediate) {
    persist()
  } else {
    saveTabsTimer = setTimeout(persist, 100) // 100ms防抖延迟
  }
}

// 监听路由变化，保持菜单激活状态和标签选中状态同步 - 优化性能
watch(() => route.path, (newPath, oldPath) => {
  // 如果路径没有变化，直接返回
  if (newPath === oldPath) return

  // 始终更新激活的菜单项
  activeMenu.value = newPath

  // 处理特殊路径：模块选择或首页 - 提前返回避免后续计算
  if (newPath === pmenuStore.pmenuIndexPath || newPath === '/' || newPath === '/module-select' || newPath === '/login') {
    return;
  }

  const matchedRoute = router.resolve(newPath)
  if (!matchedRoute || isNotFoundRoute(matchedRoute)) {
    activeTabName.value = ''
    activeMenu.value = ''
    return
  }

  // 错误页/特殊页：不加入标签，并且如果历史遗留在标签里，需要强制移除
  if (matchedRoute.meta?.noTag || NO_TAG_PATH_SET.has(newPath)) {
    if (newPath === '/403') {
      const forbiddenSourcePath = getForbiddenSourcePath()
      if (forbiddenSourcePath && forbiddenSourcePath !== newPath) {
        purgeTabByPath(forbiddenSourcePath)
      }
    }
    purgeTabByPath(newPath)
    // 不新增标签；activeTabName 保持现状（或由其它逻辑设置），避免出现“幽灵标签”
    return
  }

  // 使用防抖优化菜单展开操作
  if (menuExpandTimer) clearTimeout(menuExpandTimer)
  menuExpandTimer = setTimeout(() => {
    openMenuForPath(newPath)
  }, 50) // 50ms防抖延迟

  // 检查新路径是否在现有标签中 - 使用findIndex优化
  const existingTabIndex = visitedTabs.value.findIndex(tab => tab.path === newPath);

  // 如果新路径在标签中，直接更新活动标签
  if (existingTabIndex !== -1) {
    activeTabName.value = newPath;
    return;
  }

  // 如果新路径不在标签中，但是不是由刷新引起的路由变化（oldPath存在），尝试添加新标签
  if (oldPath && oldPath !== '/' && oldPath !== '/login') {
    if (matchedRoute?.name) {
      // 尝试从路由元数据中获取标题和图标
      const routeTitleKey = matchedRoute.meta?.title || '未命名页面'
      const routeTitle = routeTitleKey.startsWith('route.') ? t(routeTitleKey) : routeTitleKey
      const routeIcon = matchedRoute.meta?.icon || 'Document'
      const tabName = newPath.replace(/\//g, '-')

      // 批量更新状态，减少响应式触发次数
      visitedTabs.value.push({
        title: routeTitle,
        titleKey: routeTitleKey,
        path: newPath,
        icon: routeIcon,
        name: tabName
      })

      if (!cachedTabs.value.includes(tabName)) {
        cachedTabs.value.push(tabName)
      }

      activeTabName.value = newPath

      // 保存标签状态
      saveTabsToStorage()
    }
  }
}, { immediate: true });

// 右键菜单相关
const contextMenuRef = ref(null)
const contextMenuVisible = ref(false)
const contextMenuStyle = reactive({
  left: '0px',
  top: '0px'
})
const tagRightClicked = ref(null)
let contextMenuPoint = { x: 0, y: 0 }
let contextMenuListenersBound = false

const closeContextMenu = () => {
  contextMenuVisible.value = false
  if (!contextMenuListenersBound) return
  contextMenuListenersBound = false
  document.removeEventListener('click', closeContextMenu)
  document.removeEventListener('keydown', handleContextMenuKeydown)
  window.removeEventListener('resize', closeContextMenu)
  window.removeEventListener('scroll', closeContextMenu, true)
}

const handleContextMenuKeydown = (e) => {
  if (e.key === 'Escape') closeContextMenu()
}

const bindContextMenuListeners = () => {
  if (contextMenuListenersBound) return
  contextMenuListenersBound = true
  document.addEventListener('click', closeContextMenu)
  document.addEventListener('keydown', handleContextMenuKeydown)
  window.addEventListener('resize', closeContextMenu)
  window.addEventListener('scroll', closeContextMenu, true)
}

const positionContextMenu = () => {
  const menuEl = contextMenuRef.value
  const margin = 8
  const width = menuEl?.offsetWidth || 160
  const height = menuEl?.offsetHeight || 180
  const maxLeft = Math.max(margin, window.innerWidth - width - margin)
  const maxTop = Math.max(margin, window.innerHeight - height - margin)
  contextMenuStyle.left = `${Math.min(Math.max(contextMenuPoint.x, margin), maxLeft)}px`
  contextMenuStyle.top = `${Math.min(Math.max(contextMenuPoint.y, margin), maxTop)}px`
}

watch(() => route.path, () => {
  closeContextMenu()
})

// 获取菜单数据
const fetchMenuData = async () => {
  try {
    // 从pmenuStore获取当前选择的moduleId
    const moduleId = pmenuStore.currentModuleId
    if (!moduleId) {
      router.push('/module-select')
      return
    }
    // 请求菜单数据
    const params = new URLSearchParams()
    params.append('moduleId', moduleId)
    const res = await post(MENU_API.GET_MENU, params, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
    })

    // 处理菜单数据，将其与路由数据对应起来
    menuList.value = processMenuData(res.data || [])
  } catch (error) {
    reportError(error)

    // 静默处理错误
  }
}

// 清理图标名称，确保是有效的Vue组件名称
const cleanIconName = (iconName) => {
  if (!iconName || typeof iconName !== 'string') {
    return 'Document'
  }
  // 移除空格和特殊字符，只保留字母数字和连字符
  const cleaned = iconName.trim().replace(/[^a-zA-Z0-9-]/g, '')
  return cleaned || 'Document'
}

// 处理菜单数据，将API返回的菜单与路由匹配
const processMenuData = (menuData) => {
  // 获取当前路由器中的所有路由
  const routes = router.getRoutes()

  // 处理菜单数据，确保menuIcon属性存在
  return menuData.map(menu => {
    // 尝试查找匹配的路由，优先匹配name
    const matchedRoute = routes.find(route =>
      route.name === menu.menuId ||
      route.path === getFormattedPath(menu.path)
    )

    // 如果找到匹配的路由，使用路由的meta信息补充菜单数据
    if (matchedRoute && matchedRoute.meta) {
      const rawIcon = menu.menuIcon || matchedRoute.meta.icon || 'Document'
      menu.menuIcon = cleanIconName(rawIcon)
      // 可以在这里添加更多路由信息到菜单
    } else {
      // 如果没有匹配的路由，设置默认图标
      const rawIcon = menu.menuIcon || 'Document'
      menu.menuIcon = cleanIconName(rawIcon)
    }

    // 如果有子菜单，递归处理
    if (menu.menuChildList && menu.menuChildList.length > 0) {
      menu.menuChildList = processMenuData(menu.menuChildList)
    }

    return menu
  })
}

// 切换菜单折叠状态
const toggleCollapse = () => {
  isCollapse.value = !isCollapse.value
}

// 个人信息
const goPersonalInfo = async () => {
  const targetPath = '/systembasicmgmt/system-basicdata/personalinfo'
  if (pmenuStore.currentModulePath !== 'systembasicmgmt') {
    try {
      const res = await post(MODULE_API.GET_MODULES)
      const list = Array.isArray(res?.data) ? res.data : []
      const matched = list.find(item => (item.path || '').split('/').filter(Boolean)[0] === 'systembasicmgmt')
      if (matched) {
        const moduleNameCn = matched.moduleNameCn || matched.moduleNameCh || matched.moduleName || ''
        const moduleNameEn = matched.moduleNameEn || matched.moduleName || ''
        const display = locale.value === 'en-US' ? (moduleNameEn || moduleNameCn) : (moduleNameCn || moduleNameEn)
        pmenuStore.setCurrentPMenu(String(matched.moduleId), display, 'systembasicmgmt', moduleNameCn, moduleNameEn)
      }
    } catch (e) {
      void e
    }
    try {
      localStorage.removeItem('tabs-store')
    } catch {
      // localStorage 不可用时忽略
    }
  }
  if (route.path !== targetPath) {
    router.push(targetPath)
  }
}

// 处理菜单点击 - 添加防抖避免快速点击卡顿
const handleMenuClick = (menu) => {
  // 防抖处理，避免快速点击造成卡顿
  if (menuClickTimer) clearTimeout(menuClickTimer)
  menuClickTimer = setTimeout(() => {
    addTab(menu)
  }, 50) // 50ms防抖延迟
}

// 添加标签
const addTab = (menu) => {
  const { menuName, path, menuIcon } = menu

  if (!path) {
    ElMessage.warning('菜单路径未定义')
    return
  }

  const formattedPath = getFormattedPath(path)

  try {
    // 获取匹配的路由
    const matchedRoute = router.resolve(formattedPath)

    // 如果路由不存在，显示警告并返回
    if (!matchedRoute || !matchedRoute.matched || matchedRoute.matched.length === 0) {
      return
    }
    if (isNotFoundRoute(matchedRoute)) {
      return
    }

    // 检查路由是否有noTag标记
    const hasNoTagMark = matchedRoute.meta && matchedRoute.meta.noTag

    // 如果路由有noTag标记，则不添加标签
    if (hasNoTagMark) {
      activeTabName.value = formattedPath
      activeMenu.value = formattedPath
      // 只有当路径与当前路由不同时才进行跳转，避免不必要的刷新
      if (route.path !== formattedPath) {
        router.push(formattedPath)
      }
      return
    }

    // 如果路由有重定向，且重定向到空路径，则不添加标签，也不跳转
    if (matchedRoute.redirectedFrom === '') {
      return
    }

    // 优先使用路由标题，如果没有则使用菜单名称
    const routeTitleKey = matchedRoute.meta?.title || ''
    // 优先使用路由标题，支持国际化
    const routeTitle = routeTitleKey ? (routeTitleKey.startsWith('route.') ? t(routeTitleKey) : routeTitleKey) : menuName
    const rawIcon = matchedRoute.meta?.icon || menuIcon || 'Document'
    const routeIcon = cleanIconName(rawIcon)

    // 检查是否已存在相同路径的标签
    const existingTabIndex = visitedTabs.value.findIndex(tab => tab.path === formattedPath)
    if (existingTabIndex === -1) {
      // 添加新标签
      const newTab = {
        title: routeTitle,
        titleKey: routeTitleKey,
        path: formattedPath,
        icon: routeIcon,
        name: formattedPath.replace(/\//g, '-')
      }

      visitedTabs.value.push(newTab)

      // 添加到缓存列表
      const componentName = formattedPath.replace(/\//g, '-')
      if (!cachedTabs.value.includes(componentName)) {
        cachedTabs.value.push(componentName)
      }
    } else {
      // 如果标签已存在，更新标题（可能是因为语言变化）
      visitedTabs.value[existingTabIndex].title = routeTitle
    }

    // 设置当前活动标签和菜单
    activeTabName.value = formattedPath
    activeMenu.value = formattedPath

    // 批量更新后保存标签状态
    saveTabsToStorage()

    // 只有当路径与当前路由不同时才进行跳转，避免不必要的刷新
    if (route.path !== formattedPath) {
      router.push(formattedPath)
    }
  } catch {
    // 静默处理错误
  }
}

// 处理标签点击 - 优化性能
const handleTabClick = (tab) => {
  const path = tab.props.name;

  // 如果点击的是当前活动标签，直接返回
  if (activeTabName.value === path) {
    return
  }

  activeMenu.value = path;
  activeTabName.value = path;

  // 保存当前活动标签
  saveTabsToStorage()

  // 只有当路径与当前路由不同时才进行跳转，避免不必要的刷新
  if (route.path !== path) {
    router.push(path)
  }
}

// 没有可用标签时回到当前模块首页
const goToModuleHome = () => {
  const pmenuIndexPath = pmenuStore.pmenuIndexPath
  const fallbackPath = pmenuIndexPath !== '/module-select' ? pmenuIndexPath : '/module-select'
  activeTabName.value = fallbackPath
  saveTabsToStorage(true)
  nextTick(() => {
    router.push(fallbackPath)
  })
}

// 移除标签
const removeTab = (targetPath) => {
  const targetIndex = visitedTabs.value.findIndex(tab => tab.path === targetPath)
  if (targetIndex === -1) return
  // 关闭的是当前激活标签时，优先激活相邻标签
  const wasActive = activeTabName.value === targetPath
  const nextTab = visitedTabs.value[targetIndex + 1] || visitedTabs.value[targetIndex - 1]

  visitedTabs.value = visitedTabs.value.filter(tab => tab.path !== targetPath)
  cachedTabs.value = cachedTabs.value.filter(name => name !== targetPath.replace(/\//g, '-'))

  if (!wasActive) {
    saveTabsToStorage(true)
    return
  }
  if (nextTab) {
    activeTabName.value = nextTab.path
    saveTabsToStorage(true)
    router.push(nextTab.path)
  } else {
    goToModuleHome()
  }
}

// 处理右键菜单
const handleContextMenu = (e, tab) => {
  // 阻止默认右键菜单
  e.preventDefault()
  e.stopPropagation()

  contextMenuPoint = { x: e.clientX, y: e.clientY }
  contextMenuStyle.left = `${e.clientX}px`
  contextMenuStyle.top = `${e.clientY}px`
  tagRightClicked.value = tab
  contextMenuVisible.value = true

  bindContextMenuListeners()
  nextTick(positionContextMenu)
}

// 刷新当前标签页：先让 keep-alive 丢弃该页面缓存，再通过 key 变化重建实例
const refreshSelectedTag = async () => {
  const targetPath = tagRightClicked.value?.path
  if (!targetPath) return

  // 刷新非当前标签时先切换过去，保证重建后的实例可见
  if (route.path !== targetPath) {
    await router.push(targetPath).catch(() => {})
  }

  // 暂时移出缓存名单：keep-alive 会卸载旧实例并清掉对应缓存
  refreshingPath.value = targetPath
  refreshSeeds[targetPath] = (refreshSeeds[targetPath] || 0) + 1

  await nextTick()

  // 恢复缓存名单：重新挂载的实例重新进入缓存
  refreshingPath.value = ''
  closeContextMenu()
}

// 关闭当前标签
const closeSelectedTag = () => {
  if (!tagRightClicked.value) return
  const targetPath = tagRightClicked.value.path
  removeTab(targetPath)
  closeContextMenu()
}

// 关闭其他标签
const closeOthersTags = () => {
  if (!tagRightClicked.value) return

  const { path } = tagRightClicked.value

  visitedTabs.value = visitedTabs.value.filter(tab => tab.path === path)
  cachedTabs.value = cachedTabs.value.filter(name => name === path.replace(/\//g, '-'))

  // 跳转到当前选中的标签
  activeTabName.value = path
  saveTabsToStorage(true)
  // 只有当路径与当前路由不同时才进行跳转，避免不必要的刷新
  if (route.path !== path) {
    nextTick(() => {
      router.push(path)
    })
  }
  closeContextMenu()
}

// 关闭所有标签
const closeAllTags = () => {
  visitedTabs.value = []
  cachedTabs.value = []
  goToModuleHome()
  closeContextMenu()
}

// 返回首页
const returnToModuleSelect = () => {
  // 使用nextTick确保DOM更新后再跳转
  nextTick(() => {
    router.push('/module-select')
  })
}

// 从本地存储恢复标签状态
const restoreTabsFromStorage = () => {
  try {
    const tabsData = localStorage.getItem('tabs-store')
    if (tabsData) {
      const parsedData = JSON.parse(tabsData)
      if (parsedData.visitedTabs && Array.isArray(parsedData.visitedTabs)) {
        // 过滤掉错误页/不应出现在标签栏的页面（比如 403/404）
        const rawVisited = parsedData.visitedTabs || []
        const forbiddenSourcePath = getForbiddenSourcePath()
        const filteredVisited = rawVisited.filter(tab => {
          const path = tab?.path
          if (forbiddenSourcePath && path === forbiddenSourcePath) {
            return false
          }
          return !shouldSkipTagForPath(path)
        })

        visitedTabs.value = filteredVisited

        // cachedTabs 以 visitedTabs 为准，避免残留无效缓存项
        const allowedNames = new Set(filteredVisited.map(tab => (tab.path || '').replace(/\//g, '-')))
        cachedTabs.value = (parsedData.cachedTabs || []).filter(name => allowedNames.has(name))

        // activeTabName 如果指向了被过滤的 tab，则回退到最后一个有效 tab
        const restoredActive = parsedData.activeTabName || ''
        activeTabName.value = filteredVisited.some(tab => tab.path === restoredActive)
          ? restoredActive
          : (filteredVisited[filteredVisited.length - 1]?.path || '')

        // 更新标签标题（考虑语言切换的情况）
        visitedTabs.value.forEach((tab, index) => {
          if (tab.titleKey && tab.titleKey.startsWith('route.')) {
            visitedTabs.value[index].title = t(tab.titleKey)
          }
        })

        return true
      }
    }
  } catch {
    // 恢复标签状态失败时静默处理
  }
  return false
}

onBeforeUnmount(() => {
  closeContextMenu()
  if (saveTabsTimer) clearTimeout(saveTabsTimer)
  if (menuExpandTimer) clearTimeout(menuExpandTimer)
  if (menuClickTimer) clearTimeout(menuClickTimer)
  if (languageChangeTimer) clearTimeout(languageChangeTimer)
})

// 在组件挂载后执行
onMounted(async () => {

  // 获取当前路径
  const currentPath = route.path

  // 尝试从本地存储恢复标签状态
  const hasRestoredTabs = restoreTabsFromStorage()

  // 获取菜单数据
  await fetchMenuData()
  // 菜单渲染前先恢复/计算展开项，避免语言切换刷新后菜单收起
  openMenuForPath(activeMenu.value)
  // 启动时补齐当前模块中英文名，避免只存了当前语言导致面包屑不随语言切换
  await ensureCurrentModuleNames()

  // 处理初始路由
  if (currentPath === '/' || currentPath === '/module-select' || currentPath === '/login') {
    // 对于根路径或模块选择页，不进行特殊处理
  } else {
    // 检查当前路径是否在标签中
    const isCurrentPathInTabs = visitedTabs.value.some(tab => tab.path === currentPath)

    // 获取匹配的路由
    const matchedRoute = router.resolve(currentPath)

    if (!matchedRoute || isNotFoundRoute(matchedRoute)) {
      activeTabName.value = ''
      activeMenu.value = ''
      return
    }

    // 检查是否有noTag标记
    const hasNoTagMark = matchedRoute && matchedRoute.meta && matchedRoute.meta.noTag

    // 如果路由有noTag标记，则不添加标签，只设置活动菜单
    if (hasNoTagMark) {
      if (currentPath === '/403') {
        const forbiddenSourcePath = getForbiddenSourcePath()
        if (forbiddenSourcePath && forbiddenSourcePath !== currentPath) {
          purgeTabByPath(forbiddenSourcePath)
        }
        clearForbiddenSourcePath()
      }
      activeTabName.value = currentPath
      activeMenu.value = currentPath
      return
    }

    // 如果已经恢复了标签状态
    if (hasRestoredTabs) {
      // 如果当前路径在已恢复的标签中，设置为活动标签
      if (isCurrentPathInTabs) {
        activeTabName.value = currentPath
        activeMenu.value = currentPath
      } else {
        // 如果当前路径不在恢复的标签中，但有其他标签，保持原有的活动标签
        if (visitedTabs.value.length > 0 && activeTabName.value) {
          // 只有当路径与当前路由不同时才进行跳转，避免不必要的刷新
          if (route.path !== activeTabName.value) {
            router.push(activeTabName.value)
          }
        } else {
          // 如果没有活动标签，添加当前路径为新标签
          if (matchedRoute && matchedRoute.name) {
            const routeTitleKey = matchedRoute.meta?.title || '未命名页面'
            const routeTitle = routeTitleKey.startsWith('route.') ? t(routeTitleKey) : routeTitleKey
            const routeIcon = matchedRoute.meta?.icon || 'Document'

            visitedTabs.value.push({
              title: routeTitle,
              titleKey: routeTitleKey,
              path: currentPath,
              icon: routeIcon,
              name: currentPath.replace(/\//g, '-')
            })

            if (!cachedTabs.value.includes(currentPath.replace(/\//g, '-'))) {
              cachedTabs.value.push(currentPath.replace(/\//g, '-'))
            }

            activeTabName.value = currentPath
            activeMenu.value = currentPath
            saveTabsToStorage()
          }
        }
      }
    } else {
      // 如果没有恢复标签状态（首次访问或存储为空）
      if (!isCurrentPathInTabs) {
        // 添加当前路径到标签
        if (matchedRoute && matchedRoute.name) {
          const routeTitleKey = matchedRoute.meta?.title || '未命名页面'
          const routeTitle = routeTitleKey.startsWith('route.') ? t(routeTitleKey) : routeTitleKey
          const routeIcon = matchedRoute.meta?.icon || 'Document'

          visitedTabs.value.push({
            title: routeTitle,
            titleKey: routeTitleKey,
            path: currentPath,
            icon: routeIcon,
            name: currentPath.replace(/\//g, '-')
          })

          if (!cachedTabs.value.includes(currentPath.replace(/\//g, '-'))) {
            cachedTabs.value.push(currentPath.replace(/\//g, '-'))
          }

          saveTabsToStorage()
        }

        activeTabName.value = currentPath
        activeMenu.value = currentPath
      }
    }
  }

  // 确保在初始化时展开对应的菜单
  nextTick(() => {
    openMenuForPath(activeMenu.value)
  })
})

// 确保打开对应路径的菜单
// 缓存路径格式化结果，避免重复计算
const pathCache = new Map()
const getCachedFormattedPath = (path) => {
  if (!pathCache.has(path)) {
    pathCache.set(path, getFormattedPath(path))
  }
  return pathCache.get(path)
}

const openMenuForPath = (path) => {
  if (!path || !menuList.value.length) return;

  // 使用缓存的路径格式化
  const targetPath = getCachedFormattedPath(path)
  const indexes = []

  // 简化的菜单查找逻辑
  const findMatchingMenu = (items) => {
    for (const item of items) {
      if (item.menuChildList?.length > 0) {
        // 检查子菜单中是否有匹配的路径
        const hasMatch = item.menuChildList.some(child => {
          const childPath = getCachedFormattedPath(child.path)
          return childPath === targetPath || targetPath.startsWith(childPath + '/')
        })

        if (hasMatch) {
          indexes.push(item.path || item.menuId)
          continue
        }

        // 递归检查子菜单
        findMatchingMenu(item.menuChildList)
      }
    }
  }

  // 执行查找
  findMatchingMenu(menuList.value)
  if (!indexes.length) return

  let changed = false
  indexes.forEach(index => {
    if (!openedMenus.value.includes(index)) {
      openedMenus.value.push(index)
      changed = true
    }
    if (menuRef.value) {
      menuRef.value.open(index)
    }
  })
  if (changed) saveOpenedMenus()
}
</script>

<style scoped>
.app-container {
  display: flex;
  min-height: 100vh;
  height: 100vh; /* 固定为视口高度 */
  width: 100%;
  border: none;
  overflow: hidden; /* 避免出现滚动条 */
  box-sizing: border-box; /* 确保内边距包含在总高度内 */
  margin: 0; /* 移除外边距 */
  padding: 0; /* 移除内边距 */
  position: relative; /* 确保正确的定位上下文 */
  z-index: 1; /* 设置基础层级，确保对话框能正确覆盖 */
  background: #fff !important;
}

/* 侧边栏样式 */
.aside-container {
  display: flex;
  flex-direction: column;
  min-height: 100%;
  transition: width 0.3s;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  overflow-x: hidden;
  padding: 6px;
  border: none;
  position: relative;
}

.logo-container {
  position: relative;
  padding: 8px 13px;
  overflow: hidden;
  background-color: #fff;
  height: 35px;
  display: flex;
  align-items: center;
  border-bottom: none;
  margin-top: -3px;
}

.logo-content {
  display: flex;
  align-items: center;
}

.logo-icon {
  width: 30px;
  height: 30px;
  font-size: 30px;
  color: #303133;
  margin-right: 10px;
}

.logo-text {
  font-size: 17px;
  font-weight: bold;
  color: #303133;
  margin: 0;
  margin-top: -2px;
}

.logo-mini {
  width: 30px;
  height: 30px;
  font-size: 30px;
  color: #303133;
}

.el-menu-vertical {
  border-right: none;
  flex: 1;
  overflow-y: auto;
  padding: 5px 0;
}

.el-menu-vertical:deep(.el-menu) {
  background-color: #fff;
  border-right: none;
}

.el-menu-vertical:deep(> .el-menu-item + .el-menu-item),
.el-menu-vertical:deep(> .el-menu-item + .el-sub-menu),
.el-menu-vertical:deep(> .el-sub-menu + .el-menu-item),
.el-menu-vertical:deep(> .el-sub-menu + .el-sub-menu) {
  margin-top: 4px;
}

.el-menu-vertical:deep(.el-menu-item) {
  height: 38px;
  line-height: 38px;
  padding: 0 14px;
  margin: 0;
  border-radius: 6px;
}

.el-menu-vertical:deep(.el-menu-item i) {
  margin-right: 12px;
}

.el-menu-vertical:deep(.el-sub-menu__title) {
  height: 38px;
  line-height: 38px;
  padding: 0 14px;
  margin: 0;
  border-radius: 6px;
  position: relative;
}

/* 调整一级菜单箭头的位置 */
.el-menu-vertical:deep(.el-sub-menu__title .el-sub-menu__icon-arrow) {
  position: absolute;
  right: 12px;
}

/* 一级菜单文字略微右移 */
.el-menu-vertical:deep(.el-menu > .el-menu-item span),
.el-menu-vertical:deep(.el-sub-menu__title span) {
  margin-left: 3px;
}

/* 无子菜单的一级菜单项与一级标题保持同高 */
.el-menu-vertical:deep(.top-level-menu-item) {
  height: 38px;
  line-height: 38px;
}

.el-menu-vertical:deep(.el-menu-item.is-active) {
  background-color: #ecf5ff;
  color: #409eff;
  border-radius: 6px;
}

.el-menu-vertical:deep(.el-menu-item:hover) {
  background-color: #eceef2;
}

.el-menu-vertical:deep(.el-sub-menu__title:hover) {
  background-color: #eceef2;
}

.el-menu-vertical:deep(.el-menu--inline) {
  padding: 0;
  /* 重要: 防止菜单展开时的抖动 */
  overflow: hidden;
}

.el-menu-vertical:deep(.el-menu--inline .el-menu-item) {
  height: 38px;
  line-height: 38px;
  padding-left: 36px !important;
  margin: 4px 0;
  border-radius: 6px;
}

/* 确保二级菜单激活状态样式与一级菜单相同 */
.el-menu-vertical:deep(.el-menu--inline .el-menu-item.is-active) {
  background-color: #ecf5ff;
  color: #409eff;
}

/* 全局激活样式，确保二级菜单也能正确显示激活状态 */
:deep(.el-menu-item.is-active) {
  background-color: #ecf5ff !important;
  color: #409eff !important;
}

/* 自定义滚动条 */
.el-menu-vertical::-webkit-scrollbar {
  width: 6px;
}

.el-menu-vertical::-webkit-scrollbar-thumb {
  background: #e0e0e0;
  border-radius: 3px;
}

.collapse-btn-header {
  position: relative;
  height: 32px;
  width: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #606266;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.3s;
  margin-right: 10px;
}

.collapse-btn-header:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

/* 主容器样式 */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  border-left: none;
  height: 102vh;
  padding-bottom: 0;
  margin: 0;
  background: #fff;
}

.header {
  height: 45px; /* 减小header高度 */
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 15px;
  border-bottom: none;
  flex-shrink: 0; /* 防止header被压缩 */
}

.breadcrumb {
  display: flex;
  align-items: center;
}

.right-menu {
  display: flex;
  align-items: center;
  transform: translateX(10px);
}

.avatar-wrapper {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 20px 4px 10px;
  border-radius: var(--el-border-radius-round);
  transition: background-color var(--el-transition-duration, 0.3s);
}

.avatar-wrapper:hover {
  background-color: var(--el-fill-color-light);
}

.username {
  margin: 0 10px;
  color: #606266;
}

/* 标签页样式 */
.tags-view-container {
  background-color: #fff;
  padding: 3px 15px 3px 15px; /* 减小内边距 */
  box-shadow: none;
  position: relative;
  flex-shrink: 0; /* 防止标签栏被压缩 */
}

.tags-view-container:deep(.el-tabs__header) {
  margin-bottom: 0;
  border-bottom: none;
}

.tags-view-container:deep(.el-tabs__nav) {
  border: none;
}

.tags-view-container:deep(.el-tabs__item) {
  height: 32px;
  line-height: 32px;
  background: #f5f7fa;
  border: none !important;
  color: #606266;
  margin-right: 5px;
  padding: 0 15px;
  border-radius: 3px;
  transition: all 0.3s;
}

.tags-view-container:deep(.el-tabs__item.is-active) {
  background-color: #ecf5ff;
  color: #409eff;
}

.tags-view-container:deep(.el-tabs__item:not(.is-active):hover) {
  background-color: #ebeef5;
}

.tags-view-container:deep(.el-tabs__content) {
  display: none;
}

/* 标签页滚动箭头居中对齐 */
.tags-view-container:deep(.el-tabs__nav-prev),
.tags-view-container:deep(.el-tabs__nav-next) {
  height: 32px !important;
  line-height: 32px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
}

.tags-view-container:deep(.el-tabs__nav-prev .el-icon),
.tags-view-container:deep(.el-tabs__nav-next .el-icon) {
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  font-size: 16px !important;
  color: #409eff !important;
  font-weight: bold !important;
}

.tags-view-container:deep(.el-tabs__nav-prev),
.tags-view-container:deep(.el-tabs__nav-next) {
  background-color: transparent !important;
  border: none !important;
  margin: 0 -5px !important;
  transition: all 0.3s !important;
}

.tags-view-container:deep(.el-tabs__nav-prev:hover),
.tags-view-container:deep(.el-tabs__nav-next:hover) {
  background-color: transparent !important;
}

.tags-view-container:deep(.el-tabs__nav-prev:hover .el-icon),
.tags-view-container:deep(.el-tabs__nav-next:hover .el-icon) {
  color: #337ecc !important;
}

.tab-icon {
  margin-right: 5px;
}

/* 页面切换动画 - 高性能版本 */
.page-slide-enter-active {
  transition: opacity 0.15s ease-out;
  will-change: opacity;
}

.page-slide-leave-active {
  transition: opacity 0.1s ease-in;
  will-change: opacity;
}

.page-slide-enter-from {
  opacity: 0;
}

.page-slide-leave-to {
  opacity: 0;
}

.page-slide-enter-to,
.page-slide-leave-from {
  opacity: 1;
}

/* 为需要平移动画的特殊情况保留 */
.page-slide-with-transform-enter-active,
.page-slide-with-transform-leave-active {
  transition: opacity 0.15s ease, transform 0.15s ease;
  will-change: opacity, transform;
}

.page-slide-with-transform-enter-from {
  opacity: 0;
  transform: translate3d(-10px, 0, 0);
}

.page-slide-with-transform-leave-to {
  opacity: 0;
  transform: translate3d(10px, 0, 0);
}

.page-slide-with-transform-enter-to,
.page-slide-with-transform-leave-from {
  opacity: 1;
  transform: translate3d(0, 0, 0);
}

/* 右键菜单样式 */
.context-menu {
  position: fixed;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
  padding: 5px 0;
  min-width: 150px;
  z-index: 10000; /* 提高z-index值，确保高于所有其他元素 */
  font-size: 14px;
}

.context-menu-item {
  padding: 8px 16px;
  cursor: pointer;
  color: #606266;
  transition: all 0.2s;
  display: flex;
  align-items: center;
}

.context-menu-item:hover {
  background-color: #ecf5ff;
  color: #409eff;
}

.menu-icon {
  margin-right: 8px;
  flex-shrink: 0;
}

/* 标签样式优化 */
.tab-label {
  display: flex;
  align-items: center;
  cursor: pointer;
}

/* 主要内容区域的容器样式 */
.el-main {
  padding: 12px !important; /* 覆盖element-plus默认内边距 */
}

/* 主内容区域 - 性能优化版本 */
.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 12px;
  background-color: #f8f9fc;
  position: relative;
  min-height: 0;
  margin-bottom: 0;
  contain: layout style paint; /* CSS Containment API - 优化渲染性能 */
  transform: translateZ(0); /* 启用硬件加速 */
  will-change: auto; /* 避免不必要的合成层 */
  isolation: isolate; /* 创建新的堆叠上下文，避免干扰对话框 */
}

/* 确保路由视图正确填充 */
.main-content :deep(router-view) {
  display: flex;
  flex-direction: column;
  flex: 1;
  width: 100%;
  height: 100%;
  min-height: 0;
  overflow: auto;
  margin-bottom: 0;
}

/* 确保组件视图正确填充 - 性能优化版本 */
.main-content :deep(.router-view-component) {
  display: flex;
  flex-direction: column;
  flex: 1; /* 关键：占据父容器全部可用空间 */
  width: 100%;
  height: 100%;
  overflow: auto;
  min-height: 0;
  margin-bottom: 0; /* 移除底部间距 */
  padding-bottom: 0; /* 确保没有底部内边距 */
  backface-visibility: hidden; /* 启用硬件加速 */
  transform: translateZ(0); /* 强制GPU加速 */
}

/* 确保表格容器正确填充 */
.main-content :deep(.conventional-table-container) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 确保表格卡片正确填充 */
.main-content :deep(.conventional-card) {
  height: 100%;
  display: flex;
  flex-direction: column;
}

/* 确保卡片内容区域正确填充 */
.main-content :deep(.conventional-card .el-card__body) {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 8px;
  height: 100%;
}

/* 确保表格区域正确填充 */
.main-content :deep(.table-container) {
  flex: 1;
  min-height: 0;
}

/* 防止表格内容溢出 */
.conventional-table :deep(.el-table__body-wrapper) {
  overflow-x: auto;
}

/* 确保菜单图标和文本对齐 */
:deep(.el-menu-item),
:deep(.el-sub-menu__title) {
  display: flex;
  align-items: center;
  padding-left: 16px !important;
}

:deep(.el-menu-item i),
:deep(.el-sub-menu__title i) {
  margin-right: 12px;
}

:deep(.el-menu--inline .el-menu-item) {
  padding-left: 20px !important;
}

/* 为二级菜单添加自定义激活状态样式 */
.custom-active {
  background-color: #ecf5ff !important;
  color: #409eff !important;
}

/* 针对所有菜单项的激活状态样式，提高特异性 */
.el-menu-vertical:deep(.el-menu-item.is-active),
.el-menu-vertical:deep(.el-menu--inline .el-menu-item.is-active) {
  background-color: #ecf5ff !important;
  color: #409eff !important;
  border-radius: 6px;
}

/* 提高选择器特异性，覆盖Element Plus默认样式 */
.el-menu-vertical:deep(.el-menu--inline) .el-menu-item.is-active {
  background-color: #ecf5ff !important;
  color: #409eff !important;
  border-radius: 6px;
}

.home-button {
  margin-right: 15px;
  font-size: 14px;
  display: flex;
  align-items: center;
  color: #606266;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.home-button .icon {
  margin-right: 4px;
}

/* 语言切换下拉菜单样式 */
.language-dropdown {
  margin-right: 15px;
}

.language-selector {
  display: flex;
  align-items: center;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.language-text {
  margin: 0 4px;
  font-size: 14px;
  color: #606266;
}

.language-selector .icon {
  color: #606266;
}

/* 性能优化 - 通用设置 */
* {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app-container,
.main-content,
.router-view-component {
  -webkit-transform: translateZ(0);
  -moz-transform: translateZ(0);
  -ms-transform: translateZ(0);
  -o-transform: translateZ(0);
  transform: translateZ(0);
}

/* 浏览器缩放适配 */
@media (min-resolution: 120dpi) {
  .main-content {
    padding: 10px; /* 在高分辨率下使用统一内边距 */
  }

  .main-content :deep(.router-view-component) {
    max-height: none; /* 移除最大高度限制 */
    margin-bottom: 0; /* 移除底部间距 */
  }

  .el-main {
    padding: 10px !important; /* 高分辨率下减小内边距 */
  }
}

/* 减少动画期间的重绘 */
@media (prefers-reduced-motion: no-preference) {
  .page-slide-enter-active,
  .page-slide-leave-active {
    -webkit-backface-visibility: hidden;
    backface-visibility: hidden;
    -webkit-perspective: 1000px;
    perspective: 1000px;
  }
}

/* Dialog 遮罩层全局覆盖修复 - 提高z-index避免冲突 */
:deep(.el-overlay) {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 2100 !important;
  background-color: rgba(0, 0, 0, 0.5) !important;
}

:deep(.el-dialog) {
  position: fixed !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  z-index: 2101 !important;
  margin: 0 !important;
}

/* 确保对话框在所有设备上都能正确显示 */
:deep(.el-dialog__wrapper) {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 2100 !important;
  overflow: auto !important;
}

/* 修复对话框标题和内容区域的样式 */
:deep(.el-dialog__header) {
  padding: 15px 20px 10px !important;
}

:deep(.el-dialog__body) {
  padding: 10px 20px !important;
  max-height: calc(100vh - 200px) !important;
  overflow-y: auto !important;
}

:deep(.el-dialog__footer) {
  padding: 10px 20px 15px !important;
}

/* 确保对话框在小屏幕上也能正常显示 */
@media (max-width: 768px) {
  :deep(.el-dialog) {
    width: 90% !important;
    max-width: 90% !important;
    margin: 0 !important;
  }

  :deep(.el-dialog__body) {
    max-height: calc(100vh - 150px) !important;
  }
}

/* 防止对话框被其他元素遮挡 */
:deep(.el-overlay-dialog) {
  z-index: 2100 !important;
}

:deep(.el-dialog__wrapper .el-dialog) {
  margin: 0 auto !important;
}

/* 全局强制所有对话框遮罩层覆盖整个页面 */
body > .el-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 2100 !important;
}

body > .el-dialog__wrapper {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  right: 0 !important;
  bottom: 0 !important;
  z-index: 2100 !important;
}

/* 确保直接添加到body的对话框也能正确居中 */
body > .el-dialog__wrapper .el-dialog {
  position: absolute !important;
  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;
  margin: 0 !important;
}

/* 调整折叠状态下弹出菜单的整体样式 */
:deep(.el-menu--collapse .el-menu.el-menu--popup) {
  min-width: 160px !important; /* 缩小宽度 */
  padding: 8px 0 !important; /* 增加上下内边距 */
  border-radius: 12px !important; /* 增加圆角 */
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12) !important; /* 优化阴影 */
  margin-left: 6px !important; /* 与左侧菜单保持间距 */
  border: 1px solid #e4e7ed !important; /* 添加边框 */
}

/* 调整二级菜单项样式 */
:deep(.el-menu--collapse .el-menu.el-menu--popup .el-menu-item) {
  height: 38px !important;
  line-height: 38px !important;
  padding: 0 16px !important; /* 简化内边距 */
  margin: 3px 10px !important; /* 增加上下间距 */
  border-radius: 8px !important; /* 增加圆角 */
  transition: all 0.2s ease;
  font-size: 14px !important; /* 调整字体大小 */
}

/* 调整二级菜单激活状态 */
:deep(.el-menu--collapse .el-menu.el-menu--popup .el-menu-item.is-active) {
  background-color: var(--el-color-primary-light-9) !important;
  color: var(--el-color-primary) !important;
}

/* 调整二级菜单悬停效果 */
:deep(.el-menu--collapse .el-menu.el-menu--popup .el-menu-item:hover) {
  background-color: var(--el-color-primary-light-8) !important;
}

/* 调整二级菜单图标样式 */
:deep(.el-menu--collapse .el-menu.el-menu--popup .el-menu-item .el-icon) {
  margin-right: 8px !important;
  font-size: 14px !important; /* 与字体大小保持一致 */
}

/* 确保一级菜单折叠后的宽度 */
.el-menu-vertical:deep(.el-menu--collapse) {
  width: 64px !important;
}

/* 调整折叠按钮样式 */
.collapse-btn-header {
  transition: all 0.3s;
  margin-right: 12px;
}

/* 确保折叠状态下菜单图标居中 */
.el-menu-vertical:deep(.el-menu--collapse .el-sub-menu > .el-sub-menu__title .el-icon) {
  margin-right: 0 !important;
}

/* 修复折叠状态下弹出菜单位置 */
:deep(.el-menu--popup-container) {
  margin-left: -4px !important;
}

/* 全局弹出菜单样式覆盖 - 最高优先级 */
:deep(.el-menu.el-menu--popup),
:deep(.el-popper[data-popper-placement] .el-menu.el-menu--popup) {
  min-width: 160px !important;
  border-radius: 12px !important;
  padding: 8px 0 !important;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.12) !important;
  border: 1px solid #e4e7ed !important;
  background: #fff !important;
}

:deep(.el-menu.el-menu--popup .el-menu-item),
:deep(.el-popper[data-popper-placement] .el-menu.el-menu--popup .el-menu-item) {
  height: 38px !important;
  line-height: 38px !important;
  padding: 0 16px !important;
  margin: 3px 10px !important;
  border-radius: 8px !important;
  font-size: 14px !important;
  transition: all 0.2s ease !important;
  color: #606266 !important;
}

:deep(.el-menu.el-menu--popup .el-menu-item:hover),
:deep(.el-popper[data-popper-placement] .el-menu.el-menu--popup .el-menu-item:hover) {
  background-color: #eceef2 !important;
  color: #409eff !important;
  transform: translateX(2px) !important;
}

:deep(.el-menu.el-menu--popup .el-menu-item.is-active),
:deep(.el-popper[data-popper-placement] .el-menu.el-menu--popup .el-menu-item.is-active) {
  background-color: #ecf5ff !important;
  color: #409eff !important;
}

:deep(.el-menu.el-menu--popup .el-menu-item .el-icon),
:deep(.el-popper[data-popper-placement] .el-menu.el-menu--popup .el-menu-item .el-icon) {
  margin-right: 8px !important;
  font-size: 14px !important;
}
</style>

<!-- 顶部下拉菜单弹层（挂载到 body，需用 popper-class 限定） -->
<style>
.layout-dropdown-popper.el-popper.el-dropdown__popper {
  
  padding: 4px;
  border: 1px solid #eceef2;
  border-radius: 8px;
  background: #ffffff;
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.12), 0 2px 8px rgba(15, 23, 42, 0.06);
}

.layout-dropdown-popper .el-popper__arrow {
  display: none;
}

.layout-dropdown-popper .el-dropdown-menu {
  padding: 0;
  border: none;
  background: transparent;
}

.layout-dropdown-popper .el-dropdown-menu__item {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 10px;
  margin: 1px 0;
  border-radius: 6px;
  font-size: 13px;
  font-weight: 500;
  line-height: 18px;
  color: #1f2937;
  transition: background-color 0.15s ease;
}

.layout-language-popper .el-dropdown-menu__item {
  padding: 7px 12px;
  font-size: 13.5px;
}

.layout-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):hover,
.layout-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):focus {
  background-color: #f3f4f6;
  color: #1f2937;
}

.layout-dropdown-popper .el-dropdown-menu__item.active {
  color: #1f2937;
  font-weight: 600;
}

.layout-dropdown-popper .el-dropdown-menu__item > .el-icon:last-child {
  margin-left: auto;
}

.layout-dropdown-popper .el-dropdown-menu__item i,
.layout-dropdown-popper .el-dropdown-menu__item svg {
  flex-shrink: 0;
  margin-right: 0;
  color: #4b5563;
  font-size: 14px;
}

.layout-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):hover i,
.layout-dropdown-popper .el-dropdown-menu__item:not(.is-disabled):hover svg {
  color: #1f2937;
}

.layout-dropdown-popper .el-dropdown-menu__item.dropdown-item-divided {
  position: relative;
  margin-top: 11px;
}

.layout-dropdown-popper .el-dropdown-menu__item.dropdown-item-divided::before {
  content: "";
  position: absolute;
  left: 0;
  right: 0;
  top: -6px;
  height: 1px;
  background-color: #e5e7eb;
}
</style>
