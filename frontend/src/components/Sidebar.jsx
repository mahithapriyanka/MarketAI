
import {
  LayoutDashboard,
  Megaphone,
  Presentation,
  Users,
  Lightbulb,
  ChartNoAxesCombined,
  History,
  Settings,
  Sparkles,
  Swords,
  UserRoundSearch,
  CalendarDays,
  BrainCircuit,
  GitCompareArrows,
  Target,
  FileBarChart,
  ChevronRight,
  CircleHelp,
  Calculator,
  MessageSquare,
} from "lucide-react";

import { NavLink } from "react-router-dom";

function Sidebar() {
  const sections = [
    {
      title: "WORKSPACE",
      items: [
        { name: "Dashboard", path: "/", icon: LayoutDashboard },
        { name: "Campaign Generator", path: "/campaigns", icon: Megaphone },
        { name: "Sales Pitch", path: "/sales-pitch", icon: Presentation },
        { name: "Marketing Calendar", path: "/marketing-calendar", icon: CalendarDays },
      ],
    },
    {
      title: "CUSTOMER INTELLIGENCE",
      items: [
        { name: "Lead Management", path: "/leads", icon: Users },
        { name: "Lead Insights", path: "/insights", icon: Lightbulb },
        { name: "Lead Scoring", path: "/lead-scoring", icon: Target },
        { name: "Customer Segments", path: "/customer-segments", icon: UserRoundSearch },
      ],
    },
    {
      title: "MARKET INTELLIGENCE",
      items: [
        { name: "Competitor Analysis", path: "/competitor-analysis", icon: Swords },
        { name: "Campaign Comparison", path: "/campaign-comparison", icon: GitCompareArrows },
        { name: "AI Strategy Assistant", path: "/ai-strategy", icon: BrainCircuit },
      ],
    },
    {
      title: "PERFORMANCE",
      items: [
        { name: "Analytics", path: "/analytics", icon: ChartNoAxesCombined },
        { name: "ROI Calculator", path: "/roi-calculator", icon: Calculator },
        { name: "Reports & Exports", path: "/reports", icon: FileBarChart },
        { name: "History", path: "/history", icon: History },
      ],
    },
  ];

  return (
    <aside className="w-64 min-h-screen shrink-0 bg-[#0D1020] border-r border-white/[0.07] text-white flex flex-col px-4 py-6">

      {/* Logo */}
      <div className="flex items-center gap-3 px-2 mb-9">
        <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-violet-900/30">
          <Sparkles size={23} />
        </div>

        <div>
          <h1 className="text-xl font-bold tracking-wide">MarketAI</h1>
          <p className="text-[10px] text-slate-500 tracking-[2px] uppercase">
            Growth Intelligence
          </p>
        </div>
      </div>

      {/* Workspace */}
      <div className="px-3 mb-5">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold tracking-[2px] text-slate-500">
            WORKSPACE
          </span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-7 overflow-y-auto pr-1">
        {sections.map((section) => (
          <div key={section.title}>
            <p className="px-3 mb-3 text-[10px] font-bold tracking-[1.5px] text-slate-600">
              {section.title}
            </p>

            <div className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon;

                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === "/"}
                    className={({ isActive }) =>
                      `group flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                        isActive
                          ? "bg-gradient-to-r from-violet-600/25 to-indigo-600/10 text-violet-300 border border-violet-500/20 shadow-lg shadow-violet-950/20"
                          : "text-slate-400 hover:bg-white/[0.05] hover:text-white border border-transparent"
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            size={17}
                            className={
                              isActive
                                ? "text-violet-400"
                                : "text-slate-500 group-hover:text-violet-300"
                            }
                          />
                          <span className="text-[12px] font-medium truncate">
                            {item.name}
                          </span>
                        </div>

                        {isActive && (
                          <ChevronRight
                            size={14}
                            className="text-violet-400 shrink-0"
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom Navigation */}
      <div className="mt-6 pt-5 border-t border-white/[0.07] space-y-2">

        <NavLink
          to="/settings"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
              isActive
                ? "bg-violet-600/20 text-violet-300"
                : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
            }`
          }
        >
          <Settings size={17} />
          <span className="text-xs">Settings</span>
        </NavLink>

        <NavLink
          to="/help-support"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
              isActive
                ? "bg-violet-600/20 text-violet-300"
                : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
            }`
          }
        >
          <CircleHelp size={17} />
          <span className="text-xs">Help & Support</span>
        </NavLink>

        {/* Support Messages */}
        <NavLink
          to="/support-messages"
          className={({ isActive }) =>
            `w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition ${
              isActive
                ? "bg-violet-600/20 text-violet-300"
                : "text-slate-400 hover:text-white hover:bg-white/[0.05]"
            }`
          }
        >
          <MessageSquare size={17} />
          <span className="text-xs">Support Messages</span>
        </NavLink>

        {/* Intelligence Card */}
        <div className="mt-4 p-3 rounded-xl bg-gradient-to-br from-violet-600/15 to-indigo-600/10 border border-violet-500/15">
          <div className="flex items-center gap-2 mb-1">
            <Sparkles size={14} className="text-violet-400" />
            <span className="text-xs font-semibold text-violet-300">
              MarketAI Intelligence
            </span>
          </div>

          <p className="text-[10px] text-slate-500 leading-relaxed">
            Smarter decisions. Better campaigns. Stronger growth.
          </p>
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;
