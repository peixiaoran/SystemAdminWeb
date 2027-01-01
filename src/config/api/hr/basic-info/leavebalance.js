const base = 'HR/BasicInfo/LeaveBalance'

export const LEAVE_BALANCE_API = {
  template: `${base}/DownloadTemplate`,
  import: `${base}/ImportExcel`,
  export: `${base}/ExportExcel`,
  page: `${base}/GetLeaveBalancePage`,
  employees: `${base}/SearchEmployees`,
  types: `${base}/GetLeaveTypeDrop`,
  insert: `${base}/InsertLeaveBalance`,
  update: `${base}/UpdateLeaveBalances`,
  delete: `${base}/DeleteLeaveBalance`
}
