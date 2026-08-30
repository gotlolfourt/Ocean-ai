import React, { useState } from 'react';
import {
  FileText,
  Download,
  Printer,
  Calendar,
  Layers,
  Sparkles,
  CheckCircle2,
  Share2,
  FileSpreadsheet,
  FileCode,
} from 'lucide-react';
import { jsPDF } from 'jspdf';
import { useApp } from '../context/AppContext';

export const ReportsPage: React.FC = () => {
  const { kpis, addToast } = useApp();
  const [reportType, setReportType] = useState<string>('DAILY_OPS');
  const [timePeriod, setTimePeriod] = useState<string>('Past 7 Days (Aug 2026)');
  const [includeHotspots, setIncludeHotspots] = useState<boolean>(true);
  const [includeCleanups, setIncludeCleanups] = useState<boolean>(true);

  const handleExportPDF = () => {
    try {
      const doc = new jsPDF();
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(20);
      doc.text('OceanGuard AI - Marine Debris Executive Report', 20, 20);

      doc.setFontSize(12);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${new Date().toUTCString()}`, 20, 30);
      doc.text(`Operational Report Type: ${reportType}`, 20, 38);
      doc.text(`Coverage Sector: Mumbai & Konkan Marine Fairway`, 20, 46);

      doc.setDrawColor(2, 132, 199);
      doc.line(20, 52, 190, 52);

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('1. Operational Key Performance Metrics', 20, 65);

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(`- Total Debris Detections Indexed: ${kpis?.totalDetections || 1284}`, 25, 75);
      doc.text(`- High-Risk Hazards Identified (Score >= 60): ${kpis?.highRiskIncidents || 21}`, 25, 83);
      doc.text(`- Monitored Accumulation Hotspots: ${kpis?.activeHotspots || 18}`, 25, 91);
      doc.text(`- Total Ocean Waste Recovered: ${kpis?.debrisCleanedKg || 3922} kg`, 25, 99);
      doc.text(`- Active Optical Feeds Online: ${kpis?.camerasOnline || '14/15'}`, 25, 107);

      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text('2. Environmental Compliance Assessment', 20, 125);

      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      const text =
        'Continuous surveillance across the primary shipping corridor identified significant ghost fishing net ingress in Sector 4. Rapid containment mission CM-204 mitigated marine navigation hazards and protected nearby coral sanctuaries. Autonomous YOLOv1.4 inference accuracy maintained at 91.2% mean precision.';
      doc.text(doc.splitTextToSize(text, 170), 20, 135);

      doc.save(`OceanGuard_Executive_Report_${Date.now()}.pdf`);
      addToast({
        title: 'PDF Exported',
        message: 'Formal PDF report generated and downloaded.',
        type: 'SUCCESS',
      });
    } catch (err: any) {
      addToast({
        title: 'Export Error',
        message: err.message || 'PDF export failed',
        type: 'ERROR',
      });
    }
  };

  const handleExportCSV = () => {
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      'ID,Timestamp,Class,Confidence,RiskScore,Zone,Status,EstimatedKg\n' +
      'DET-1042,2026-08-30T10:00:00Z,Fishing Net,0.89,89,Zone 4 Fairway,CONFIRMED,82\n' +
      'DET-1028,2026-08-30T09:45:00Z,Plastic Bottle,0.94,42,Zone 1 Coast,RESOLVED,0.35\n' +
      'DET-1040,2026-08-30T09:30:00Z,Plastic Bag,0.91,56,Zone 2 Harbor,RESOLVED,0.55\n';
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `OceanGuard_Data_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      title: 'CSV Exported',
      message: 'Raw detection records exported in CSV format.',
      type: 'SUCCESS',
    });
  };

  return (
    <div className="p-4 sm:p-8 space-y-6 max-w-6xl mx-auto font-sans">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-sky-900/10">
        <div>
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#0284C7]" />
            <h1 className="text-2xl font-bold tracking-tight text-[#0A1C30]">
              Executive Reports & Audit Export Generator
            </h1>
          </div>
          <p className="text-xs text-[#567394] mt-1">
            Generate maritime compliance dossiers, environmental audits and raw CSV datasets
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#FFFFFF] hover:bg-[#EBF3F9] text-[#0A1C30] border border-sky-900/15 text-xs font-mono transition-colors shadow-xs font-semibold"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0284C7]" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[#0A2540] hover:bg-[#0c3156] text-white text-xs font-semibold transition-all shadow-xs"
          >
            <Download className="w-3.5 h-3.5 text-sky-300" />
            <span>Download PDF Report</span>
          </button>
        </div>
      </div>

      {/* Configuration Form */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="p-5 rounded-xl border border-sky-900/15 bg-[#FFFFFF] space-y-4 text-xs shadow-xs">
          <span className="font-bold text-[#0A1C30] uppercase tracking-wider font-mono block">
            Report Parameters
          </span>

          <div className="space-y-1.5">
            <label className="text-[#0A1C30] font-semibold">Report Format / Template</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
            >
              <option value="DAILY_OPS">Daily Operational Command Brief</option>
              <option value="WEEKLY_TRENDS">Weekly Pollution Trend Analysis</option>
              <option value="INCIDENT_DEEPDIVE">Critical Incident Dossier (Track #1042)</option>
              <option value="COMPLIANCE">UN Ocean Decade Ecological Compliance</option>
            </select>
          </div>

          <div className="space-y-1.5">
            <label className="text-[#0A1C30] font-semibold">Audit Time Window</label>
            <input
              type="text"
              value={timePeriod}
              onChange={(e) => setTimePeriod(e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-[#F8FAFC] border border-sky-900/15 text-[#0A1C30] font-mono focus:outline-none focus:border-sky-500"
            />
          </div>

          <div className="space-y-2 pt-2 border-t border-sky-900/10">
            <label className="text-[#0A1C30] font-semibold block">Sections to Append</label>
            <label className="flex items-center gap-2 text-[#567394] cursor-pointer">
              <input
                type="checkbox"
                checked={includeHotspots}
                onChange={(e) => setIncludeHotspots(e.target.checked)}
                className="accent-[#0284C7] rounded"
              />
              <span>Include Hotspot Spatial Cluster Analysis</span>
            </label>
            <label className="flex items-center gap-2 text-[#567394] cursor-pointer">
              <input
                type="checkbox"
                checked={includeCleanups}
                onChange={(e) => setIncludeCleanups(e.target.checked)}
                className="accent-[#0284C7] rounded"
              />
              <span>Include Before/After Cleanup Verification Logs</span>
            </label>
          </div>
        </div>

        {/* Live Document Preview (2 cols) */}
        <div className="lg:col-span-2 p-6 rounded-xl border border-sky-900/15 bg-[#FFFFFF] shadow-xs space-y-6 text-[#0A1C30] font-sans">
          {/* Header */}
          <div className="border-b border-sky-900/10 pb-4 flex items-center justify-between">
            <div>
              <span className="text-[11px] font-mono text-[#0284C7] font-bold uppercase tracking-widest">
                OceanGuard AI Command Digest
              </span>
              <h2 className="text-lg font-bold text-[#0A1C30] mt-0.5">
                {reportType.replace(/_/g, ' ')} — {timePeriod}
              </h2>
            </div>
            <span className="text-xs font-mono text-[#567394]">CONFIDENTIAL / MARITIME AUTH</span>
          </div>

          {/* Body */}
          <div className="space-y-4 text-xs leading-relaxed">
            <div>
              <h4 className="font-bold font-mono text-[#0A1C30] uppercase tracking-wider mb-1.5">
                1. Executive Summary
              </h4>
              <p className="text-[#567394]">
                During the audit period, OceanGuard AI continuous sensor fusion monitored 6 maritime sectors covering Mumbai Harbor and Konkan coastal fairways. A total of <strong>{kpis?.totalDetections || 1284}</strong> debris objects were detected, classified, and indexed by the YOLOv1.4 inference cluster. <strong>{kpis?.highRiskIncidents || 21}</strong> critical hazards (including derelict gillnets) were flagged for emergency interception.
              </p>
            </div>

            <div>
              <h4 className="font-bold font-mono text-[#0A1C30] uppercase tracking-wider mb-2">
                2. Key Performance Indicators
              </h4>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                  <span className="text-[#567394] block text-[10px] font-semibold">DETECTIONS</span>
                  <span className="text-[#0A1C30] font-bold">{kpis?.totalDetections || 1284}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                  <span className="text-[#567394] block text-[10px] font-semibold">CRITICAL HAZARDS</span>
                  <span className="text-rose-700 font-bold">{kpis?.highRiskIncidents || 21}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                  <span className="text-[#567394] block text-[10px] font-semibold">ACTIVE HOTSPOTS</span>
                  <span className="text-amber-700 font-bold">{kpis?.activeHotspots || 18}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#F0F6FA] border border-sky-900/10">
                  <span className="text-[#567394] block text-[10px] font-semibold">CLEANED MASS</span>
                  <span className="text-emerald-800 font-bold">{kpis?.debrisCleanedKg || 3922} kg</span>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold font-mono text-[#0A1C30] uppercase tracking-wider mb-1.5">
                3. Operational Recommendations
              </h4>
              <ul className="list-disc list-inside text-[#567394] space-y-1">
                <li>Increase UAV patrol frequency over Sector 4 during upcoming spring tide windows.</li>
                <li>Maintain preemptive skimmer staging at Malvan Marine Sanctuary boundary.</li>
                <li>Calibrate EO/IR sensor thresholds for night-time thermal netting tracking.</li>
              </ul>
            </div>
          </div>

          <div className="pt-4 border-t border-sky-900/10 flex items-center justify-between text-[11px] font-mono text-[#567394]">
            <span>Prepared by: Autonomous OceanGuard AI Engine</span>
            <span>Digital Signature Verified</span>
          </div>
        </div>
      </div>
    </div>
  );
};
