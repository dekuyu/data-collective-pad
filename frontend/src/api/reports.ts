import type { DownloadExcelOptions } from '@/utils/downloadExcel'

export function downloadInspectionReport(
  deviceId: number,
  yearMonth: string
): DownloadExcelOptions {
  return {
    url: '/api/v1/reports/inspection.xlsx',
    params: { deviceId, year_month: yearMonth },
    filename: `点检报表_${deviceId}_${yearMonth}.xlsx`
  }
}
