import { createRouter, createWebHistory } from 'vue-router'
import Layout from '../views/layout/index.vue'
import i18n from '../i18n'
import { post } from '@/utils/request'
import { useUserStore } from '@/stores/user'
import { getLocationQueryParam } from '@/utils/hashRouteBootstrap'
import { USER_ROUTE_PATH_API } from '@/config/api/modulemenu/menu'

// 获取翻译函数
const { t } = i18n.global

// 路由配置常量
const ROUTE_CONFIG = {
  // 基础路由
  BASE: {
    HOME: '/module-select',
    LOGIN: '/login',
    ERROR_403: '/403',
    ERROR_404: '/404'
  },
  // 路由元信息
  META: {
    TITLE: t('common.systemTitle'),
    AUTH: 'requiresAuth'
  }
}

// 定义基础路由 - 这些路由在登录前就可以访问
const baseRoutes = [
  {
    path: ROUTE_CONFIG.BASE.LOGIN,
    name: 'Login',
    component: () => import('../views/login/index.vue'),
    meta: { title: 'route.login' }
  },
  {
    path: ROUTE_CONFIG.BASE.HOME,
    name: 'ModuleSelect',
    component: () => import('../views/module-select/index.vue'),
    meta: { 
      title: 'route.moduleSelect', 
      [ROUTE_CONFIG.META.AUTH]: true 
    }
  },
  {
    path: '/unlock',
    name: 'Unlock',
    component: () => import('../views/unlock/index.vue'),
    meta: { title: 'route.unlock' }
  },
  // 根路由重定向
  {
    path: '/',
    redirect: ROUTE_CONFIG.BASE.HOME
  },
  // 错误页面路由
  {
    path: ROUTE_CONFIG.BASE.ERROR_403,
    name: 'Forbidden',
    component: () => import('../views/error/403.vue'),
    // 错误页不加入标签（例如请求 403 跳转）
    meta: { title: 'route.forbidden', noTag: true }
  },
  {
    path: ROUTE_CONFIG.BASE.ERROR_404,
    name: 'NotFound',
    component: () => import('../views/error/404.vue'),
    // 错误页不加入标签（例如请求 404/路由未命中跳转）
    meta: { title: 'route.notFound', noTag: true }
  }
]

