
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

function Layout() {
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <Sidebar />

      <div className="flex-1 min-w-0">
        <Navbar />

        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/campaigns" element={<CampaignGenerator />} />
          <Route path="/sales-pitch" element={<SalesPitch />} />
          <Route path="/leads" element={<LeadManagement />} />
          <Route path="/insights" element={<LeadInsights />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/history" element={<History />} />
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
