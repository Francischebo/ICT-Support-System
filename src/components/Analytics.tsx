import React, { useMemo, useState } from 'react';
import { Ticket, User } from '@/types';
import {
  TrendingUp,
  TrendingDown,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  BarChart3,
  AlertCircle,
  Activity,
  Target,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  ComposedChart,
} from 'recharts';
import {
  calculateAllKPIs,
  calculateSLAComplianceByPriority,
  calculateOfficerPerformance,
  calculateCategoryDistribution,
  calculateDailyTrends,
  calculateSLATrend,
  identifyRiskCategories,
  calculateHistoricalComparison,
  generateComparisonPeriods,
  calculateDepartmentComparison,
  type KPIMetrics,
  type SLAComplianceByPriority,
  type OfficerPerformance,
  type HistoricalComparison,
  type DepartmentComparison,
} from '@/services/analyticsService';
import html2canvas from 'html2canvas';
import { validateTicketArray, performComprehensiveValidation } from '@/lib/validation';
import { exportAnalyticsToPDF, exportAnalyticsToExcel, generateExportData } from '@/services/exportService';

interface AnalyticsProps {
  tickets: Ticket[];
  officers: User[];
}

const Analytics: React.FC<AnalyticsProps> = ({ tickets, officers }) => {
  // ===========================================================================
  // VALIDATION & SAFETY
  // ===========================================================================

  // Comprehensive data validation
  const validationResult = useMemo(() => {
    return performComprehensiveValidation(tickets, 'admin');
  }, [tickets]);

  const validTickets = useMemo(() => {
    return validateTicketArray(validationResult.validTickets);
  }, [validationResult.validTickets]);

  // Log data quality issues but continue with valid data
  React.useEffect(() => {
    if (validationResult.errors.length > 0) {
      console.warn('Analytics Data Validation Issues:', validationResult);
    }
  }, [validationResult]);

  // ===========================================================================
  // CORE KPI CALCULATIONS (Database-Derived)
  // ===========================================================================

  const kpis: KPIMetrics = useMemo(() => {
    return calculateAllKPIs(validTickets);
  }, [validTickets]);

  const slaByPriority: SLAComplianceByPriority[] = useMemo(() => {
    return calculateSLAComplianceByPriority(validTickets);
  }, [validTickets]);

  const officerPerformance: OfficerPerformance[] = useMemo(() => {
    return calculateOfficerPerformance(validTickets, officers);
  }, [validTickets, officers]);

  const categoryDistribution = useMemo(() => {
    return calculateCategoryDistribution(validTickets);
  }, [validTickets]);

  const dailyTrends = useMemo(() => {
    return calculateDailyTrends(validTickets, 30);
  }, [validTickets]);

  const slaTrends = useMemo(() => {
    return calculateSLATrend(validTickets, 30);
  }, [validTickets]);

  const riskCategories = useMemo(() => {
    return identifyRiskCategories(validTickets);
  }, [validTickets]);

  // ===========================================================================
  // NEW FEATURES: HISTORICAL COMPARISON & DEPARTMENT ANALYTICS
  // ===========================================================================

  const [selectedComparisonPeriod, setSelectedComparisonPeriod] = useState<string>('month');
  const [showHistoricalComparison, setShowHistoricalComparison] = useState(false);
  const [showDepartmentAnalytics, setShowDepartmentAnalytics] = useState(false);

  const comparisonPeriods = useMemo(() => generateComparisonPeriods(), []);

  const historicalComparison = useMemo(() => {
    if (!showHistoricalComparison) return null;
    const period = comparisonPeriods.find(p => p.label.toLowerCase().replace('-', '') === selectedComparisonPeriod);
    if (!period) return null;
    return calculateHistoricalComparison(
      validTickets,
      period.period1Start,
      period.period1End,
      period.period2Start,
      period.period2End,
      period.period1Label,
      period.period2Label
    );
  }, [validTickets, selectedComparisonPeriod, showHistoricalComparison, comparisonPeriods]);

  const departmentComparison = useMemo(() => {
    if (!showDepartmentAnalytics) return null;
    return calculateDepartmentComparison(validTickets, 30);
  }, [validTickets, showDepartmentAnalytics]);

  // Chart section references for voucher capture
  const slaChartRef = React.useRef<HTMLDivElement>(null);
  const officerChartRef = React.useRef<HTMLDivElement>(null);
  const categoryChartRef = React.useRef<HTMLDivElement>(null);
  const dailyTrendsChartRef = React.useRef<HTMLDivElement>(null);
  const slaTrendsChartRef = React.useRef<HTMLDivElement>(null);

  const copyComputedStyles = (source: HTMLElement, target: HTMLElement) => {
    const computed = window.getComputedStyle(source);
    for (let i = 0; i < computed.length; i += 1) {
      const property = computed[i];
      const value = computed.getPropertyValue(property);
      const priority = computed.getPropertyPriority(property);
      target.style.setProperty(property, value, priority);
    }
  };

  const removeUnsupportedColorRules = (doc: Document) => {
    Array.from(doc.styleSheets).forEach((sheet) => {
      let rules;
      try {
        rules = sheet.cssRules;
      } catch {
        return;
      }
      if (!rules) return;
      for (let i = rules.length - 1; i >= 0; i -= 1) {
        const rule = rules[i];
        const cssText = (rule as CSSStyleRule).style?.cssText || rule.cssText || '';
        if (/oklch\(/i.test(cssText) || /oklab\(/i.test(cssText)) {
          sheet.deleteRule(i);
        }
      }
    });
  };

  const captureChart = async (ref: React.RefObject<HTMLDivElement>) => {
    if (!ref.current) return undefined;

    const containerId = `html2canvas-snapshot-${Math.random().toString(36).slice(2)}`;
    ref.current.setAttribute('data-html2canvas-export-root', containerId);

    const canvas = await html2canvas(ref.current, {
      backgroundColor: '#ffffff',
      scale: 2,
      useCORS: true,
      onclone: (clonedDocument) => {
        const cloneRoot = clonedDocument.querySelector(`[data-html2canvas-export-root="${containerId}"]`) as HTMLElement | null;
        if (cloneRoot) {
          copyComputedStyles(ref.current!, cloneRoot);

          const sourceChildren = ref.current!.querySelectorAll<HTMLElement>('*');
          const cloneChildren = cloneRoot.querySelectorAll<HTMLElement>('*');
          sourceChildren.forEach((sourceElement, index) => {
            const targetElement = cloneChildren[index];
            if (targetElement) {
              copyComputedStyles(sourceElement, targetElement);
            }
          });
        }

        removeUnsupportedColorRules(clonedDocument);
      },
    });

    ref.current.removeAttribute('data-html2canvas-export-root');
    return canvas.toDataURL('image/png');
  };

  const captureChartImages = async () => {
    return {
      slaCompliance: await captureChart(slaChartRef),
      officerPerformance: await captureChart(officerChartRef),
      categoryDistribution: await captureChart(categoryChartRef),
      dailyTrends: await captureChart(dailyTrendsChartRef),
      slaTrends: await captureChart(slaTrendsChartRef),
    };
  };

  const handleExportPDF = async () => {
    const chartImages = await captureChartImages();
    const exportData = generateExportData(
      kpis,
      slaByPriority,
      officerPerformance,
      categoryDistribution,
      riskCategories,
      dailyTrends,
      slaTrends,
      validTickets,
      officers,
      'Last 30 days',
      chartImages
    );
    exportAnalyticsToPDF(exportData);
  };

  const handleExportExcel = async () => {
    const chartImages = await captureChartImages();
    const exportData = generateExportData(
      kpis,
      slaByPriority,
      officerPerformance,
      categoryDistribution,
      riskCategories,
      dailyTrends,
      slaTrends,
      validTickets,
      officers,
      'Last 30 days',
      chartImages
    );

    exportAnalyticsToExcel(exportData);
  };

  // Tickets by priority (for visual distribution)
  const priorityStats = useMemo(() => [
    { priority: 'Critical', count: validTickets.filter((t) => t.priority === 'critical').length, color: '#EF4444' },
    { priority: 'High', count: validTickets.filter((t) => t.priority === 'high').length, color: '#F97316' },
    { priority: 'Medium', count: validTickets.filter((t) => t.priority === 'medium').length, color: '#3B82F6' },
    { priority: 'Low', count: validTickets.filter((t) => t.priority === 'low').length, color: '#6B7280' },
  ], [validTickets]);

  // KPI stat cards (all database-derived)
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredPriority, setHoveredPriority] = useState<string | null>(null);

  const statCards = useMemo(() => [
    {
      label: 'Total Tickets',
      value: kpis.total_tickets,
      detail: `${kpis.open_tickets} open`,
      icon: BarChart3,
      color: 'bg-blue-500',
    },
    {
      label: 'SLA Compliance',
      value: `${kpis.sla_compliance_rate}%`,
      detail: `${kpis.sla_breach_rate}% breach rate`,
      icon: Target,
      color: kpis.sla_compliance_rate >= 90 ? 'bg-green-500' : kpis.sla_compliance_rate >= 80 ? 'bg-yellow-500' : 'bg-red-500',
    },
    {
      label: 'Avg. Resolution Time',
      value: `${kpis.avg_resolution_hours ?? 'N/A'}h`,
      detail: `Median: ${kpis.median_resolution_hours ?? 'N/A'}h`,
      icon: Clock,
      color: 'bg-purple-500',
    },
    {
      label: 'Escalation Rate',
      value: `${kpis.escalation_rate}%`,
      detail: `${kpis.escalated_tickets} escalated`,
      icon: AlertTriangle,
      color: 'bg-orange-500',
    },
    {
      label: 'Resolution Rate',
      value: `${kpis.resolved_tickets + kpis.closed_tickets}`,
      detail: `${((kpis.resolved_tickets + kpis.closed_tickets) / (kpis.total_tickets || 1)) * 100 | 0}% of total`,
      icon: CheckCircle,
      color: 'bg-green-500',
    },
    {
      label: 'Mean Time to Response',
      value: `${kpis.mtfr_hours ?? 'N/A'}h`,
      detail: 'First response time',
      icon: Activity,
      color: 'bg-indigo-500',
    },
  ], [kpis]);

  // SLA by Priority data for interactive chart
  const slaChartData = useMemo(() => 
    slaByPriority.map(sla => ({
      name: sla.priority.charAt(0).toUpperCase() + sla.priority.slice(1),
      compliance: sla.compliance_rate,
      breached: 100 - sla.compliance_rate,
      total: sla.total_tickets,
      compliant: sla.compliant_tickets,
    })),
    [slaByPriority]
  );

  // Category chart data
  const categoryChartData = useMemo(() =>
    categoryDistribution.map(cat => ({
      name: cat.category,
      value: cat.count,
      percentage: cat.percentage,
    })),
    [categoryDistribution]
  );

  // Priority chart data with colors
  const priorityChartData = useMemo(() => ({
    data: priorityStats.filter(p => p.count > 0).map(p => ({
      name: p.priority,
      value: p.count,
      color: p.color,
    })),
    colors: ['#EF4444', '#F97316', '#3B82F6', '#6B7280'],
  }), [priorityStats]);


  return (
    <div className="space-y-6">
      {/* Header with Data Quality Badge */}
      <div>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Analytics Dashboard</h1>
            <p className="text-gray-500 mt-1">Enterprise-grade system analytics and performance metrics</p>
          </div>
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
            {/* Export Buttons */}
            <div className="flex gap-2 w-full">
              <button
                onClick={handleExportPDF}
                className="flex-1 justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export PDF
              </button>
              <button
                onClick={handleExportExcel}
                className="flex-1 justify-center inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
              >
                <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                Export Excel
              </button>
            </div>
            {validationResult.invalidCount > 0 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-yellow-600" />
                <span className="text-xs text-yellow-700">
                  {validationResult.invalidCount} invalid records excluded from analytics
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* KPI Summary Cards (All Database-Derived) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div
              key={stat.label}
              className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between mb-4">
                <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
              </div>
              <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500 mt-1">{stat.label}</p>
              <p className="text-xs text-gray-400 mt-2">{stat.detail}</p>
            </div>
          );
        })}
      </div>

      {/* SLA Compliance by Priority - Interactive Chart */}
      <div ref={slaChartRef} className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">SLA Compliance by Priority</h3>
        {slaChartData.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <ComposedChart
              data={slaChartData}
              margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="name"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fill: '#6b7280', fontSize: 12 }}
              />
              <YAxis
                label={{ value: 'Compliance Rate (%)', angle: -90, position: 'insideLeft' }}
                domain={[0, 100]}
                tick={{ fill: '#6b7280' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                }}
                formatter={(value: any) => `${value.toFixed(1)}%`}
                labelFormatter={(label) => `Priority: ${label}`}
                cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
              />
              <Bar
                dataKey="compliance"
                fill="#22c55e"
                name="Compliant"
                radius={[8, 8, 0, 0]}
                onMouseEnter={(data) => setHoveredPriority(data.name)}
                onMouseLeave={() => setHoveredPriority(null)}
              />
              <Bar
                dataKey="breached"
                fill="#ef4444"
                name="Breached"
                radius={[8, 8, 0, 0]}
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-sm">No SLA data available</p>
        )}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {slaByPriority.map((sla) => (
            <div
              key={sla.priority}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
              onMouseEnter={() => setHoveredPriority(sla.priority)}
              onMouseLeave={() => setHoveredPriority(null)}
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-medium text-gray-900 capitalize">{sla.priority}</p>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                  sla.compliance_rate >= 90 ? 'bg-green-100 text-green-700' :
                  sla.compliance_rate >= 80 ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {sla.compliance_rate.toFixed(1)}%
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-2">Target: {sla.target_hours}h</p>
              <p className="text-xs text-gray-600">
                {sla.compliant_tickets}/{sla.total_tickets} compliant
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Category Distribution - Interactive Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribution by Category</h3>
          {categoryChartData.length > 0 ? (
            <div ref={categoryChartRef}>
              <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={categoryChartData}
                margin={{ top: 20, right: 30, left: 0, bottom: 60 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                <XAxis
                  dataKey="name"
                  angle={-45}
                  textAnchor="end"
                  height={80}
                  tick={{ fill: '#6b7280', fontSize: 12 }}
                />
                <YAxis
                  label={{ value: 'Number of Tickets', angle: -90, position: 'insideLeft' }}
                  tick={{ fill: '#6b7280' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                  }}
                  formatter={(value: any, name: any) => {
                    if (name === 'value') return [`${value} tickets`, 'Count'];
                    return [value, name];
                  }}
                  cursor={{ fill: 'rgba(59, 130, 246, 0.1)' }}
                />
                <Bar
                  dataKey="value"
                  fill="#3b82f6"
                  name="Tickets"
                  radius={[8, 8, 0, 0]}
                  onMouseEnter={(data) => setHoveredCategory(data.name)}
                  onMouseLeave={() => setHoveredCategory(null)}
                />
              </BarChart>
            </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No category data available</p>
          )}
        </div>

        {/* Priority Distribution - Interactive Pie Chart */}
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribution by Priority</h3>
          {priorityChartData.data.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={priorityChartData.data}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={2}
                  dataKey="value"
                  label={({ name, value }) => `${name}: ${value}`}
                  onMouseEnter={(data) => setHoveredPriority(data.name)}
                  onMouseLeave={() => setHoveredPriority(null)}
                >
                  {priorityChartData.data.map((entry: any, index: number) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={entry.color}
                      opacity={hoveredPriority === null || hoveredPriority === entry.name ? 1 : 0.5}
                      style={{ transition: 'opacity 0.2s' }}
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '0.5rem',
                    padding: '0.75rem',
                  }}
                  formatter={(value: any) => `${value} tickets`}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <p className="text-gray-500 text-sm">No priority data available</p>
          )}
          <div className="flex flex-wrap justify-center gap-4 mt-6">
            {priorityStats.filter(s => s.count > 0).map((stat) => (
              <div
                key={stat.priority}
                className="flex items-center gap-2 cursor-pointer hover:opacity-75 transition-opacity"
                onMouseEnter={() => setHoveredPriority(stat.priority)}
                onMouseLeave={() => setHoveredPriority(null)}
              >
                <div
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: stat.color }}
                />
                <span className="text-sm text-gray-600">{stat.priority}</span>
                <span className="text-sm font-medium text-gray-900">({stat.count})</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Daily Trend Chart - Interactive Area Chart */}
      <div ref={dailyTrendsChartRef} className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Daily Ticket Volume (30 Days)</h3>
        {dailyTrends.length > 0 ? (
          <ResponsiveContainer width="100%" height={350}>
            <AreaChart
              data={dailyTrends}
              margin={{ top: 10, right: 30, left: 0, bottom: 50 }}
            >
              <defs>
                <linearGradient id="colorTickets" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22c55e" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorAvg" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis
                dataKey="date"
                angle={-45}
                textAnchor="end"
                height={80}
                tick={{ fill: '#6b7280', fontSize: 11 }}
                interval={Math.floor(dailyTrends.length / 8)}
              />
              <YAxis
                label={{ value: 'Number of Tickets', angle: -90, position: 'insideLeft' }}
                tick={{ fill: '#6b7280' }}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '0.5rem',
                  padding: '0.75rem',
                }}
                labelFormatter={(label) => `Date: ${label}`}
                formatter={(value: any) => [`${value} tickets`, 'Daily Volume']}
                cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
              />
              <Legend
                wrapperStyle={{ paddingTop: '20px' }}
                cursor="pointer"
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="#22c55e"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#colorTickets)"
                name="Daily Tickets"
                isAnimationActive={true}
              />
              <Line
                type="monotone"
                dataKey="rolling_7day_avg"
                stroke="#3b82f6"
                strokeWidth={2}
                name="7-Day Average"
                dot={false}
                isAnimationActive={true}
              />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <p className="text-gray-500 text-sm">No trend data available</p>
        )}
        <div className="mt-4 text-sm text-gray-600">
          <p>
            Average daily tickets (7-day):
            <span className="font-semibold ml-2 text-gray-900">
              {(dailyTrends.reduce((sum, d) => sum + (d.rolling_7day_avg || 0), 0) / dailyTrends.filter(d => d.rolling_7day_avg).length).toFixed(1)}
            </span>
          </p>
        </div>
      </div>

      {/* Officer Performance Rankings - Interactive Table */}
      {officers.some(o => o.role === 'officer') && (
        <div ref={officerChartRef} className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Officer Performance</h3>
          {officerPerformance.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left text-sm font-semibold text-gray-900 py-3 px-4">Rank</th>
                    <th className="text-left text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Click for details">Officer</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Total tickets assigned">Assigned</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Resolved and closed tickets">Completed</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Percentage of tickets completed">Completion %</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Average resolution time in hours">Avg Time (h)</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="SLA compliance percentage">SLA %</th>
                    <th className="text-center text-sm font-semibold text-gray-900 py-3 px-4 cursor-help hover:bg-gray-50" title="Performance score based on metrics">Score</th>
                  </tr>
                </thead>
                <tbody>
                  {officerPerformance.slice(0, 10).map((officer) => (
                    <tr
                      key={officer.id}
                      className="border-b border-gray-100 hover:bg-blue-50 transition-colors cursor-pointer group"
                    >
                      <td className="text-sm font-bold text-gray-700 py-3 px-4 group-hover:text-blue-600">
                        {officer.efficiency_rank === 1 ? '🥇' : officer.efficiency_rank === 2 ? '🥈' : officer.efficiency_rank === 3 ? '🥉' : officer.efficiency_rank}
                      </td>
                      <td className="text-sm text-gray-900 py-3 px-4 font-medium group-hover:text-blue-600">
                        {officer.name}
                      </td>
                      <td className="text-sm text-gray-700 py-3 px-4 text-center group-hover:font-semibold">
                        {officer.total_assigned}
                      </td>
                      <td className="text-sm text-green-700 py-3 px-4 text-center font-medium group-hover:font-bold">
                        {officer.completed_tickets}
                      </td>
                      <td className="text-sm text-gray-700 py-3 px-4 text-center group-hover:font-semibold">
                        {officer.completion_rate.toFixed(1)}%
                      </td>
                      <td className="text-sm text-gray-700 py-3 px-4 text-center group-hover:font-semibold">
                        {officer.avg_resolution_hours?.toFixed(1) ?? 'N/A'}
                      </td>
                      <td className="text-sm text-gray-700 py-3 px-4 text-center group-hover:font-semibold">
                        {officer.sla_compliance_rate.toFixed(1)}%
                      </td>
                      <td className="text-sm font-bold py-3 px-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-white text-xs font-semibold transition-all group-hover:shadow-lg ${
                            officer.performance_score >= 90
                              ? 'bg-green-500'
                              : officer.performance_score >= 75
                              ? 'bg-blue-500'
                              : 'bg-yellow-500'
                          }`}
                        >
                          {officer.performance_score.toFixed(1)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-gray-500 text-sm">No officer data available</p>
          )}
        </div>
      )}

      {/* Risk Analysis - Enhanced Interactivity */}
      {riskCategories.some(c => c.risk_level !== 'NORMAL') && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-red-600 animate-pulse" />
            Risk Analysis
          </h3>
          <div className="space-y-3">
            {riskCategories.filter(c => c.risk_level !== 'NORMAL').map((risk, idx) => (
              <div
                key={risk.category}
                className={`border-l-4 rounded-lg p-4 transition-all duration-300 cursor-pointer transform hover:scale-105 hover:shadow-md ${
                  risk.risk_level === 'CRITICAL'
                    ? 'border-red-500 bg-red-50 hover:bg-red-100 hover:border-red-600'
                    : 'border-yellow-500 bg-yellow-50 hover:bg-yellow-100 hover:border-yellow-600'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <p
                        className={`font-bold text-sm ${
                          risk.risk_level === 'CRITICAL' ? 'text-red-900' : 'text-yellow-900'
                        }`}
                      >
                        {risk.category}
                      </p>
                      <div
                        className={`animate-bounce ${
                          risk.risk_level === 'CRITICAL' ? 'text-red-600' : 'text-yellow-600'
                        }`}
                        style={{ animation: `bounce ${0.6 + idx * 0.1}s infinite` }}
                      >
                        <AlertCircle className="w-4 h-4" />
                      </div>
                    </div>
                    <p className="text-sm text-gray-700 font-medium">
                      <span className="inline-block mr-2">📊</span>
                      {risk.sla_breach_count} of {risk.ticket_count} tickets in breach
                      <span className="font-bold ml-2">
                        {risk.sla_breach_rate.toFixed(1)}%
                      </span>
                    </p>
                    {risk.avg_resolution_hours && (
                      <p className="text-sm text-gray-700 mt-1">
                        <span className="inline-block mr-2">⏱️</span>
                        Avg Resolution: {risk.avg_resolution_hours.toFixed(1)} hours
                      </p>
                    )}
                  </div>
                  <span
                    className={`text-xs font-bold px-3 py-2 rounded-full whitespace-nowrap transition-all transform hover:scale-110 ${
                      risk.risk_level === 'CRITICAL'
                        ? 'bg-red-200 text-red-700 hover:bg-red-300'
                        : 'bg-yellow-200 text-yellow-700 hover:bg-yellow-300'
                    }`}
                  >
                    {risk.risk_level}
                  </span>
                </div>
                {/* Progress bar for breach rate */}
                <div className="mt-3 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 ${
                      risk.risk_level === 'CRITICAL' ? 'bg-red-500' : 'bg-yellow-500'
                    }`}
                    style={{ width: `${Math.min(risk.sla_breach_rate, 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SLA Compliance Trend - Interactive Line Chart */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">SLA Compliance Trend (30 Days)</h3>
        <ResponsiveContainer width="100%" height={320}>
          <LineChart
            data={slaTrends}
            margin={{ top: 20, right: 30, left: 0, bottom: 40 }}
          >
            <defs>
              <linearGradient id="slaTrendGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="date"
              stroke="#6b7280"
              style={{ fontSize: '12px' }}
              angle={-45}
              textAnchor="end"
              height={60}
              tick={{ fill: '#6b7280' }}
            />
            <YAxis
              domain={[0, 100]}
              label={{ value: 'Compliance Rate (%)', angle: -90, position: 'insideLeft', offset: 10 }}
              stroke="#6b7280"
              tick={{ fill: '#6b7280' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#ffffff',
                border: '1px solid #e5e7eb',
                borderRadius: '0.5rem',
                padding: '0.75rem',
              }}
              formatter={(value) => [`${(value as number).toFixed(1)}%`, 'Compliance']}
              labelFormatter={(label) => `Date: ${label}`}
              cursor={{ stroke: '#3b82f6', strokeWidth: 2 }}
            />
            <Legend
              wrapperStyle={{ paddingTop: '20px' }}
              iconType="line"
            />
            <Line
              type="monotone"
              dataKey="value"
              stroke="#22c55e"
              strokeWidth={2.5}
              dot={{ fill: '#22c55e', r: 4 }}
              activeDot={{ r: 6, fill: '#16a34a' }}
              isAnimationActive={true}
              name="Compliance %"
            />
          </LineChart>
        </ResponsiveContainer>

        {/* SLA Compliance Zone Legend */}
        <div className="grid grid-cols-3 gap-3 mt-6 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-green-500" />
            <span className="text-xs text-gray-600">Good (≥90%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-yellow-500" />
            <span className="text-xs text-gray-600">Fair (80-90%)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-red-500" />
            <span className="text-xs text-gray-600">Poor (&lt;80%)</span>
          </div>
        </div>
      </div>

      {/* Advanced Analytics Toggle */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Advanced Analytics</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            onClick={() => setShowHistoricalComparison(!showHistoricalComparison)}
            className={`p-4 border rounded-lg text-left transition-all ${
              showHistoricalComparison
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-blue-600" />
              <div>
                <h4 className="font-medium text-gray-900">Historical Comparison</h4>
                <p className="text-sm text-gray-500">Compare performance across time periods</p>
              </div>
            </div>
          </button>

          <button
            onClick={() => setShowDepartmentAnalytics(!showDepartmentAnalytics)}
            className={`p-4 border rounded-lg text-left transition-all ${
              showDepartmentAnalytics
                ? 'border-green-500 bg-green-50'
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-green-600" />
              <div>
                <h4 className="font-medium text-gray-900">Department Analytics</h4>
                <p className="text-sm text-gray-500">Department-level performance insights</p>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Historical Comparison Section */}
      {showHistoricalComparison && historicalComparison && (
        <div className="bg-white rounded-xl border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Historical Comparison</h3>
            <select
              value={selectedComparisonPeriod}
              onChange={(e) => setSelectedComparisonPeriod(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {comparisonPeriods.map((period) => (
                <option key={period.label} value={period.label.toLowerCase().replace('-', '')}>
                  {period.label}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
            {/* Period 1 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">{historicalComparison.period1.label}</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Tickets:</span>
                  <span className="font-medium">{historicalComparison.period1.kpis.total_tickets}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">SLA Compliance:</span>
                  <span className="font-medium">{historicalComparison.period1.kpis.sla_compliance_rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Resolution:</span>
                  <span className="font-medium">{historicalComparison.period1.kpis.avg_resolution_hours || 'N/A'}h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Escalation Rate:</span>
                  <span className="font-medium">{historicalComparison.period1.kpis.escalation_rate}%</span>
                </div>
              </div>
            </div>

            {/* Period 2 */}
            <div className="border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">{historicalComparison.period2.label}</h4>
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Total Tickets:</span>
                  <span className="font-medium">{historicalComparison.period2.kpis.total_tickets}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">SLA Compliance:</span>
                  <span className="font-medium">{historicalComparison.period2.kpis.sla_compliance_rate}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Avg Resolution:</span>
                  <span className="font-medium">{historicalComparison.period2.kpis.avg_resolution_hours || 'N/A'}h</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Escalation Rate:</span>
                  <span className="font-medium">{historicalComparison.period2.kpis.escalation_rate}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Changes */}
          <div className="border-t border-gray-200 pt-6">
            <h4 className="font-medium text-gray-900 mb-4">Period-over-Period Changes</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  historicalComparison.changes.totalTickets.trend === 'up' ? 'text-green-600' :
                  historicalComparison.changes.totalTickets.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {historicalComparison.changes.totalTickets.trend === 'up' ? '↗' :
                   historicalComparison.changes.totalTickets.trend === 'down' ? '↘' : '→'}
                  {historicalComparison.changes.totalTickets.percentage}%
                </div>
                <div className="text-sm text-gray-600">Total Tickets</div>
              </div>

              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  historicalComparison.changes.slaCompliance.trend === 'up' ? 'text-green-600' :
                  historicalComparison.changes.slaCompliance.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                }`}>
                  {historicalComparison.changes.slaCompliance.trend === 'up' ? '↗' :
                   historicalComparison.changes.slaCompliance.trend === 'down' ? '↘' : '→'}
                  {historicalComparison.changes.slaCompliance.percentage}%
                </div>
                <div className="text-sm text-gray-600">SLA Compliance</div>
              </div>

              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  historicalComparison.changes.avgResolutionTime.trend === 'up' ? 'text-red-600' :
                  historicalComparison.changes.avgResolutionTime.trend === 'down' ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {historicalComparison.changes.avgResolutionTime.trend === 'up' ? '↗' :
                   historicalComparison.changes.avgResolutionTime.trend === 'down' ? '↘' : '→'}
                  {historicalComparison.changes.avgResolutionTime.percentage || 0}%
                </div>
                <div className="text-sm text-gray-600">Resolution Time</div>
              </div>

              <div className="text-center">
                <div className={`text-2xl font-bold ${
                  historicalComparison.changes.escalationRate.trend === 'up' ? 'text-red-600' :
                  historicalComparison.changes.escalationRate.trend === 'down' ? 'text-green-600' : 'text-gray-600'
                }`}>
                  {historicalComparison.changes.escalationRate.trend === 'up' ? '↗' :
                   historicalComparison.changes.escalationRate.trend === 'down' ? '↘' : '→'}
                  {historicalComparison.changes.escalationRate.percentage}%
                </div>
                <div className="text-sm text-gray-600">Escalation Rate</div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Department Analytics Section */}
      {showDepartmentAnalytics && departmentComparison && (
        <div className="space-y-6">
          {/* Department Rankings */}
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-6">Department Performance Rankings</h3>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* SLA Compliance Ranking */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">By SLA Compliance</h4>
                <div className="space-y-2">
                  {departmentComparison.rankings.bySLACompliance.slice(0, 5).map((dept) => (
                    <div key={dept.department} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">{dept.department}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">#{dept.rank}</span>
                        <span className="text-sm font-bold text-green-600">{dept.complianceRate.toFixed(1)}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Volume Ranking */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">By Ticket Volume</h4>
                <div className="space-y-2">
                  {departmentComparison.rankings.byVolume.slice(0, 5).map((dept) => (
                    <div key={dept.department} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                      <span className="text-sm font-medium">{dept.department}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">#{dept.rank}</span>
                        <span className="text-sm font-bold text-blue-600">{dept.tickets} tickets</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Insights */}
            <div className="border-t border-gray-200 pt-6">
              <h4 className="font-medium text-gray-900 mb-3">Key Insights</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <CheckCircle className="w-4 h-4 text-green-600" />
                    <span className="text-sm font-medium text-green-900">Best Performing</span>
                  </div>
                  <p className="text-sm text-green-700">{departmentComparison.insights.bestPerforming}</p>
                </div>

                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertTriangle className="w-4 h-4 text-red-600" />
                    <span className="text-sm font-medium text-red-900">Highest Risk</span>
                  </div>
                  <p className="text-sm text-red-700">{departmentComparison.insights.highestRisk}</p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Target className="w-4 h-4 text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Recommendations</span>
                  </div>
                  <ul className="text-sm text-blue-700 space-y-1">
                    {departmentComparison.insights.recommendations.map((rec, idx) => (
                      <li key={idx}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </div>

          {/* Department Details */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {departmentComparison.departments.slice(0, 6).map((dept) => (
              <div key={dept.department} className="bg-white rounded-xl border border-gray-200 p-6">
                <h4 className="font-semibold text-gray-900 mb-4">{dept.department} Department</h4>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{dept.totalTickets}</div>
                    <div className="text-sm text-gray-600">Total Tickets</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{dept.kpis.slaComplianceRate.toFixed(1)}%</div>
                    <div className="text-sm text-gray-600">SLA Compliance</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Avg Resolution:</span>
                    <span className="font-medium">{dept.kpis.avgResolutionHours?.toFixed(1) || 'N/A'}h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Escalation Rate:</span>
                    <span className="font-medium">{dept.kpis.escalationRate.toFixed(1)}%</span>
                  </div>
                </div>

                {dept.kpis.topCategories.length > 0 && (
                  <div className="mt-4">
                    <h5 className="text-sm font-medium text-gray-900 mb-2">Top Categories</h5>
                    <div className="space-y-1">
                      {dept.kpis.topCategories.slice(0, 3).map((cat) => (
                        <div key={cat.category} className="flex justify-between text-sm">
                          <span className="text-gray-600">{cat.category}:</span>
                          <span className="font-medium">{cat.count} ({cat.percentage}%)</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Data Quality Summary */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <p className="text-sm text-blue-900">
          <strong>Data Quality:</strong> {validationResult.validCount} valid records analyzed
          {validationResult.invalidCount > 0 && ` (${validationResult.invalidCount} records excluded)`}.
          All metrics are computed from actual database records using mathematically sound aggregation techniques.
        </p>
      </div>
    </div>
  );
};

export default Analytics;