
import { useEffect, useMemo, useState } from "react";
import {
  FileBarChart,
  Download,
  RefreshCw,
  Users,
  Megaphone,
  TrendingUp,
  IndianRupee,
  FileSpreadsheet,
  Printer,
  Search,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

const API_URL = "https://marketai-kwq2.onrender.com";

export default function Reports() {
  const [leads, setLeads] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");

  const fetchReports = async () => {
    setLoading(true);
    setError("");

    try {
      const [leadResponse, campaignResponse] = await Promise.all([
        fetch(`${API_URL}/api/leads`),
        fetch(`${API_URL}/api/analytics`),
      ]);

      if (!leadResponse.ok) throw new Error("Unable to fetch lead data.");

      const leadData = await leadResponse.json();
      const campaignData = campaignResponse.ok
        ? await campaignResponse.json()
        : {};

      setLeads(
        Array.isArray(leadData)
          ? leadData
          : leadData.leads || []
      );

      // Campaign performance is shown only when actual campaign records exist.
      const campaignList = Array.isArray(campaignData)
        ? campaignData
        : campaignData.campaigns || [];

      setCampaigns(campaignList);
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

    const converted = leads.filter(
      (lead) => (lead.status || "").toLowerCase() === "converted"
    ).length;

    const contacted = leads.filter(
      (lead) => (lead.status || "").toLowerCase() === "contacted"
    ).length;

    const newLeads = leads.filter(
      (lead) => (lead.status || "").toLowerCase() === "new"
    ).length;

    return {
      total,
      converted,
      contacted,
      newLeads,
      conversionRate:
        total > 0 ? (converted / total) * 100 : 0,
    };
  }, [leads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const term = search.toLowerCase();

      return (
        (lead.name || "").toLowerCase().includes(term) ||
        (lead.email || "").toLowerCase().includes(term) ||
        (lead.source || "").toLowerCase().includes(term) ||
        (lead.status || "").toLowerCase().includes(term)
      );
    });
  }, [leads, search]);

  const escapeCSV = (value) =>
    `"${String(value ?? "").replace(/"/g, '""')}"`;

  const downloadCSV = (filename, rows) => {
    if (!rows.length) {
      alert("No data available to export.");
      return;
    }

    const csv = rows
      .map((row) => row.map(escapeCSV).join(","))
      .join("\n");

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
    const rows = [
      ["Name", "Email", "Source", "Status"],
      ...filteredLeads.map((lead) => [
        lead.name,
        lead.email,
        lead.source,
        lead.status,
      ]),
    ];

    downloadCSV("MarketAI_Lead_Report.csv", rows);
  };

  const exportCampaignReport = () => {
    const rows = [
      ["Campaign", "Platform", "Reach", "Engagement", "Conversions"],
      ...campaigns.map((campaign) => [
        campaign.name || campaign.campaign_name,
        campaign.platform,
        campaign.reach,
        campaign.engagement,
        campaign.conversions,
      ]),
    ];

    downloadCSV("MarketAI_Campaign_Report.csv", rows);
  };

  const exportOverview = () => {
    const rows = [
      ["MarketAI Performance Overview", "Value"],
      ["Total Leads", leadStats.total],
      ["New Leads", leadStats.newLeads],
      ["Contacted Leads", leadStats.contacted],
      ["Converted Leads", leadStats.converted],
      ["Lead Conversion Rate", `${leadStats.conversionRate.toFixed(2)}%`],
      ["Campaign Records Available", campaigns.length],
    ];

    downloadCSV("MarketAI_Overview_Report.csv", rows);
  };

  const printReport = () => {
    window.print();
  };

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "leads", label: "Lead Report" },
    { id: "campaigns", label: "Campaign Report" },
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
    <div className="min-h-screen bg-[#0b1020] p-5 text-white sm:p-8 space-y-7 print:bg-white print:text-black">
      <div className="flex flex-wrap items-start justify-between gap-4 print:hidden">
        <div>
          <p className="mb-2 text-xs font-semibold tracking-[0.2em] text-violet-400">
            PERFORMANCE CENTER
          </p>
          <h1 className="text-3xl font-bold">Reports & Exports</h1>
          <p className="mt-2 text-sm text-slate-400">
            Review your business performance and export available data.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={fetchReports}
            className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm hover:bg-white/10"
          >
            <RefreshCw size={16} />
            Refresh
          </button>

          <button
            onClick={printReport}
            className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-medium hover:bg-violet-500"
          >
            <Printer size={16} />
            Print / PDF
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
          <AlertCircle size={18} />
          {error}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          title="Total Leads"
          value={leadStats.total}
          icon={Users}
          color="text-violet-400"
        />
        <StatCard
          title="Converted Leads"
          value={leadStats.converted}
          icon={CheckCircle2}
          color="text-emerald-400"
        />
        <StatCard
          title="Conversion Rate"
          value={`${leadStats.conversionRate.toFixed(1)}%`}
          icon={TrendingUp}
          color="text-blue-400"
        />
        <StatCard
          title="Campaign Records"
          value={campaigns.length}
          icon={Megaphone}
          color="text-amber-400"
        />
      </div>

      <div className="flex flex-wrap gap-2 border-b border-white/10 pb-3 print:hidden">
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
                <p className="text-xs text-slate-400">
                  Summary generated from available database records
                </p>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <SummaryRow label="New Leads" value={leadStats.newLeads} />
              <SummaryRow label="Contacted Leads" value={leadStats.contacted} />
              <SummaryRow label="Converted Leads" value={leadStats.converted} />
              <SummaryRow
                label="Lead Conversion Rate"
                value={`${leadStats.conversionRate.toFixed(2)}%`}
              />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <ExportCard
              icon={FileSpreadsheet}
              title="Overview Report"
              description="Download lead performance summary as CSV."
              onClick={exportOverview}
            />
            <ExportCard
              icon={Users}
              title="Lead Report"
              description="Export lead names, email, source and status."
              onClick={exportLeadReport}
            />
            <ExportCard
              icon={Megaphone}
              title="Campaign Report"
              description="Export available campaign performance records."
              onClick={exportCampaignReport}
            />
          </div>
        </section>
      )}

      {activeTab === "leads" && (
        <section className="rounded-2xl border border-white/10 bg-[#141b2e] p-5">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-semibold">Lead Performance Report</h2>
              <p className="mt-1 text-xs text-slate-400">
                {filteredLeads.length} leads displayed
              </p>
            </div>

            <button
              onClick={exportLeadReport}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm hover:bg-violet-500"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>

          <div className="mb-5 flex items-center gap-3 rounded-xl border border-white/10 bg-[#0b1020] px-3">
            <Search size={17} className="text-slate-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search leads..."
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[600px] text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr>
                  <th className="p-3">Name</th>
                  <th className="p-3">Email</th>
                  <th className="p-3">Source</th>
                  <th className="p-3">Status</th>
                </tr>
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
                {filteredLeads.length === 0 && (
                  <tr>
                    <td colSpan="4" className="p-8 text-center text-slate-500">
                      No leads found.
                    </td>
                  </tr>
                )}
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
              <p className="mt-1 text-xs text-slate-400">
                {campaigns.length} campaign records available
              </p>
            </div>
            <button
              onClick={exportCampaignReport}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm hover:bg-violet-500"
            >
              <Download size={16} />
              Export CSV
            </button>
          </div>

          {campaigns.length === 0 ? (
            <div className="rounded-xl border border-dashed border-white/10 p-8 text-center">
              <Megaphone className="mx-auto mb-3 text-slate-500" size={30} />
              <p className="font-medium">No campaign records available</p>
              <p className="mt-2 text-sm text-slate-500">
                Campaign performance export will be available when campaign
                records are stored in the backend.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left text-sm">
                <thead className="text-xs text-slate-500">
                  <tr>
                    <th className="p-3">Campaign</th>
                    <th className="p-3">Platform</th>
                    <th className="p-3">Reach</th>
                    <th className="p-3">Engagement</th>
                    <th className="p-3">Conversions</th>
                  </tr>
                </thead>
                <tbody>
                  {campaigns.map((campaign, index) => (
                    <tr key={campaign.id || index} className="border-t border-white/5">
                      <td className="p-3">
                        {campaign.name || campaign.campaign_name || "—"}
                      </td>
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

      <div className="rounded-2xl border border-blue-400/10 bg-blue-400/5 p-4 text-xs leading-5 text-slate-400 print:hidden">
        <div className="mb-1 flex items-center gap-2 font-semibold text-blue-300">
          <Info size={15} />
          Report information
        </div>
        Lead statistics are calculated from your existing backend lead records.
        Campaign reports display records only if the analytics endpoint returns
        campaign data. CSV exports contain the data currently available; they
        do not create missing records.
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
      <p className="mt-2 min-h-10 text-xs leading-5 text-slate-400">
        {description}
      </p>
      <button
        onClick={onClick}
        className="mt-4 w-full rounded-xl border border-violet-500/20 bg-violet-500/10 py-2.5 text-sm font-medium text-violet-300 transition hover:bg-violet-500/20"
      >
        Download CSV
      </button>
    </div>
  );
}