// 定义模块路由 - 需要登录权限的业务模块路由
const pmenuRoutes = [
  // 系统基础管理模块路由
  {
    path: '/systembasicmgmt',
    component: Layout,
    redirect: '/systembasicmgmt/index',
    children: [
      {
        path: 'index',
        name: 'SystemBasicMgmtIndex',
        component: () => import('../views/systembasicmgmt/index.vue'),
        meta: { 
          title: 'route.systembasicmgmt',
          icon: 'Setting',
          [ROUTE_CONFIG.META.AUTH]: true,
          noTag: true
        }
      },
      // 系统管理子模块 - 使用嵌套结构
      {
        path: 'system-mgmt',
        name: 'System-Mgmt',
        redirect: '/systembasicmgmt/system-mgmt',
        meta: {
          title: 'route.systemMgmt',
          icon: 'Tools',
          [ROUTE_CONFIG.META.AUTH]: true,
          noTag: true
        },
        children: [
          {
            path: 'role',
            name: 'Role',
            component: () => import('../views/systembasicmgmt/system-mgmt/role.vue'),
            meta: { 
              title: 'route.role',
              icon: 'Avatar',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'module',
            name: 'Module',
            component: () => import('../views/systembasicmgmt/system-mgmt/module.vue'),
            meta: { 
              title: 'route.module', 
              icon: 'Menu',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'pmenu',
            name: 'PMenu',
            component: () => import('../views/systembasicmgmt/system-mgmt/pmenu.vue'),
            meta: { 
              title: 'route.pmenu', 
              icon: 'Operation',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'smenu',
            name: 'SMenu',
            component: () => import('../views/systembasicmgmt/system-mgmt/smenu.vue'),
            meta: { 
              title: 'route.smenu', 
              icon: 'Share',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          }
        ]
      },
      // 基础数据管理子模块 - 使用嵌套结构
      {
        path: 'system-basicdata',
        name: 'System-BasicData',
        redirect: '/systembasicmgmt/system-basicdata',
        meta: { 
          title: 'route.systemBasicData',
          icon: 'List',
          [ROUTE_CONFIG.META.AUTH]: true,
          noTag: true
        },
        children: [

          {
            path: 'departmentinfo',
            name: 'DepartmentInfo',
            component: () => import('../views/systembasicmgmt/system-basicdata/departmentinfo.vue'),
            meta: { 
              title: 'route.departmentInfo', 
              icon: 'School',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'departmentlevel',
            name: 'DepartmentLevel',
            component: () => import('../views/systembasicmgmt/system-basicdata/departmentlevel.vue'),
            meta: { 
              title: 'route.departmentLevel', 
              icon: 'CollectionTag',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'positioninfo',
            name: 'PositionInfo',
            component: () => import('../views/systembasicmgmt/system-basicdata/positioninfo.vue'),
            meta: {
              title: 'route.positioninfo',
              icon: 'GoldMedal',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'nationalityinfo',
            name: 'NationalityInfo',
            component: () => import('../views/systembasicmgmt/system-basicdata/nationalityinfo.vue'),
            meta: { 
              title: 'route.nationalityInfo', 
              icon: 'DeleteLocation',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'userlabor',
            name: 'UserLabor',
            component: () => import('../views/systembasicmgmt/system-basicdata/userlabor.vue'),
            meta: { 
              title: 'route.userlabor', 
              icon: 'Postcard',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'userinfo',
            name: 'UserInfo',
            component: () => import('../views/systembasicmgmt/system-basicdata/userinfo.vue'),
            meta: { 
              title: 'route.userinfo', 
              icon: 'UserFilled',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'personalinfo',
            name: 'Personal',
            component: () => import('../views/systembasicmgmt/system-basicdata/personalinfo.vue'),
            meta: { 
              title: 'route.personalinfo', 
              icon: 'User',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          }
        ]
      },
      // 用户配置子模块 - 使用嵌套结构
      {
        path: 'user-settings',
        name: 'User-Settings',
        redirect: '/systembasicmgmt/user-settings',
        meta: { 
          title: 'route.userSettings',
          icon: 'Share',
          [ROUTE_CONFIG.META.AUTH]: true,
          noTag: true
        },
        children: [
          {
            path: 'useragent',
            name: 'UserAgent',
            component: () => import('../views/systembasicmgmt/user-settings/useragent.vue'),
            meta: { 
              title: 'route.useragent', 
              icon: 'Handbag',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'userparttime',
            name: 'UserPartTime',
            component: () => import('../views/systembasicmgmt/user-settings/userparttime.vue'),
            meta: { 
              title: 'route.userparttime', 
              icon: 'ShoppingBag',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            },
          }
        ]
      },
      // 基础数据管理子模块 - 使用嵌套结构
      {
        path: 'system-config',
        name: 'System-Config',
        redirect: '/systembasicmgmt/system-config',
        meta: { 
          title: 'route.systemConfig',
          icon: 'Tools',
          [ROUTE_CONFIG.META.AUTH]: true,
          noTag: true
        },
        children: [
          {
            path: 'dictionaryinfo',
            name: 'DictionaryInfo',
            component: () => import('../views/systembasicmgmt/system-config/dictionaryinfo.vue'),
            meta: { 
              title: 'route.dictionaryinfo', 
              icon: 'Reading',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'currencyinfo',
            name: 'CurrencyInfo',
            component: () => import('../views/systembasicmgmt/system-config/currencyinfo.vue'),
            meta: { 
              title: 'route.currencyinfo', 
              icon: 'Money',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'exchangerate',
            name: 'ExchangeRate',
            component: () => import('../views/systembasicmgmt/system-config/exchangerate.vue'),
            meta: { 
              title: 'route.exchangerate', 
              icon: 'Switch',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'userloginlog',
            name: 'UserLoginLog',
            component: () => import('../views/systembasicmgmt/system-config/userloginlog.vue'),
            meta: {
              title: 'route.userloginlog',
              icon: 'Tickets',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          },
          {
            path: 'emailOutbox',
            name: 'EmailOutbox',
            component: () => import('../views/systembasicmgmt/system-config/emailoutbox.vue'),
            meta: {
              title: 'route.emailOutbox',
              icon: 'Message',
              [ROUTE_CONFIG.META.AUTH]: true,
              noTag: false
            }
          }
        ]
      },
    ]
  },
  {
      path: '/formbusiness',
      component: Layout,
      redirect: '/formbusiness/index',
      children: [
        {
          path: 'index',
          name: 'FormBusiness',
          component: () => import('../views/formbusiness/index.vue'),
          meta: { 
            title: 'route.formbusiness', 
            icon: 'Notebook',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          }
        },
        // 表单基础信息子模块 - 使用嵌套结构
        {
          path: 'form-basicinfo',
          name: 'FormBasicInfo',
          redirect: '/formbusiness/form-basicinfo',
          meta: { 
            title: 'route.formbasicinfo',
            icon: 'Tickets',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'formgroup',
              name: 'FormGroup',
              component: () => import('../views/formbusiness/form-basicinfo/formgroup.vue'),
              meta: { 
                title: 'route.formGroup', 
                icon: 'Collection',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'formtype',
              name: 'FormType',
              component: () => import('../views/formbusiness/form-basicinfo/formtype.vue'),
              meta: { 
                title: 'route.formType', 
                icon: 'Postcard',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'formtypefield',
              name: 'FormTypeField',
              component: () => import('../views/formbusiness/form-basicinfo/formtypefield.vue'),
              meta: { 
                title: 'route.formTypeField', 
                icon: 'Coin',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        },
         // 表单基础信息子模块 - 使用嵌套结构
        {
          path: 'form-operate',
          name: 'FormOperate',
          redirect: '/formbusiness/form-operate',
          meta: { 
            title: 'route.formoperate',
            icon: 'Notebook',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'applyform',
              name: 'ApplyForm',
              component: () => import('../views/formbusiness/form-operate/applyform.vue'),
              meta: { 
                title: 'route.applyform', 
                icon: 'Document',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'formpending',
              name: 'FormPending',
              component: () => import('../views/formbusiness/form-operate/formpending.vue'),
              meta: { 
                title: 'route.formPending',
                icon: 'Check',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'applyhistory',
              name: 'ApplyHistory',
              component: () => import('../views/formbusiness/form-operate/applyhistory.vue'),
              meta: {
                title: 'route.applyHistory',
                icon: 'FolderOpened',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'reviewhistory',
              name: 'ReviewHistory',
              component: () => import('../views/formbusiness/form-operate/reviewhistory.vue'),
              meta: {
                title: 'route.reviewHistory',
                icon: 'FolderOpened',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'voidedform',
              name: 'VoidedForm',
              component: () => import('../views/formbusiness/form-operate/voidedform.vue'),
              meta: {
                title: 'route.voidedForm',
                icon: 'FolderDelete',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        },
        // 表单流程配置子模块 - 使用嵌套结构
        {
          path: 'form-workflow',
          name: 'FormWorkflow',
          redirect: '/formbusiness/form-workflow',
          meta: { 
            title: 'route.formworkflow',
            icon: 'Expand',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'workflowstep',
              name: 'WorkflowStep',
              component: () => import('../views/formbusiness/form-workflow/workflowstep.vue'),
              meta: { 
                title: 'route.workflowstep', 
                icon: 'HelpFilled',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'workflowrule',
              name: 'WorkflowRule',
              component: () => import('../views/formbusiness/form-workflow/workflowrule.vue'),
              meta: { 
                title: 'route.workflowrule', 
                icon: 'Notification',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'workflowrulestep',
              name: 'WorkflowRuleStep',
              component: () => import('../views/formbusiness/form-workflow/workflowrulestep.vue'),
              meta: { 
                title: 'route.workflowrulestep', 
                icon: 'Promotion',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'reviewhandover',
              name: 'ReviewHandover',
              component: () => import('../views/formbusiness/form-workflow/reviewhandover.vue'),
              meta: {
                title: 'route.reviewhandover',
                icon: 'Switch',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        },
        // 综合查询子模块 - 使用嵌套结构
        {
          path: 'compre-query',
          name: 'CompreQuery',
          redirect: '/formbusiness/compre-query',
          meta: {
            title: 'route.comprequery',
            icon: 'Search',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'basicquery',
              name: 'BasicQuery',
              component: () => import('../views/formbusiness/compre-query/basicquery.vue'),
              meta: {
                title: 'route.basicQuery',
                icon: 'FolderRemove',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'reviewrecordquery',
              name: 'ReviewRecordQuery',
              component: () => import('../views/formbusiness/compre-query/reviewrecordquery.vue'),
              meta: {
                title: 'route.reviewRecordQuery',
                icon: 'DocumentChecked',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'attachmentquery',
              name: 'AttachmentQuery',
              component: () => import('../views/formbusiness/compre-query/attachmentquery.vue'),
              meta: {
                title: 'route.attachmentQuery',
                icon: 'Paperclip',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'workflowmonitor',
              name: 'WorkflowMonitor',
              component: () => import('../views/formbusiness/compre-query/workflowmonitor.vue'),
              meta: {
                title: 'route.workflowMonitor',
                icon: 'Monitor',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'statisticsreport',
              name: 'StatisticsReport',
              component: () => import('../views/formbusiness/compre-query/statisticsreport.vue'),
              meta: {
                title: 'route.statisticsReport',
                icon: 'DataAnalysis',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'advancedquery',
              name: 'AdvancedQuery',
              component: () => import('../views/formbusiness/compre-query/advancedquery.vue'),
              meta: {
                title: 'route.advancedQuery',
                icon: 'Operation',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'handoverrecordquery',
              name: 'HandoverRecordQuery',
              component: () => import('../views/formbusiness/compre-query/handoverrecordquery.vue'),
              meta: {
                title: 'route.handoverRecordQuery',
                icon: 'Switch',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        }
      ]
  },
  // tokenBypass: true 表示携带 token 参数时跳过 session 检查，由页面自行用 token 换取身份
  {
    path: '/formbusiness/forms/leaverequest/leaverequest_r',
    name: 'LeaveRequestR',
    component: () => import('../views/formbusiness/forms/leaverequest/leaverequest_r.vue'),
    meta: {
      title: 'route.leaverequest_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立请假单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/leaverequest/leaverequest_v',
    name: 'LeaveRequestV',
    component: () => import('../views/formbusiness/forms/leaverequest/leaverequest_v.vue'),
    meta: {
      title: 'route.leaverequest_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/leavecancell/leavecancell_r',
    name: 'LeaveCancellR',
    component: () => import('../views/formbusiness/forms/leavecancell/leavecancell_r.vue'),
    meta: {
      title: 'route.leavecancell_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立销假单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/leavecancell/leavecancell_v',
    name: 'LeaveCancellV',
    component: () => import('../views/formbusiness/forms/leavecancell/leavecancell_v.vue'),
    meta: {
      title: 'route.leavecancell_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/sealapplication/sealapplication_r',
    name: 'SealApplicationR',
    component: () => import('../views/formbusiness/forms/sealapplication/sealapplication_r.vue'),
    meta: {
      title: 'route.sealapplication_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立用印申请单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/sealapplication/sealapplication_v',
    name: 'SealApplicationV',
    component: () => import('../views/formbusiness/forms/sealapplication/sealapplication_v.vue'),
    meta: {
      title: 'route.sealapplication_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/contractreview/contractreview_r',
    name: 'ContractReviewR',
    component: () => import('../views/formbusiness/forms/contractreview/contractreview_r.vue'),
    meta: { title: 'route.contractreview_r', [ROUTE_CONFIG.META.AUTH]: true, noTag: true, tokenBypass: true }
  },
  {
    path: '/formbusiness/forms/contractreview/contractreview_v',
    name: 'ContractReviewV',
    component: () => import('../views/formbusiness/forms/contractreview/contractreview_v.vue'),
    meta: { title: 'route.contractreview_v', [ROUTE_CONFIG.META.AUTH]: true, noTag: true, tokenBypass: true }
  },
  {
    path: '/formbusiness/forms/documentcirculate/documentcirculate_r',
    name: 'DocumentCirculateR',
    component: () => import('../views/formbusiness/forms/documentcirculate/documentcirculate_r.vue'),
    meta: {
      title: 'route.documentcirculate_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立传签单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/documentcirculate/documentcirculate_v',
    name: 'DocumentCirculateV',
    component: () => import('../views/formbusiness/forms/documentcirculate/documentcirculate_v.vue'),
    meta: {
      title: 'route.documentcirculate_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/overseastripapp/overseastripapp_r',
    name: 'OverseasTripAppR',
    component: () => import('../views/formbusiness/forms/overseastripapp/overseastripapp_r.vue'),
    meta: {
      title: 'route.overseastripapp_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立出差申请单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/overseastripapp/overseastripapp_v',
    name: 'OverseasTripAppV',
    component: () => import('../views/formbusiness/forms/overseastripapp/overseastripapp_v.vue'),
    meta: {
      title: 'route.overseastripapp_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/informationrequest/informationrequest_r',
    name: 'InformationRequestR',
    component: () => import('../views/formbusiness/forms/informationrequest/informationrequest_r.vue'),
    meta: {
      title: 'route.informationrequest_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立资讯需求单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/informationrequest/informationrequest_v',
    name: 'InformationRequestV',
    component: () => import('../views/formbusiness/forms/informationrequest/informationrequest_v.vue'),
    meta: {
      title: 'route.informationrequest_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  {
    path: '/formbusiness/forms/systemaccountrequest/systemaccountrequest_r',
    name: 'SystemAccountRequestR',
    component: () => import('../views/formbusiness/forms/systemaccountrequest/systemaccountrequest_r.vue'),
    meta: {
      title: 'route.systemaccountrequest_r',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立系统账号申请单查看页面（不使用Layout，无标签）
  {
    path: '/formbusiness/forms/systemaccountrequest/systemaccountrequest_v',
    name: 'SystemAccountRequestV',
    component: () => import('../views/formbusiness/forms/systemaccountrequest/systemaccountrequest_v.vue'),
    meta: {
      title: 'route.systemaccountrequest_v',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true,
      tokenBypass: true
    }
  },
  // 独立预测周明细上摆页面（不使用Layout，无标签，全屏展示，供最新版本编辑）
  {
    path: '/custmat/rolling-forecast/foweeklydetailarrange',
    name: 'ForeWeeklyDetailArrange',
    component: () => import('../views/custmat/rolling-forecast/foweeklydetailarrange.vue'),
    meta: {
      title: 'route.custmatForeWeeklyDetailArrange',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true
    }
  },
  // 独立预测周明细查看页面（不使用Layout，无标签，全屏展示，供非最新版本只读查看）
  {
    path: '/custmat/rolling-forecast/foweeklydetailview',
    name: 'ForeWeeklyDetailView',
    component: () => import('../views/custmat/rolling-forecast/foweeklydetailview.vue'),
    meta: {
      title: 'route.custmatForeWeeklyDetailView',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true
    }
  },
  // 独立预测明细-预测周明细查看页面（不使用Layout，无标签，全屏展示，供业务人员查看）
  {
    path: '/custmat/forecast-detail/foweeklydetailview',
    name: 'ForecastDetailFoWeeklyDetailView',
    component: () => import('../views/custmat/forecast-detail/foweeklydetailview.vue'),
    meta: {
      title: 'route.custmatForecastDetailFoWeeklyDetailView',
      [ROUTE_CONFIG.META.AUTH]: true,
      noTag: true
    }
  },
  {
    path: '/hr',
    component: Layout,
    redirect: '/hr/index',
    meta: { [ROUTE_CONFIG.META.AUTH]: true },
    children: [
      {
        path: 'index',
        name: 'HR',
        component: () => import('../views/hr/index.vue'),
        meta: { title: 'route.hr', icon: 'UserFilled', noTag: true }
      },
      {
        path: 'basic-info',
        name: 'HRBasicInfo',
        redirect: '/hr/basic-info/leavebalance',
        meta: { title: 'route.hrBasicInfo', icon: 'Folder', noTag: true },
        children: [
          {
            path: 'leavebalance',
            name: 'LeaveBalance',
            component: () => import('../views/hr/basic-info/leavebalance.vue'),
            meta: { title: 'route.leaveBalance', icon: 'Calendar', noTag: false }
          }
        ]
      },
      {
        path: 'reports',
        name: 'HRReports',
        redirect: '/hr/reports/structure',
        meta: { title: 'route.hrReports', icon: 'DataAnalysis', noTag: true },
        children: [
          {
            path: 'structure',
            name: 'Structure',
            component: () => import('../views/hr/reports/structure.vue'),
            meta: { title: 'route.structure', icon: 'PieChart', noTag: false }
          },
          {
            path: 'leave',
            name: 'Leave',
            component: () => import('../views/hr/reports/leave.vue'),
            meta: { title: 'route.leave', icon: 'Ticket', noTag: false }
          }
        ]
      },
      {
        path: 'form-query',
        name: 'HRFormQuery',
        redirect: '/hr/form-query/leavequery',
        meta: { title: 'route.hrFormQuery', icon: 'Document', noTag: true },
        children: [
          {
            path: 'leavequery',
            name: 'LeaveQuery',
            component: () => import('../views/hr/form-query/leavequery.vue'),
            meta: { title: 'route.leaveQuery', icon: 'Tickets', noTag: false }
          },
          {
            path: 'leavecancelquery',
            name: 'LeaveCancelQuery',
            component: () => import('../views/hr/form-query/leavecancelquery.vue'),
            meta: { title: 'route.leaveCancelQuery', icon: 'DocumentDelete', noTag: false }
          },
          {
            path: 'tripquery',
            name: 'TripQuery',
            component: () => import('../views/hr/form-query/tripquery.vue'),
            meta: { title: 'route.tripQuery', icon: 'Promotion', noTag: false }
          }
        ]
      }
    ]
  },
  {
      path: '/custmat',
      component: Layout,
      redirect: '/custmat/index',
      children: [
        {
          path: 'index',
          name: 'CustMat',
          component: () => import('../views/custmat/index.vue'),
          meta: { 
            title: 'route.custmat', 
            icon: 'Notebook',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          }
        },
        // 生产计划基础信息子模块 - 使用嵌套结构
        {
          path: 'custmat-basicinfo',
          name: 'CustMatBasicInfo',
          redirect: '/custmat/custmat-basicinfo',
          meta: { 
            title: 'route.custmatbasicinfo',
            icon: 'HomeFilled',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'customerinfo',
              name: 'CustomerInfo',
              component: () => import('../views/custmat/custmat-basicinfo/customerinfo.vue'),
              meta: {
                title: 'route.custmatCustomer',
                icon: 'UserFilled',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'companynumber',
              name: 'CompanyNumber',
              component: () => import('../views/custmat/custmat-basicinfo/companynumber.vue'),
              meta: {
                title: 'route.custmatCompanyNumber',
                icon: 'Cpu',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'customernumber',
              name: 'CustomerNumber',
              component: () => import('../views/custmat/custmat-basicinfo/customernumber.vue'),
              meta: {
                title: 'route.custmatCustomerNumber',
                icon: 'Files',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'numbermapping',
              name: 'NumberMapping',
              component: () => import('../views/custmat/custmat-basicinfo/numbermapping.vue'),
              meta: {
                title: 'route.custmatNumberMapping',
                icon: 'Connection',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
          ]
        },
        // 销售管理子模块 - 使用嵌套结构
        {
          path: 'sales-mgmt',
          name: 'CustMatSalesMgmt',
          redirect: '/custmat/sales-mgmt/salesuser',
          meta: {
            title: 'route.custmatsalesmgmt',
            icon: 'List',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'salesuser',
              name: 'SalesUser',
              component: () => import('../views/custmat/sales-mgmt/salesuser.vue'),
              meta: {
                title: 'route.custmatSalesUser',
                icon: 'UserFilled',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'numberassign',
              name: 'NumberAssign',
              component: () => import('../views/custmat/sales-mgmt/numberassign.vue'),
              meta: {
                title: 'route.custmatNumberAssign',
                icon: 'SetUp',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'salesnumber',
              name: 'SalesNumber',
              component: () => import('../views/custmat/sales-mgmt/salesnumber.vue'),
              meta: {
                title: 'route.custmatSalesNumber',
                icon: 'Files',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        },
        // 滚动预测子模块 - 使用嵌套结构
        {
          path: 'rolling-forecast',
          name: 'CustMatRollingForecast',
          redirect: '/custmat/rolling-forecast/forecastversion',
          meta: {
            title: 'route.custmatrollingforecast',
            icon: 'TrendCharts',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'forecastversion',
              name: 'ForecastVersion',
              component: () => import('../views/custmat/rolling-forecast/forecastversion.vue'),
              meta: {
                title: 'route.custmatForecastVersion',
                icon: 'Calendar',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'foweeklydetail',
              name: 'ForeWeeklyDetail',
              component: () => import('../views/custmat/rolling-forecast/foweeklydetail.vue'),
              meta: {
                title: 'route.custmatForeWeeklyDetail',
                icon: 'Reading',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'numbertrend',
              name: 'NumberTrend',
              component: () => import('../views/custmat/rolling-forecast/numbertrend.vue'),
              meta: {
                title: 'route.custmatNumberTrend',
                icon: 'Histogram',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        },
        // 预测明细子模块 - 使用嵌套结构
        {
          path: 'forecast-detail',
          name: 'CustMatForecastDetail',
          redirect: '/custmat/forecast-detail/foweeklydetail',
          meta: {
            title: 'route.custmatforecastdetail',
            icon: 'Checked',
            [ROUTE_CONFIG.META.AUTH]: true,
            noTag: true
          },
          children: [
            {
              path: 'foweeklydetail',
              name: 'ForecastDetailFoWeeklyDetail',
              component: () => import('../views/custmat/forecast-detail/foweeklydetail.vue'),
              meta: {
                title: 'route.custmatForecastDetailFoWeeklyDetail',
                icon: 'Reading',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            },
            {
              path: 'numbertrend',
              name: 'ForecastDetailNumberTrend',
              component: () => import('../views/custmat/forecast-detail/numbertrend.vue'),
              meta: {
                title: 'route.custmatForecastDetailNumberTrend',
                icon: 'Histogram',
                [ROUTE_CONFIG.META.AUTH]: true,
                noTag: false
              }
            }
          ]
        }
      ]
  }
]

// 拆分布局路由（受登录菜单权限控制）与独立页面路由（token 链接页、全屏页，无需菜单权限）
const menuRouteDefinitions = pmenuRoutes.filter(route => route.component === Layout)
const standaloneRoutes = pmenuRoutes.filter(route => route.component !== Layout)

// 通配符路由必须放在静态路由之后
const catchAllRoute = {
  path: '/:pathMatch(.*)*',
  redirect: ROUTE_CONFIG.BASE.ERROR_404
}

// 静态路由：基础路由 + 独立页面路由 + 通配符路由
const constantRoutes = [...baseRoutes, ...standaloneRoutes, catchAllRoute]

const normalizeRoutePath = (path) => {
  if (!path) return ''
  let normalized = String(path).trim()
  if (normalized.endsWith('.vue')) normalized = normalized.slice(0, -4)
  return normalized.replace(/^\/+/, '').replace(/\/+$/, '').toLowerCase()
}

const resolveFullRoutePath = (parentPath, routePath) => {
  if (!routePath) return parentPath || '/'
  if (routePath.startsWith('/')) return routePath
  const base = (parentPath || '').replace(/\/+$/, '')
  return `${base}/${routePath}`
}

const collectMenuRoutePaths = (record, parentPath, target) => {
  const fullPath = resolveFullRoutePath(parentPath, record.path)
  target.add(normalizeRoutePath(fullPath))
  if (Array.isArray(record.children)) {
    record.children.forEach(child => collectMenuRoutePaths(child, fullPath, target))
  }
  return target
}

// 前端声明的全部受控菜单路径（用于区分「无权限 403」与「路由不存在 404」）
const ALL_MENU_ROUTE_PATHS = menuRouteDefinitions.reduce(
  (target, record) => collectMenuRoutePaths(record, '', target),
  new Set()
)

const filterPermittedRoute = (record, parentPath, permittedPaths) => {
  const fullPath = resolveFullRoutePath(parentPath, record.path)
  if (Array.isArray(record.children) && record.children.length > 0) {
    const children = record.children
      .map(child => filterPermittedRoute(child, fullPath, permittedPaths))
      .filter(Boolean)
    if (children.length === 0) return null
    return { ...record, children }
  }
  return permittedPaths.has(normalizeRoutePath(fullPath)) ? { ...record } : null
}

const isMenuRoutePath = (path) => ALL_MENU_ROUTE_PATHS.has(normalizeRoutePath(path))

// 创建路由实例，初始仅挂载静态路由；菜单路由在登录后按当前用户权限动态注册
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: constantRoutes,
  scrollBehavior: () => ({ left: 0, top: 0 })
})

let loadedPermissionKey = ''
let permittedRoutePaths = new Set()
let routePermissionPromise = null
let removeDynamicRouteList = []

const clearDynamicRoutes = () => {
  removeDynamicRouteList.forEach(remove => remove())
  removeDynamicRouteList = []
  permittedRoutePaths = new Set()
  loadedPermissionKey = ''
}

const registerDynamicRoutes = (pathList) => {
  removeDynamicRouteList.forEach(remove => remove())
  removeDynamicRouteList = []
  permittedRoutePaths = new Set(pathList.map(normalizeRoutePath).filter(Boolean))
  menuRouteDefinitions.forEach(record => {
    const permittedRoute = filterPermittedRoute(record, '', permittedRoutePaths)
    if (permittedRoute) {
      removeDynamicRouteList.push(router.addRoute(permittedRoute))
    }
  })
}

// 返回 'ok'（已加载）、'auth'（登录失效）或 'error'（加载失败）
const loadUserRoutePermissions = (userKey) => {
  if (loadedPermissionKey === userKey) return Promise.resolve('ok')
  if (routePermissionPromise) return routePermissionPromise
  routePermissionPromise = (async () => {
    try {
      const res = await post(USER_ROUTE_PATH_API.GET_ROUTE_PATHS, {})
      const pathList = Array.isArray(res?.data) ? res.data : []
      registerDynamicRoutes(pathList)
      loadedPermissionKey = userKey
      return 'ok'
    } catch (error) {
      if (error?.status === 401) {
        clearDynamicRoutes()
        return 'auth'
      }
      return 'error'
    } finally {
      routePermissionPromise = null
    }
  })()
  return routePermissionPromise
}

// 设置路由守卫
router.beforeEach(async (to) => {
  // 设置页面标题
  const translatedTitle = to.meta.title ? t(to.meta.title) : '';
  document.title = translatedTitle ? `${translatedTitle} - ${t('common.systemTitle')}` : t('common.systemTitle');

  const userStore = useUserStore()

  // 登录页：若 Cookie 会话仍有效，自动跳到首页
  if (to.path === ROUTE_CONFIG.BASE.LOGIN) {
    const ok = await userStore.probeSession()
    if (ok) {
      const redirect = typeof to.query.redirect === 'string' ? to.query.redirect : ''
      if (redirect && redirect.startsWith('/')) {
        return { path: redirect }
      }
      return { path: ROUTE_CONFIG.BASE.HOME }
    }
    clearDynamicRoutes()
    return
  }

  // 检查是否需要登录权限
  if (to.meta.requiresAuth) {
    // tokenBypass：路由声明支持 token 免登录访问，由页面自行处理 token 换取身份
    if (
      to.meta.tokenBypass &&
      (to.query.token || to.query.Token || getLocationQueryParam('token', 'Token'))
    ) {
      return
    }
    const ok = await userStore.probeSession()
    if (!ok) {
      clearDynamicRoutes()
      return { path: ROUTE_CONFIG.BASE.LOGIN, query: { redirect: to.fullPath } }
    }
  }

  // 未注册的菜单路由会先被通配符重定向到 404，这里还原用户实际访问的目标
  const unmatchedFrom = to.path === ROUTE_CONFIG.BASE.ERROR_404 && to.redirectedFrom
    ? to.redirectedFrom
    : null
  const originalLocation = unmatchedFrom && isMenuRoutePath(unmatchedFrom.path) ? unmatchedFrom : to

  // 未登录访问受控菜单路径：引导到登录页，登录成功后回跳原地址
  if (!userStore.isLoggedIn) {
    clearDynamicRoutes()
    if (originalLocation !== to) {
      return { path: ROUTE_CONFIG.BASE.LOGIN, query: { redirect: originalLocation.fullPath } }
    }
    return
  }

  // 已登录：按当前用户权限动态注册菜单路由（切换用户时重新加载）
  const userKey = String(userStore.userId || userStore.loginNo || '')
  if (userKey && loadedPermissionKey !== userKey) {
    const permissionState = await loadUserRoutePermissions(userKey)
    if (permissionState === 'ok') {
      // 路由表已更新，按原始目标重新解析本次导航
      return {
        path: originalLocation.path,
        query: originalLocation.query,
        hash: originalLocation.hash,
        replace: true
      }
    }
    if (permissionState === 'auth') {
      return false
    }
    // 权限加载失败时避免用户停留在 404，回到模块选择页（下次导航会重试加载）
    if (isMenuRoutePath(originalLocation.path)) {
      return { path: ROUTE_CONFIG.BASE.HOME }
    }
    return
  }

  // 已登录但没有对应菜单权限：跳转 403（不存在的路径仍走 404）
  if (
    isMenuRoutePath(originalLocation.path) &&
    !permittedRoutePaths.has(normalizeRoutePath(originalLocation.path))
  ) {
    return { path: ROUTE_CONFIG.BASE.ERROR_403, replace: true }
  }
})

// 导出路由配置常量
export { ROUTE_CONFIG, constantRoutes, pmenuRoutes, menuRouteDefinitions, standaloneRoutes }

// 导出路由实例
export default router
