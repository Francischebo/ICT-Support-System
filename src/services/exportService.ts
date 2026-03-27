/**
 * Export Service for Analytics Data
 *
 * Provides functionality to export analytics data to PDF and Excel formats
 * for reporting and archival purposes.
 */

import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';
import {
  KPIMetrics,
  SLAComplianceByPriority,
  OfficerPerformance,
  CategoryDistribution,
  RiskCategory,
  TrendDataPoint,
} from './analyticsService';
import { Ticket, User } from '@/types';

export interface ChartImages {
  slaCompliance?: string;
  officerPerformance?: string;
  categoryDistribution?: string;
  dailyTrends?: string;
  slaTrends?: string;
}

export interface ExportData {
  kpis: KPIMetrics;
  slaByPriority: SLAComplianceByPriority[];
  officerPerformance: OfficerPerformance[];
  categoryDistribution: CategoryDistribution[];
  riskCategories: RiskCategory[];
  dailyTrends: TrendDataPoint[];
  slaTrends: TrendDataPoint[];
  tickets: Ticket[];
  officers: User[];
  exportDate: string;
  dateRange: string;
  chartImages?: ChartImages;
}

/**
 * Export analytics data to PDF format
 */
export function exportAnalyticsToPDF(data: ExportData): void {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 40;

  const makeSectionHeading = (title: string, y: number) => {
    doc.setFontSize(14);
    doc.setTextColor(33, 37, 41);
    doc.setFont('helvetica', 'bold');
    doc.text(title, margin, y);
    doc.setDrawColor(33, 37, 41);
    doc.setLineWidth(1);
    doc.line(margin, y + 2, pageWidth - margin, y + 2);
  };

  const kpiCards = [
    { title: 'Total Tickets', value: data.kpis.total_tickets.toString(), color: [59, 130, 246] },
    { title: 'SLA Compliance', value: `${data.kpis.sla_compliance_rate}%`, color: [34, 197, 94] },
    { title: 'Avg. Resolution', value: `${data.kpis.avg_resolution_hours || 'N/A'}h`, color: [139, 92, 246] },
    { title: 'Escalation Rate', value: `${data.kpis.escalation_rate}%`, color: [249, 115, 22] },
    { title: 'Resolution Rate', value: `${data.kpis.resolved_tickets + data.kpis.closed_tickets}`, color: [16, 185, 129] },
    { title: 'MTTR', value: `${data.kpis.mtfr_hours || 'N/A'}h`, color: [99, 102, 241] },
  ];

  // Cover page
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageWidth, doc.internal.pageSize.height, 'F');
  doc.setFontSize(28);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('ICT Support System', margin, 80);
  doc.setFontSize(14);
  doc.text('Analytics Report', margin, 105);

  doc.setFontSize(10);
  doc.setTextColor(226, 232, 240);
  doc.setFont('helvetica', 'normal');
  doc.text(`Export Date: ${data.exportDate}`, margin, 130);
  doc.text(`Date Range: ${data.dateRange}`, margin, 145);
  doc.text(`Total Tickets Analyzed: ${data.tickets.length}`, margin, 160);

  let cardY = 190;
  const cardWidth = (pageWidth - margin * 2 - 20) / 3;
  const cardHeight = 70;

  kpiCards.forEach((card, idx) => {
    const col = idx % 3;
    const row = Math.floor(idx / 3);
    const x = margin + col * (cardWidth + 10);
    const y = cardY + row * (cardHeight + 10);
    doc.setFillColor(...(card.color as [number, number, number]));
    doc.roundedRect(x, y, cardWidth, cardHeight, 5, 5, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text(card.title, x + 10, y + 20);
    doc.setFontSize(16);
    doc.text(card.value, x + 10, y + 45);
  });

  let tocY = cardY + 2 * (cardHeight + 10) + 10;
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('Report Contents', margin, tocY);
  tocY += 18;

  const tocItems = [
    { label: 'SLA Compliance by Priority', page: 2 },
    { label: 'Officer Performance Rankings', page: 3 },
    { label: 'Ticket Distribution by Category', page: 4 },
    { label: 'Risk Analysis - High Risk Categories', page: 5 },
    { label: 'Daily Trends', page: 6 },
    { label: 'SLA Trends', page: 7 },
    { label: 'Raw Tickets Data', page: 8 },
  ];

  doc.setFont('helvetica', 'normal');
  tocItems.forEach(item => {
    doc.setTextColor(203, 213, 225);
    doc.textWithLink(`${item.label} ........................................ ${item.page}`, margin, tocY, { pageNumber: item.page });
    tocY += 14;
  });

  // Core section builder
  const buildTableSection = (title: string, headings: string[], body: any[][], pageNum: number, headerColor: [number, number, number]) => {
    doc.addPage();
    makeSectionHeading(title, 40);
    (doc as any).autoTable({
      startY: 60,
      head: [headings],
      body,
      theme: 'grid',
      styles: { fontSize: 8, textColor: 33 },
      headStyles: { fillColor: headerColor, textColor: 255, halign: 'center' },
      alternateRowStyles: { fillColor: [245, 247, 250] },
      margin: { left: margin, right: margin },
    });
  };

  buildTableSection(
    'SLA Compliance by Priority',
    ['Priority', 'Total Tickets', 'Compliant', 'Breached', 'Compliance Rate', 'Target Hours'],
    data.slaByPriority.map(sla => [
      sla.priority.charAt(0).toUpperCase() + sla.priority.slice(1),
      sla.total_tickets,
      sla.compliant_tickets,
      sla.breached_tickets,
      `${sla.compliance_rate.toFixed(1)}%`,
      `${sla.target_hours}h`,
    ]),
    2,
    [46, 204, 113]
  );

  buildTableSection(
    'Officer Performance Rankings',
    ['Rank', 'Officer', 'Assigned', 'Completed', 'Completion %', 'Avg Time (h)', 'SLA %', 'Score'],
    data.officerPerformance.slice(0, 10).map(officer => [
      officer.efficiency_rank,
      officer.name,
      officer.total_assigned,
      officer.completed_tickets,
      `${officer.completion_rate.toFixed(1)}%`,
      officer.avg_resolution_hours?.toFixed(1) || 'N/A',
      `${officer.sla_compliance_rate.toFixed(1)}%`,
      officer.performance_score.toFixed(1),
    ]),
    3,
    [155, 89, 182]
  );

  buildTableSection(
    'Ticket Distribution by Category',
    ['Category', 'Count', 'Percentage'],
    data.categoryDistribution.map(cat => [cat.category, cat.count, `${cat.percentage.toFixed(1)}%`]),
    4,
    [230, 126, 34]
  );

  const riskBody = data.riskCategories
    .filter(c => c.risk_level !== 'NORMAL')
    .map(risk => [
      risk.category,
      risk.ticket_count,
      risk.sla_breach_count,
      `${risk.sla_breach_rate.toFixed(1)}%`,
      risk.risk_level,
      risk.avg_resolution_hours?.toFixed(1) || 'N/A',
    ]);

  if (riskBody.length > 0) {
    buildTableSection(
      'Risk Analysis - High Risk Categories',
      ['Category', 'Total Tickets', 'SLA Breaches', 'Breach Rate', 'Risk Level', 'Avg Resolution (h)'],
      riskBody,
      5,
      [231, 76, 60]
    );
  } else {
    doc.addPage();
    makeSectionHeading('Risk Analysis - High Risk Categories', 40);
    doc.setFontSize(10);
    doc.setTextColor(55, 65, 81);
    doc.text('There are no high risk categories in the selected range.', margin, 70);
  }

  buildTableSection(
    'Daily Trends',
    ['Date', 'Daily Tickets', '7-Day Rolling Average'],
    data.dailyTrends.map(trend => [trend.date, trend.value, trend.rolling_7day_avg ?? 'N/A']),
    6,
    [59, 130, 246]
  );

  buildTableSection(
    'SLA Trends',
    ['Date', 'Compliance Rate (%)'],
    data.slaTrends.map(trend => [trend.date, trend.value]),
    7,
    [16, 185, 129]
  );

  buildTableSection(
    'Raw Tickets Data',
    ['ID', 'Title', 'Status', 'Priority', 'Category', 'Requester', 'Department', 'Assigned To', 'Created At', 'Resolved At', 'SLA Deadline'],
    data.tickets.map(ticket => [
      ticket.id,
      ticket.title,
      ticket.status,
      ticket.priority,
      ticket.category,
      ticket.requester_name,
      ticket.requester_department,
      ticket.assigned_to ? data.officers.find(o => o.id === ticket.assigned_to)?.full_name || 'Unknown' : 'Unassigned',
      ticket.created_at,
      ticket.resolved_at || 'N/A',
      ticket.sla_deadline || 'N/A',
    ]),
    8,
    [100, 116, 139]
  );

  // Chart images (if available) to reinforce visual analytics
  const chartImageEntries = [
    { label: 'SLA Compliance', key: 'slaCompliance' as const },
    { label: 'Officer Performance', key: 'officerPerformance' as const },
    { label: 'Category Distribution', key: 'categoryDistribution' as const },
    { label: 'Daily Trends', key: 'dailyTrends' as const },
    { label: 'SLA Trends', key: 'slaTrends' as const },
  ];

  if (data.chartImages) {
    chartImageEntries.forEach(entry => {
      const img = data.chartImages?.[entry.key];
      if (img) {
        doc.addPage();
        makeSectionHeading(`${entry.label} Chart`, 40);
        
        // Ensure accurate scaling without stretching
        const props = doc.getImageProperties(img);
        const originalRatio = props.width / props.height;
        const maxWidth = pageWidth - margin * 2;
        const availableHeight = doc.internal.pageSize.height - 80;
        
        // Calculate dimensions maintaining aspect ratio
        let finalWidth = maxWidth;
        let finalHeight = finalWidth / originalRatio;
        
        // Scale down further if it exceeds page height
        if (finalHeight > availableHeight) {
          finalHeight = availableHeight;
          finalWidth = finalHeight * originalRatio;
        }
        
        // Center the chart horizontally
        const xOffset = margin + (maxWidth - finalWidth) / 2;
        
        doc.addImage(img, 'PNG', xOffset, 70, finalWidth, finalHeight);
      }
    });
  }

  // Footer
  const pageCount = doc.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(156, 163, 175);
    doc.text(`Generated by ICT Support System Analytics - Page ${i} of ${pageCount}`, margin, doc.internal.pageSize.height - 20);
  }

  const fileName = `analytics-report-${new Date().toISOString().split('T')[0]}.pdf`;
  doc.save(fileName);
}

