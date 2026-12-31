// 综合统计报表接口

export { ENV_MODE, IS_DEV, IS_PROD, BASE_API_URL, API_TIMEOUT, ENABLE_LOGS } from '@/config/api/base'

export const GET_FORMGROUP_DROPDOWN_API = 'FormBusiness/CompreQuery/StatisticsReport/GetFormGroupDrop'

export const GET_FORMTYPE_DROPDOWN_API = 'FormBusiness/CompreQuery/StatisticsReport/GetFormTypeDrop'

export const GET_STATISTICS_REPORT_API = 'FormBusiness/CompreQuery/StatisticsReport/GetStatisticsReport'

export const EXPORT_STATISTICS_REPORT_EXCEL_API = 'FormBusiness/CompreQuery/StatisticsReport/ExportStatisticsReportExcel'
