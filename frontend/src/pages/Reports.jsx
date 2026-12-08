
import { useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Download,
  RefreshCw,
  Users,
  Megaphone,
  TrendingUp,
  FileSpreadsheet,
  Printer,
  Search,
  CheckCircle2,
  AlertCircle,
  Info,
  MessageSquareText,
  Target,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

const safeArray = (data, keys = []) => {
  if (Array.isArray(data)) return data;
  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }
  return [];
};

const escapeHTML = (value) =>
  String(value ?? "—").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const formatDate = (value) => {
  if (!value) return "Date unavailable";
  const date = new Date(
    String(value).includes("T") ? value : String(value).replace(" ", "T") + "Z"
  );
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString();
};

export default function Reports() {
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [salesPitches, setSalesPitches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");

  const fetchReports = async () => {
    setLoading(true);
    setError("");

    try {
      const [leadResponse, analyticsResponse, pitchResponse] =
        await Promise.all([
          fetch(`${API_URL}/api/leads`),
          fetch(`${API_URL}/api/analytics`),
          fetch(`${API_URL}/api/sales-pitches`),
        ]);

      if (!leadResponse.ok) {
        throw new Error("Unable to fetch lead data.");
      }

      const leadData = await leadResponse.json();
      const analyticsData = analyticsResponse.ok
        ? await analyticsResponse.json()
        : {};

      const pitchData = pitchResponse.ok
        ? await pitchResponse.json()
        : [];

      setLeads(safeArray(leadData, ["leads"]));
      setCampaigns(safeArray(analyticsData, ["campaigns"]));
      setSalesPitches(safeArray(pitchData, ["sales_pitches", "pitches"]));

      if (!analyticsResponse.ok) {
        setError("Lead and sales pitch data loaded. Campaign analytics are unavailable.");
      }

      if (!pitchResponse.ok) {
        setError("Lead data loaded, but sales pitch records could not be fetched.");
      }
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const leadStats = useMemo(() => {
    const total = leads.length;
    const getCount = (status) =>
      leads.filter(
        (lead) => String(lead.status || "").toLowerCase() === status
      ).length;

    const converted = getCount("converted");
    const contacted = getCount("contacted");
    const newLeads = getCount("new");

    return {
      total,
      converted,
      contacted,
      newLeads,
      conversionRate: total ? (converted / total) * 100 : 0,
    };
  }, [leads]);

  const sourceStats = useMemo(() => {
    const counts = {};
    leads.forEach((lead) => {
      const source = lead.source || "Unspecified";
      counts[source] = (counts[source] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [leads]);

  const filteredLeads = useMemo(() => {
    const term = search.toLowerCase();
    return leads.filter((lead) =>
      [lead.name, lead.email, lead.source, lead.status]
        .some((value) => String(value || "").toLowerCase().includes(term))
    );
  }, [leads, search]);

  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const downloadCSV = (filename, rows) => {
    if (!rows.length) {
      alert("No data available to export.");
      return;
    }

    const csv = rows.map((row) => row.map(escapeCSV).join(",")).join("\n");
    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  const exportLeadReport = () => {
    downloadCSV("MarketAI_Lead_Report.csv", [
      ["Name", "Email", "Source", "Status"],
      ...filteredLeads.map((lead) => [
        lead.name, lead.email, lead.source, lead.status,
      ]),
    ]);
  };

  const exportCampaignReport = () => {
    downloadCSV("MarketAI_Campaign_Report.csv", [
      ["Campaign", "Platform", "Reach", "Engagement", "Conversions"],
      ...campaigns.map((campaign) => [
        campaign.name || campaign.campaign_name,
        campaign.platform,
        campaign.reach,
        campaign.engagement,
        campaign.conversions,
      ]),
    ]);
  };

  const exportPitchReport = () => {
    downloadCSV("MarketAI_Sales_Pitch_Report.csv", [
      ["Product", "Customer", "Benefits", "Tone", "Generated Pitch", "Created At"],
      ...salesPitches.map((pitch) => [
        pitch.product,
        pitch.customer,
        pitch.benefits,
        pitch.tone,
        pitch.pitch,
        pitch.created_at,
      ]),
    ]);
  };

  const exportOverview = () => {
    downloadCSV("MarketAI_Overview_Report.csv", [
      ["MarketAI Performance Overview", "Value"],
      ["Report Generated", new Date().toLocaleString()],
      ["Total Leads", leadStats.total],
      ["New Leads", leadStats.newLeads],
      ["Contacted Leads", leadStats.contacted],
      ["Converted Leads", leadStats.converted],
      ["Lead Conversion Rate", `${leadStats.conversionRate.toFixed(2)}%`],
      ["Campaign Records", campaigns.length],
      ["Saved Sales Pitches", salesPitches.length],
    ]);
  };

  const generatePDF = () => {
    const reportDate = new Date().toLocaleString();

    const statusRows = [
      ["New", leadStats.newLeads],
      ["Contacted", leadStats.contacted],
      ["Converted", leadStats.converted],
      ["Other / Unspecified", Math.max(
        0,
        leadStats.total - leadStats.newLeads -
        leadStats.contacted - leadStats.converted
      )],
    ];

    const sourceRows = sourceStats.length
      ? sourceStats
      : [["No source data available", 0]];

    const leadTable = leads.length
      ? leads.map((lead) => `
        <tr>
          <td>${escapeHTML(lead.name)}</td>
          <td>${escapeHTML(lead.email)}</td>
          <td>${escapeHTML(lead.source)}</td>
          <td>${escapeHTML(lead.status)}</td>
        </tr>`).join("")
      : `<tr><td colspan="4" class="empty">No lead records available.</td></tr>`;

    const pitchTable = salesPitches.length
      ? salesPitches.map((pitch, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${escapeHTML(pitch.product)}</td>
          <td>${escapeHTML(pitch.customer)}</td>
          <td>${escapeHTML(pitch.tone)}</td>
          <td class="pitch-text">${escapeHTML(pitch.pitch)}</td>
          <td>${escapeHTML(formatDate(pitch.created_at))}</td>
        </tr>`).join("")
      : `<tr><td colspan="6" class="empty">No saved sales pitches available.</td></tr>`;

    const campaignTable = campaigns.length
      ? campaigns.map((campaign) => `
        <tr>
          <td>${escapeHTML(campaign.name || campaign.campaign_name)}</td>
          <td>${escapeHTML(campaign.platform)}</td>
          <td>${escapeHTML(campaign.reach)}</td>
          <td>${escapeHTML(campaign.engagement)}</td>
          <td>${escapeHTML(campaign.conversions)}</td>
        </tr>`).join("")
      : `<tr><td colspan="5" class="empty">No campaign performance records are currently available from the backend.</td></tr>`;

    const statusTable = statusRows.map(([name, count]) => `
      <tr><td>${escapeHTML(name)}</td><td>${count}</td></tr>
    `).join("");

    const sourceTable = sourceRows.map(([name, count]) => `
      <tr><td>${escapeHTML(name)}</td><td>${count}</td></tr>
    `).join("");

    const reportHTML = `
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<title>MarketAI Business Performance Report</title>
<style>
  @page { size: A4; margin: 17mm 15mm 19mm; }
  * { box-sizing: border-box; }
  body {
    margin: 0;
    color: #172033;
    font-family: Arial, Helvetica, sans-serif;
    font-size: 10px;
    line-height: 1.55;
    background: #fff;
  }
  .cover {
    min-height: 245mm;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    padding: 25mm 12mm 15mm;
    page-break-after: always;
    color: white;
    background: #101a35;
  }
  .brand {
    font-size: 17px;
    font-weight: 800;
    letter-spacing: 2px;
    color: #b9c8ff;
  }
  .cover-label {
    margin-top: 48mm;
    color: #a9b8ed;
    font-size: 10px;
    letter-spacing: 3px;
    font-weight: bold;
  }
  .cover h1 {
    font-size: 36px;
    line-height: 1.15;
    margin: 12px 0;
    max-width: 500px;
  }
  .cover p { color: #d5def8; font-size: 13px; }
  .cover-line { width: 65px; height: 4px; background: #8c78ff; margin: 22px 0; }
  .cover-footer {
    border-top: 1px solid #405078;
    padding-top: 15px;
    color: #b7c3e2;
    font-size: 10px;
  }
  .section { margin-bottom: 25px; }
  h2 {
    color: #172b55;
    font-size: 17px;
    margin: 0 0 5px;
    padding-bottom: 8px;
    border-bottom: 2px solid #e5eaff;
  }
  h3 { color: #243a68; font-size: 12px; margin: 18px 0 8px; }
  .subtitle { color: #66738a; margin: 0 0 14px; }
  .kpis { display: grid; grid-template-columns: repeat(2, 1fr); gap: 10px; margin: 15px 0; }
  .kpi {
    border: 1px solid #dce3f0;
    border-radius: 8px;
    padding: 13px;
    background: #f7f9ff;
    page-break-inside: avoid;
  }
  .kpi span { display: block; color: #65728a; font-size: 9px; }
  .kpi strong { display: block; color: #172b55; font-size: 22px; margin-top: 4px; }
  .callout {
    padding: 13px 15px;
    background: #f0f4ff;
    border-left: 4px solid #687de8;
    border-radius: 4px;
    margin: 13px 0;
  }
  table { width: 100%; border-collapse: collapse; margin: 10px 0 18px; }
  thead { display: table-header-group; }
  tr { page-break-inside: avoid; }
  th {
    background: #172b55;
    color: white;
    text-align: left;
    padding: 8px 7px;
    font-size: 9px;
  }
  td { border-bottom: 1px solid #e3e8f0; padding: 7px; vertical-align: top; overflow-wrap: anywhere; }
  tbody tr:nth-child(even) { background: #f6f8fc; }
  .empty { text-align: center; color: #758198; padding: 15px; }
  .pitch-text { white-space: pre-wrap; min-width: 130px; }
  .small { color: #6c7890; font-size: 9px; }
  .conclusion {
    background: #f7f8fc;
    border: 1px solid #e2e7f1;
    border-radius: 8px;
    padding: 15px;
  }
  .footer-note { color: #738097; border-top: 1px solid #e4e8f0; padding-top: 10px; margin-top: 25px; font-size: 8px; }
  @media print {
    body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .cover { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
  }
</style>
</head>
<body>
  <section class="cover">
    <div>
      <div class="brand">MARKETAI</div>
      <div class="cover-label">BUSINESS INTELLIGENCE REPORT</div>
      <h1>Business Performance<br/> & Analytics</h1>
      <div class="cover-line"></div>
      <p>Leads, campaign records and AI-generated sales content</p>
    </div>
    <div class="cover-footer">
      <strong>Prepared by MarketAI</strong><br/>
      Generated: ${escapeHTML(reportDate)}<br/>
      Confidential business report
    </div>
  </section>

  <main>
    <section class="section">
      <h2>01. Executive Summary</h2>
      <p class="subtitle">A consolidated snapshot of the records currently available in the MarketAI database.</p>
      <div class="kpis">
        <div class="kpi"><span>Total Leads</span><strong>${leadStats.total}</strong></div>
        <div class="kpi"><span>Converted Leads</span><strong>${leadStats.converted}</strong></div>
        <div class="kpi"><span>Conversion Rate</span><strong>${leadStats.conversionRate.toFixed(2)}%</strong></div>
        <div class="kpi"><span>Saved Sales Pitches</span><strong>${salesPitches.length}</strong></div>
        <div class="kpi"><span>Campaign Records</span><strong>${campaigns.length}</strong></div>
        <div class="kpi"><span>New Leads</span><strong>${leadStats.newLeads}</strong></div>
      </div>
      <div class="callout">
        <strong>Report scope:</strong> This report reflects records returned by the connected MarketAI backend at the time of generation. It does not estimate missing campaign metrics or invent business results.
      </div>
    </section>

    <section class="section">
      <h2>02. Lead Performance</h2>
      <p class="subtitle">Lead distribution by current status.</p>
      <table>
        <thead><tr><th>Lead Status</th><th>Number of Leads</th></tr></thead>
        <tbody>${statusTable}</tbody>
      </table>
      <h3>Lead Source Breakdown</h3>
      <table>
        <thead><tr><th>Lead Source</th><th>Number of Leads</th></tr></thead>
        <tbody>${sourceTable}</tbody>
      </table>
    </section>

    <section class="section">
      <h2>03. Lead Records</h2>
      <p class="subtitle">Detailed list of leads available in the database.</p>
      <table>
        <thead><tr><th>Name</th><th>Email</th><th>Source</th><th>Status</th></tr></thead>
        <tbody>${leadTable}</tbody>
      </table>
    </section>

    <section class="section">
      <h2>04. Campaign Performance</h2>
      <p class="subtitle">Campaign records returned by the analytics endpoint.</p>
      <table>
        <thead><tr><th>Campaign</th><th>Platform</th><th>Reach</th><th>Engagement</th><th>Conversions</th></tr></thead>
        <tbody>${campaignTable}</tbody>
      </table>
      <p class="small">Campaign metrics are shown only when campaign records are available from the backend.</p>
    </section>

    <section class="section">
      <h2>05. Saved Sales Pitches</h2>
      <p class="subtitle">Sales pitch content saved in the MarketAI database.</p>
      <table>
        <thead><tr><th>#</th><th>Product</th><th>Target Customer</th><th>Tone</th><th>Generated Pitch</th><th>Created</th></tr></thead>
        <tbody>${pitchTable}</tbody>
      </table>
    </section>

    <section class="section">
      <h2>06. Conclusion</h2>
      <div class="conclusion">
        <p>
          MarketAI brings lead information, campaign records and generated sales pitches together in one reporting view.
          The current dataset contains <strong>${leadStats.total} leads</strong>,
          <strong>${leadStats.converted} converted leads</strong> and
          <strong>${salesPitches.length} saved sales pitches</strong>.
        </p>
        <p>
          The recorded lead conversion rate is <strong>${leadStats.conversionRate.toFixed(2)}%</strong>.
          Continue updating lead statuses and storing campaign performance records to improve the completeness of future reports.
        </p>
      </div>
    </section>

    <div class="footer-note">
      MarketAI | Business Performance Report | Generated ${escapeHTML(reportDate)}<br/>
      This document is generated from available application data. Figures may change as records are updated.
    </div>
  </main>
</body>
</html>`;

    const printWindow = window.open("", "_blank");

    if (!printWindow) {
      alert("Please allow pop-ups for MarketAI to generate the PDF report.");
      return;
    }

    printWindow.document.open();
    printWindow.document.write(reportHTML);
    printWindow.document.close();

    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
    };
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "leads", label: "Lead Report" },
    { id: "campaigns", label: "Campaign Report" },
    { id: "pitches", label: "Sales Pitches" },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b1020] flex items-center justify-center text-slate-400">
        <RefreshCw className="mr-3 animate-spin" size={20} />
        Loading reports...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b1020] p-5 text-white sm:p-8 space-y-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
            PERFORMANCE CENTER
          </p>
          <h1 className="text-3xl font-bold">Reports & Exports</h1>
          <p className="mt-2 text-sm text-slate-400">
            Professional business reports from your available MarketAI data.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm hover:bg-white/10"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
          <button
            onClick={generatePDF}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium hover:bg-violet-500"
          >
            <Printer size={16} />
            Generate PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-500/20 bg-amber-500/10 p-4 text-sm text-amber-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Leads" value={leadStats.total} icon={Users} color="text-violet-400" />
        <StatCard title="Converted Leads" value={leadStats.converted} icon={CheckCircle2} color="text-emerald-400" />
        <StatCard title="Conversion Rate" value={`${leadStats.conversionRate.toFixed(1)}%`} icon={TrendingUp} color="text-blue-400" />
        <StatCard title="Saved Sales Pitches" value={salesPitches.length} icon={MessageSquareText} color="text-amber-400" />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-xl px-4 py-2 text-sm transition ${
              activeTab === tab.id
                ? "bg-violet-600 text-white"
                : "bg-white/5 text-slate-400 hover:bg-white/10 hover:text-white"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === "overview" && (
        <section className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-6">
            <div className="mb-5 flex items-center gap-3">
              <FileBarChart className="text-violet-400" size={22} />
              <div>
                <h2 className="font-semibold">Performance Overview</h2>
                <p className="text-xs text-slate-400">Summary from available database records</p>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <SummaryRow label="New Leads" value={leadStats.newLeads} />
              <SummaryRow label="Contacted Leads" value={leadStats.contacted} />
              <SummaryRow label="Converted Leads" value={leadStats.converted} />
              <SummaryRow label="Conversion Rate" value={`${leadStats.conversionRate.toFixed(2)}%`} />
              <SummaryRow label="Campaign Records" value={campaigns.length} />
              <SummaryRow label="Saved Sales Pitches" value={salesPitches.length} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <ExportCard icon={FileSpreadsheet} title="Overview Report" description="Download business KPI summary as CSV." onClick={exportOverview} />
            <ExportCard icon={Users} title="Lead Report" description="Export lead names, email, source and status." onClick={exportLeadReport} />
            <ExportCard icon={Megaphone} title="Campaign Report" description="Export available campaign performance records." onClick={exportCampaignReport} />
            <ExportCard icon={MessageSquareText} title="Sales Pitch Report" description="Export saved product pitches and customer details." onClick={exportPitchReport} />
          </div>
        </section>
      )}

      {activeTab === "leads" && (
        <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Lead Performance Report</h2>
              <p className="mt-1 text-xs text-slate-400">{filteredLeads.length} leads displayed</p>
            </div>
            <button onClick={exportLeadReport} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm hover:bg-violet-500">
              <Download size={16} /> Export CSV
            </button>
          </div>
          <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b1020] px-3">
            <Search size={17} className="text-slate-500" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search leads..." className="w-full bg-transparent py-3 text-sm outline-none" />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr><th className="p-3">Name</th><th className="p-3">Email</th><th className="p-3">Source</th><th className="p-3">Status</th></tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, index) => (
                  <tr key={lead.id || index} className="border-t border-white/5">
                    <td className="p-3 font-medium">{lead.name || "—"}</td>
                    <td className="p-3 text-slate-400">{lead.email || "—"}</td>
                    <td className="p-3 text-slate-400">{lead.source || "—"}</td>
                    <td className="p-3">{lead.status || "—"}</td>
                  </tr>
                ))}
                {!filteredLeads.length && <tr><td colSpan="4" className="p-8 text-center text-slate-500">No leads found.</td></tr>}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeTab === "campaigns" && (
        <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Campaign Performance Report</h2>
              <p className="mt-1 text-xs text-slate-400">{campaigns.length} campaign records available</p>
            </div>
            <button onClick={exportCampaignReport} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm hover:bg-violet-500">
              <Download size={16} /> Export CSV
            </button>
          </div>
          {campaigns.length === 0 ? (
            <EmptyState icon={Megaphone} title="No campaign records available" text="Campaign performance will appear when the backend stores campaign analytics." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr><th className="p-3">Campaign</th><th className="p-3">Platform</th><th className="p-3">Reach</th><th className="p-3">Engagement</th><th className="p-3">Conversions</th></tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign, index) => (
                    <tr key={campaign.id || index} className="border-t border-white/5">
                      <td className="p-3">{campaign.name || campaign.campaign_name || "—"}</td>
                      <td className="p-3 text-slate-400">{campaign.platform || "—"}</td>
                      <td className="p-3">{campaign.reach ?? "—"}</td>
                      <td className="p-3">{campaign.engagement ?? "—"}</td>
                      <td className="p-3">{campaign.conversions ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {activeTab === "pitches" && (
        <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Saved Sales Pitch Report</h2>
              <p className="mt-1 text-xs text-slate-400">{salesPitches.length} saved pitches</p>
            </div>
            <button onClick={exportPitchReport} className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm hover:bg-violet-500">
              <Download size={16} /> Export CSV
            </button>
          </div>
          {salesPitches.length === 0 ? (
            <EmptyState icon={MessageSquareText} title="No saved sales pitches" text="Generated pitches saved to the database will appear here." />
          ) : (
            <div className="space-y-4">
              {salesPitches.map((pitch) => (
                <div key={pitch.id} className="rounded-xl border border-white/10 bg-[#0b1020] p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h3 className="font-semibold">{pitch.product || "Sales Pitch"}</h3>
                      <p className="mt-1 text-xs text-slate-400">Customer: {pitch.customer || "—"} · Tone: {pitch.tone || "—"}</p>
                    </div>
                    <span className="text-xs text-slate-500">{formatDate(pitch.created_at)}</span>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-300">{pitch.pitch || "No pitch content available."}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <div className="rounded-2xl border border-blue-400/10 bg-blue-400/5 p-4 text-xs leading-5 text-slate-400">
        <div className="mb-1 flex items-center gap-2 font-semibold text-blue-300">
          <Info size={15} /> Report information
        </div>
        PDF reports include available lead records, campaign analytics and saved sales pitches. CSV exports are provided separately for each data category. Missing backend records are not fabricated.
      </div>
    </div>
  );
}

function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>
        <Icon size={19} className={color} />
      </div>
      <p className="mt-3 text-3xl font-bold">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 py-3 last:border-0">
      <span className="text-sm text-slate-400">{label}</span>
      <span className="font-semibold">{value}</span>
    </div>
  );
}

function ExportCard({ icon: Icon, title, description, onClick }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
      <div className="mb-4 flex items-center justify-between">
        <Icon size={22} className="text-violet-400" />
        <Download size={17} className="text-slate-500" />
      </div>
      <h3 className="font-semibold">{title}</h3>
      <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">{description}</p>
      <button onClick={onClick} className="mt-4 w-full rounded-xl border border-violet-500/20 bg-violet-500/10 py-2.5 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20">
        Download CSV
      </button>
    </div>
  );
}

function EmptyState({ icon: Icon, title, text }) {
  return (
    <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
      <Icon className="mx-auto mb-3 text-slate-500" size={30} />
      <p className="font-medium">{title}</p>
      <p className="mt-2 text-sm text-slate-500">{text}</p>
    </div>
  );
}