/**
 * Export analytics data to Excel format
 */
export function exportAnalyticsToExcel(data: ExportData): void {
  const workbook = XLSX.utils.book_new();

  const styleHeaderRow = (sheet: XLSX.WorkSheet) => {
    const range = XLSX.utils.decode_range(sheet['!ref'] ?? 'A1:A1');
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const address = XLSX.utils.encode_cell({ r: range.s.r, c: C });
      const cell = sheet[address];
      if (cell) {
        (cell as any).s = {
          font: { bold: true, color: { rgb: 'FFFFFFFF' } },
          fill: { fgColor: { rgb: 'FF1D4ED8' } },
          alignment: { horizontal: 'center', vertical: 'center' },
          border: {
            top: { style: 'thin', color: { rgb: 'FF1F2937' } },
            bottom: { style: 'thin', color: { rgb: 'FF1F2937' } },
            left: { style: 'thin', color: { rgb: 'FF1F2937' } },
            right: { style: 'thin', color: { rgb: 'FF1F2937' } },
          },
        };
      }
    }
  };

  const applySheetFormat = (sheet: XLSX.WorkSheet, widths: number[]) => {
    sheet['!cols'] = widths.map(w => ({ wch: w }));
    if (sheet['!ref']) {
      sheet['!autofilter'] = { ref: sheet['!ref'] };
    }
    styleHeaderRow(sheet);
  };

  const dashboardData = [
    ['Metric', 'Value', 'Notes'],
    ['Total Tickets', data.kpis.total_tickets, 'Overall ticket volume'],
    ['SLA Compliance Rate', `${data.kpis.sla_compliance_rate}%`, 'Target ≥90%'],
    ['Average Resolution Time', `${data.kpis.avg_resolution_hours ?? 'N/A'}h`, 'Target <8h'],
    ['Escalation Rate', `${data.kpis.escalation_rate}%`, 'Target <5%'],
    ['Mean Time to Response', `${data.kpis.mtfr_hours ?? 'N/A'}h`, 'Target <2h'],
    ['Resolution Rate', `${data.kpis.resolved_tickets + data.kpis.closed_tickets}`, 'Tickets resolved or closed'],
    [],
    ['Quick Navigation', 'Link', ''],
    ['SLA Compliance', '', ''],
    ['Officer Performance', '', ''],
    ['Category Distribution', '', ''],
    ['Daily Trends', '', ''],
    ['SLA Trends', '', ''],
    ['Raw Data', '', ''],
  ];

  const dashboardSheet = XLSX.utils.aoa_to_sheet(dashboardData);
  const hyperlinkEntries = [
    { cell: 'B10', sheetName: 'SLA Compliance' },
    { cell: 'B11', sheetName: 'Officer Performance' },
    { cell: 'B12', sheetName: 'Category Distribution' },
    { cell: 'B13', sheetName: 'Daily Trends' },
    { cell: 'B14', sheetName: 'SLA Trends' },
    { cell: 'B15', sheetName: 'Raw Data' },
  ];

  hyperlinkEntries.forEach(({ cell, sheetName }) => {
    dashboardSheet[cell] = {
      t: 's',
      f: `HYPERLINK("#'${sheetName}'!A1","Open ${sheetName}")`,
    } as any;
  });

  dashboardSheet['!cols'] = [{ wch: 22 }, { wch: 35 }, { wch: 40 }];
  dashboardSheet['!autofilter'] = { ref: 'A1:C7' };
  styleHeaderRow(dashboardSheet);
  XLSX.utils.book_append_sheet(workbook, dashboardSheet, 'Dashboard');

  // KPI Summary Sheet
  const kpiData = [
    ['ICT Support System - Analytics Report'],
    ['Export Date', data.exportDate],
    ['Date Range', data.dateRange],
    ['Total Tickets Analyzed', data.tickets.length],
    [''],
    ['Key Performance Indicators'],
    ['Metric', 'Value', 'Target/Status'],
    ['Total Tickets', data.kpis.total_tickets, 'N/A'],
    ['SLA Compliance Rate', `${data.kpis.sla_compliance_rate}%`, '≥90%'],
    ['Average Resolution Time', `${data.kpis.avg_resolution_hours || 'N/A'}h`, '<8h'],
    ['Escalation Rate', `${data.kpis.escalation_rate}%`, '<5%'],
    ['Resolution Rate', data.kpis.resolved_tickets + data.kpis.closed_tickets, 'N/A'],
    ['Mean Time to Response', `${data.kpis.mtfr_hours || 'N/A'}h`, '<2h'],
  ];

  const kpiSheet = XLSX.utils.aoa_to_sheet(kpiData);
  XLSX.utils.book_append_sheet(workbook, kpiSheet, 'KPI Summary');
  applySheetFormat(kpiSheet, [18, 16, 16]);

  const slaData = [
    ['SLA Compliance by Priority'],
    ['Priority', 'Total Tickets', 'Compliant', 'Breached', 'Compliance Rate', 'Target Hours'],
    ...data.slaByPriority.map(sla => [
      sla.priority.charAt(0).toUpperCase() + sla.priority.slice(1),
      sla.total_tickets,
      sla.compliant_tickets,
      sla.breached_tickets,
      `${sla.compliance_rate.toFixed(1)}%`,
      `${sla.target_hours}h`,
    ]),
  ];

  const slaSheet = XLSX.utils.aoa_to_sheet(slaData);
  XLSX.utils.book_append_sheet(workbook, slaSheet, 'SLA Compliance');
  applySheetFormat(slaSheet, [15, 12, 12, 12, 16, 14]);

  const officerData = [
    ['Officer Performance Rankings'],
    ['Rank', 'Officer', 'Assigned', 'Completed', 'Completion %', 'Avg Time (h)', 'SLA %', 'Score'],
    ...data.officerPerformance.map(officer => [
      officer.efficiency_rank,
      officer.name,
      officer.total_assigned,
      officer.completed_tickets,
      `${officer.completion_rate.toFixed(1)}%`,
      officer.avg_resolution_hours?.toFixed(1) || 'N/A',
      `${officer.sla_compliance_rate.toFixed(1)}%`,
      officer.performance_score.toFixed(1),
    ]),
  ];

  const officerSheet = XLSX.utils.aoa_to_sheet(officerData);
  XLSX.utils.book_append_sheet(workbook, officerSheet, 'Officer Performance');
  applySheetFormat(officerSheet, [8, 18, 10, 10, 14, 14, 12, 10]);

  const categoryData = [
    ['Ticket Distribution by Category'],
    ['Category', 'Count', 'Percentage'],
    ...data.categoryDistribution.map(cat => [cat.category, cat.count, `${cat.percentage.toFixed(1)}%`]),
  ];

  const categorySheet = XLSX.utils.aoa_to_sheet(categoryData);
  XLSX.utils.book_append_sheet(workbook, categorySheet, 'Category Distribution');
  applySheetFormat(categorySheet, [22, 10, 12]);

  const trendsData = [
    ['Daily Ticket Volume Trends (30 Days)'],
    ['Date', 'Daily Tickets', '7-Day Rolling Average'],
    ...data.dailyTrends.map(trend => [trend.date, trend.value, trend.rolling_7day_avg || 'N/A']),
  ];

  const trendsSheet = XLSX.utils.aoa_to_sheet(trendsData);
  XLSX.utils.book_append_sheet(workbook, trendsSheet, 'Daily Trends');
  applySheetFormat(trendsSheet, [18, 14, 14]);

  const slaTrendsData = [
    ['SLA Compliance Trends (30 Days)'],
    ['Date', 'Compliance Rate (%)'],
    ...data.slaTrends.map(trend => [trend.date, trend.value]),
  ];

  const slaTrendsSheet = XLSX.utils.aoa_to_sheet(slaTrendsData);
  XLSX.utils.book_append_sheet(workbook, slaTrendsSheet, 'SLA Trends');
  applySheetFormat(slaTrendsSheet, [18, 18]);

  const ticketsData = [
    ['Raw Tickets Data'],
    ['ID', 'Title', 'Status', 'Priority', 'Category', 'Requester', 'Department', 'Assigned To', 'Created At', 'Resolved At', 'SLA Deadline'],
    ...data.tickets.map(ticket => [
      ticket.id,
      ticket.title,
      ticket.status,
      ticket.priority,
      ticket.category,
      ticket.requester_name,
      ticket.requester_department,
      ticket.assigned_to ? data.officers.find(o => o.id === ticket.assigned_to)?.full_name || 'Unknown' : 'Unassigned',
      ticket.created_at,
      ticket.resolved_at || 'N/A',
      ticket.sla_deadline || 'N/A',
    ]),
  ];

  const ticketsSheet = XLSX.utils.aoa_to_sheet(ticketsData);
  XLSX.utils.book_append_sheet(workbook, ticketsSheet, 'Raw Data');
  applySheetFormat(ticketsSheet, [12, 35, 12, 10, 15, 18, 18, 18, 18, 18, 18]);

  // Chart snapshot sheet (for BI review / manual visuals)
  const chartSheet = XLSX.utils.aoa_to_sheet([
    ['Analytics Charts & Visuals'],
    [''],
    ['Note: Embedded graphical charts and diagrams are available in the PDF Export.'],
    ['Excel currently exports the raw underlying data arrays that power the dashboard.'],
    ['To view exact visual charts, please generate the PDF Export from the dashboard instead.'],
  ]);
  XLSX.utils.book_append_sheet(workbook, chartSheet, 'Visuals Note');
  applySheetFormat(chartSheet, [90]);

  const fileName = `analytics-report-${new Date().toISOString().split('T')[0]}.xlsx`;
  XLSX.writeFile(workbook, fileName);
}

/**
 * Generate comprehensive export data
 */
export function generateExportData(
  kpis: KPIMetrics,
  slaByPriority: SLAComplianceByPriority[],
  officerPerformance: OfficerPerformance[],
  categoryDistribution: CategoryDistribution[],
  riskCategories: RiskCategory[],
  dailyTrends: TrendDataPoint[],
  slaTrends: TrendDataPoint[],
  tickets: Ticket[],
  officers: User[],
  dateRange: string = 'Last 30 days',
  chartImages?: ChartImages
): ExportData {
  return {
    kpis,
    slaByPriority,
    officerPerformance,
    categoryDistribution,
    riskCategories,
    dailyTrends,
    slaTrends,
    tickets,
    officers,
    exportDate: new Date().toLocaleDateString(),
    dateRange,
    chartImages,
  };
}