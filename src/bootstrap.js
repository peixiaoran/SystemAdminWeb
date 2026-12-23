import { createApp } from 'vue'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import zhCn from 'element-plus/dist/locale/zh-cn.mjs'
import en from 'element-plus/dist/locale/en.mjs'
import dayjs from 'dayjs'
import dayjsUpdateLocale from 'dayjs/plugin/updateLocale'
import App from './App.vue'
import router from './router'
import './assets/main.css'
import pinia from './stores'
import i18n from './i18n'
import { updateRouteTitle } from './utils/updateRouteTitle'
import { useUserStore } from './stores/user'
import { ElMessage, reportError } from './utils/message'
import { RequestError } from './utils/request'

// 企业标准化：清理历史遗留的 ?_logout=xxx（仅移除该参数，保留当前路由与 query）
try {
  const url = new URL(window.location.href)
  if (url.searchParams.has('_logout')) {
    url.searchParams.delete('_logout')
    const search = url.searchParams.toString()
    const normalized = `${url.pathname}${search ? `?${search}` : ''}${url.hash || ''}`
    window.history.replaceState(null, '', normalized)
  }
} catch (e) {
  void e
}

// dayjs 内置的 en locale 未设置 weekStart，会导致日期选择器（如周选择）以周日作为一周起点；
// 这里将其覆盖为周一起点，与 zh-cn locale 保持一致
dayjs.extend(dayjsUpdateLocale)
dayjs.updateLocale('en', { weekStart: 1 })

// 获取存储的语言
const language = localStorage.getItem('language') || 'zh-CN'

// 根据语言设置Element Plus的locale
const getElementLocale = (lang) => {
  return lang === 'en-US' ? en : zhCn
}

// 创建应用实例
const app = createApp(App)

// 基础插件注册
app.use(pinia)
app.use(router)
app.use(i18n) // 先注册i18n
app.use(ElementPlus, {
  size: 'default',
  zIndex: 2200,
  locale: getElementLocale(language),
  // 全局配置所有对话框默认添加到 body
  namespace: 'el'
})

app.config.globalProperties.$message = ElMessage

app.config.errorHandler = (error) => {
  reportError(error)
  // eslint-disable-next-line no-console -- 保留程序异常日志
  if (!(error instanceof RequestError)) console.error(error)
}

window.addEventListener('unhandledrejection', (event) => {
  reportError(event.reason)
  if (event.reason instanceof RequestError) event.preventDefault()
})

// 导入所有图标并注册
// 放到最后避免循环依赖问题
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 全局配置 Element Plus 组件默认属性
app.config.globalProperties.$ELEMENT = {
  size: 'default',
  zIndex: 2200,
  dialog: {
    appendToBody: true,
    destroyOnClose: false,
    closeOnClickModal: false,
    lockScroll: true,
    modal: true,
    modalAppendToBody: true
  }
}

// 等待路由就绪后初始化标题
router.isReady().then(async () => {
  // 应用启动探活：同步 Cookie 会话与前端本地态（不在这里强制跳转，交给路由守卫控制）
  try {
    const userStore = useUserStore()
    await userStore.probeSession()
  } catch (e) {
    void e
  }

  // 初始化标题
  updateRouteTitle()

  // 挂载应用
  app.mount('#app')

  // 优化的对话框处理 - 即时处理避免闪烁
  let dialogObserver

  // 创建一个高效且即时的对话框处理函数
  const handleDialogElements = () => {
    const dialogWrappers = document.querySelectorAll('.el-dialog__wrapper')
    const overlays = document.querySelectorAll('.el-overlay')

    dialogWrappers.forEach((wrapper) => {
      if (wrapper.parentNode !== document.body) {
        document.body.appendChild(wrapper)
      }
    })

    overlays.forEach((overlay) => {
      if (overlay.parentNode !== document.body) {
        document.body.appendChild(overlay)
      }
    })
  }

  // 优化的观察器回调 - 立即处理对话框相关元素
  const optimizedObserverCallback = (mutations) => {
    let needsDialogHandling = false

    // 检查变化中是否包含对话框相关元素
    mutations.forEach((mutation) => {
      mutation.addedNodes.forEach((node) => {
        if (node.nodeType === 1) { // Element node
          // 检查是否是对话框相关元素
          if (node.classList?.contains('el-dialog__wrapper') ||
              node.classList?.contains('el-overlay') ||
              node.querySelector?.('.el-dialog__wrapper') ||
              node.querySelector?.('.el-overlay')) {
            needsDialogHandling = true
          }
        }
      })
    })

    // 立即处理对话框相关变化
    if (needsDialogHandling) {
      // 使用双重requestAnimationFrame确保DOM完全更新
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          handleDialogElements()
        })
      })
    }
  }

  // 启用观察器
  dialogObserver = new MutationObserver(optimizedObserverCallback)
  dialogObserver.observe(document.body, {
    childList: true,
    subtree: true // 需要观察子树来捕获对话框元素
  })
})
