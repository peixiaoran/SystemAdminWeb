/**
 * API配置文件
 * 集中管理API相关配置，区分开发环境和生产环境
 * 使用.env.[mode]文件中的环境变量
 */

export { ENV_MODE, IS_DEV, IS_PROD, BASE_API_URL, API_TIMEOUT, ENABLE_LOGS } from '@/config/api/base'

// 角色实体API
export const GET_ROLE_ENTITY_API = {
    GET_ROLE_ENTITY: 'SystemBasicMgmt/SystemMgmt/RoleInfo/GetRoleEntity'
}

// 角色分页API
export const GET_ROLE_PAGES_API = {
  GET_ROLE_PAGES: 'SystemBasicMgmt/SystemMgmt/RoleInfo/GetRolePage'
}

// 角色新增API
export const INSERT_ROLE_API = {
  INSERT_ROLE: 'SystemBasicMgmt/SystemMgmt/RoleInfo/InsertRole'
}

// 角色删除API
export const DELETE_ROLE_API = {
  DELETE_ROLE: 'SystemBasicMgmt/SystemMgmt/RoleInfo/DeleteRole'
}

// 角色更新API
export const UPDATE_ROLE_API = {
  UPDATE_ROLE: 'SystemBasicMgmt/SystemMgmt/RoleInfo/UpdateRole'
}

// 角色模块菜单权限配置API
export const GET_ROLE_PERMISSION_CONFIG_API = {
  GET_ROLE_PERMISSION_CONFIG: 'SystemBasicMgmt/SystemMgmt/RoleInfo/GetRolePermissionConfig'
}

// 更新角色模块菜单权限配置API
export const UPDATE_ROLE_PERMISSION_CONFIG_API = {
  UPDATE_ROLE_PERMISSION_CONFIG: 'SystemBasicMgmt/SystemMgmt/RoleInfo/UpdateRolePermissionConfig'
}

// 角色表单核查权限配置API
export const GET_ROLE_FORM_VERIFY_CONFIG_API = {
  GET_ROLE_FORM_VERIFY_CONFIG: 'SystemBasicMgmt/SystemMgmt/RoleInfo/GetRoleFormVerifyConfig'
}

// 更新角色表单核查权限配置API
export const UPDATE_ROLE_FORM_VERIFY_CONFIG_API = {
  UPDATE_ROLE_FORM_VERIFY_CONFIG: 'SystemBasicMgmt/SystemMgmt/RoleInfo/UpdateRoleFormVerifyConfig'
}