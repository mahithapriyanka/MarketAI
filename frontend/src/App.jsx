
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";

import Dashboard from "./pages/Dashboard";
import CampaignGenerator from "./pages/CampaignGenerator";
import SalesPitch from "./pages/SalesPitch";
import LeadManagement from "./pages/LeadManagement";
import LeadInsights from "./pages/LeadInsights";
import Analytics from "./pages/Analytics";
import History from "./pages/History";
import CompetitorAnalysis from "./pages/CompetitorAnalysis";
import MarketingCalendar from "./pages/MarketingCalendar";
import LeadScoring from "./pages/LeadScoring";
import CustomerSegments from "./pages/CustomerSegments";
import CampaignComparison from "./pages/CampaignComparison";
import StrategyAssistant from "./pages/StrategyAssistant";
import ROICalculator from "./pages/ROICalculator";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import HelpSupport from "./pages/HelpSupport";

function Layout() {
  return (
    <div className="min-h-screen bg-[#0B0D19] flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar />

        <Routes>
          <Route path="/" element={<Dashboard />} />

          <Route path="/campaigns" element={<CampaignGenerator />} />
          <Route path="/campaign-generator" element={<CampaignGenerator />} />

          <Route path="/sales-pitch" element={<SalesPitch />} />
          <Route path="/leads" element={<LeadManagement />} />
          <Route path="/insights" element={<LeadInsights />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/history" element={<History />} />

          <Route
            path="/competitor-analysis"
            element={<CompetitorAnalysis />}
          />

          <Route
            path="/marketing-calendar"
            element={<MarketingCalendar />}
          />

          <Route path="/lead-scoring" element={<LeadScoring />} />

          <Route
            path="/customer-segments"
            element={<CustomerSegments />}
          />

          <Route
            path="/campaign-comparison"
            element={<CampaignComparison />}
          />

          <Route path="/ai-strategy" element={<StrategyAssistant />} />
          <Route path="/roi-calculator" element={<ROICalculator />} />
          <Route path="/reports" element={<Reports />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/help-support" element={<HelpSupport />} />

          <Route
            path="*"
            element={
              <div className="p-8 text-white">
                <h1 className="text-2xl font-bold">404 - Page Not Found</h1>
                <p className="mt-2 text-slate-400">
                  The page you are looking for does not exist.
                </p>
              </div>
            }
          />
        </Routes>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  );
}
