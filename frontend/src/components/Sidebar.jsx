
import {
  LayoutDashboard,
  Megaphone,
  Presentation,
  Users,
  Lightbulb,
  ChartNoAxesCombined,
  History,
  Settings,
  Sparkles
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const menuItems = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Campaign Generator", path: "/campaigns", icon: Megaphone },
    { name: "Sales Pitch", path: "/sales-pitch", icon: Presentation },
    { name: "Lead Management", path: "/leads", icon: Users },
    { name: "Lead Insights", path: "/insights", icon: Lightbulb },
    { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
    { name: "History", path: "/history", icon: History },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-950 text-white p-5">
      <div className="flex items-center gap-3 mb-10">
        <div className="bg-violet-600 p-2 rounded-xl">
          <Sparkles size={24} />
        </div>
        <div>
          <h1 className="text-lg font-bold">MarketAI</h1>
          <p className="text-xs text-slate-400">Sales & Marketing</p>
        </div>
      </div>

      <p className="text-xs text-slate-500 uppercase mb-4">
        Main Menu
      </p>

      <nav className="space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 p-3 rounded-xl transition ${
                  isActive
                    ? "bg-violet-600 text-white"
                    : "text-slate-400 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              <span className="text-sm">{item.name}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-10 border-t border-slate-800 pt-5">
        <button className="flex items-center gap-3 text-slate-400 hover:text-white">
          <Settings size={19} />
          <span className="text-sm">Settings</span>
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
