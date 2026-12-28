# Vue3 后台管理系统

基于 Vue3、Vue Router、Element Plus 和 Axios 构建的现代化后台管理系统。

## 技术栈

- Vue 3.5.47
- Vue Router 5.7.0
- Element Plus 2.14.9
- Axios 1.22.0
- Vite 8.4.2
- Pinia 4.1.0

## 功能特性

- 响应式布局，适配不同屏幕尺寸
- 用户认证与授权
- 动态路由与菜单
- 仪表盘数据可视化
- 表单验证
- RESTful API 集成
- 错误处理与页面

## 项目结构

```
├── public/              # 静态资源
├── src/                 # 源代码
│   ├── assets/          # 资源文件
│   ├── components/      # 公共组件
│   ├── layout/          # 布局组件
│   ├── router/          # 路由配置
│   ├── store/           # Pinia 状态管理
│   ├── utils/           # 工具函数
│   ├── views/           # 页面组件
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── .gitignore           # Git 忽略文件
├── index.html           # HTML 模板
├── package.json         # 项目依赖
├── README.md            # 项目说明
└── vite.config.mjs      # Vite 配置
```

## 快速开始

### 安装依赖

```bash
pnpm install
```

### 开发环境运行

```bash
pnpm dev
```

### 构建生产环境

```bash
pnpm build
```

## 构建输出目录（规范化）

默认构建产物输出到项目根目录下的相对路径 `dist/`。

- **默认值**：`dist`
- **env 覆盖**：通过 `VITE_BUILD_OUT_DIR` 覆盖（建议使用相对路径，便于跨平台/CI）

示例：在 `.env.production` 中配置：

```bash
VITE_BUILD_OUT_DIR=dist-prod
```

## 开发环境 API 配置（端口/路径约定）

项目默认通过 `VITE_API_BASE_URL` 指定后端地址（本项目未配置 Vite dev proxy）。

- **前端 dev**：`http://localhost:3001`
- **后端示例**：`https://localhost:7179`
- **推荐 baseURL**：`https://localhost:7179/api`
- **登录接口最终路径**：`/api/SystemBasicMgmt/SystemAuth/SysUserOperate/UserLogin`

### Cookie 会话探活（可选）

后端若提供“当前用户/会话检查”接口，可配置 `VITE_AUTH_ME_API` 启用探活闭环。

- **VITE_AUTH_ME_API**：必须带前导 `/`，例如：`/SystemBasicMgmt/SystemAuth/SysUserOperate/GetCurrentUser`
- **未配置时**：前端会跳过探活，避免默认 `/me` 导致 404

### 预览生产环境

```bash
pnpm preview
```

## 登录信息

- 用户名: admin
- 密码: 123456

## 浏览器支持

- Chrome
- Firefox
- Safari
- Edge

## 许可协议

本项目自有代码采用 [MIT + No Capture License（MITNC-1.1）](LICENSE)。
这是自定义的源码可见许可证（Source-Available），不是标准 MIT，也不是 OSI 定义的开源许可证。
对非排除方授予使用、修改、分发和商业使用等权利，具体排除条件及义务以 LICENSE 全文为准。

许可标识：`LicenseRef-MITNC-1.1`。

Copyright (c) 2026 Xiaoran

第三方依赖、字体及其他第三方资源遵循各自的许可证，其原有版权声明和许可文件继续保留。
此前已按 MIT 许可发布或授予的副本，不因本次调整被追溯撤销许可。

协议来源：[the-shop/mitnc（v1.1）](https://github.com/the-shop/mitnc/blob/v1.1/LICENSE)。

## Element Plus 开发参考

官方组件入口：[组件总览](https://element-plus.org/zh-CN/component/overview)。按需查阅 [快速开始](https://element-plus.org/zh-CN/guide/quickstart)、[国际化](https://element-plus.org/zh-CN/guide/i18n) 和 [Config Provider](https://element-plus.org/zh-CN/component/config-provider)。

### 项目接入

- 本次核对的已安装版本为 `2.14.10`，`package.json` 声明为 `^2.14.10`；后续使用新属性前核对锁文件、实际版本和官方版本标注。
- Element Plus 在 `src/bootstrap.js` 全量注册并引入样式；当前尺寸为 `default`，初始层级为 `2200`，命名空间为 `el`，组件语言按项目语言选择简体中文或英文。
- 列表优先查看 `src/components/CommonTable.vue`，提示与错误处理沿用 `src/utils/message.js`、`src/utils/request.js`，业务文案沿用 `src/i18n`。

### 常用组件索引

| 场景 | 官方文档 |
| --- | --- |
| 新增、修改弹框 | [Dialog](https://element-plus.org/zh-CN/component/dialog) |
| 表单与校验 | [Form](https://element-plus.org/zh-CN/component/form) |
| 列表与分页 | [Table](https://element-plus.org/zh-CN/component/table)、[Pagination](https://element-plus.org/zh-CN/component/pagination) |
| 选择与日期 | [Select](https://element-plus.org/zh-CN/component/select)、[TreeSelect](https://element-plus.org/zh-CN/component/tree-select)、[DatePicker](https://element-plus.org/zh-CN/component/date-picker) |
| 文件上传 | [Upload](https://element-plus.org/zh-CN/component/upload) |
| 消息与确认 | [Message](https://element-plus.org/zh-CN/component/message)、[MessageBox](https://element-plus.org/zh-CN/component/message-box) |

### Dialog 使用要点

以下属性已对照当前安装包源码核对：

- 使用 `v-model` 控制弹框开关。
- 去掉弹框外的半透明遮罩，设置 `:modal="false"`；`modal` 默认是 `true`。
- 保留模态行为且不显示黑色背景时，保持 `:modal="true"`，通过目标弹框的专属 `modal-class` 设置透明背景；用户新增、编辑弹框使用此方式。
- `:close-on-click-modal="false"` 只控制点击遮罩时是否关闭，不能隐藏遮罩。
- `append-to-body` 控制挂载位置，`lock-scroll` 控制背景滚动，均与遮罩显示分别设置。
- `destroy-on-close` 销毁弹框内容，业务模型和校验状态仍需按业务重置。
- 局部需求优先修改目标组件属性，避免全局隐藏 `.el-overlay` 影响其他弹框。

### 开发约定

先查看现有封装，再查官方组件 API、事件和插槽；不要仅凭自定义 `$ELEMENT` 对象就假定所有组件会自动读取配置。表单保持提交校验及防重复提交，选择器和日期值需与接口类型一致。本节是项目接入说明和文档索引，不是官网全文副本；官网正文此次因网络访问审批超时未能读取，具体 API 以后续官方文档及实际安装版本为准。
