
import { Bell, Search, UserCircle } from "lucide-react";

function Navbar() {
  return (
    <header className="h-20 bg-white border-b border-slate-200 flex items-center justify-between px-8">
      
      <div>
        <h2 className="text-xl font-bold text-slate-800">
          Welcome to MarketAI
        </h2>
        <p className="text-sm text-slate-500">
          Your AI-powered sales and marketing assistant
        </p>
      </div>

      <div className="flex items-center gap-5">
        <div className="flex items-center bg-slate-100 rounded-xl px-3 py-2">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            placeholder="Search..."
            className="bg-transparent outline-none px-2 text-sm w-36"
          />
        </div>

        <button className="text-slate-500">
          <Bell size={21} />
        </button>

        <div className="flex items-center gap-2">
          <UserCircle size={30} className="text-violet-600" />
          <span className="text-sm font-medium text-slate-700">
            Admin
          </span>
        </div>
      </div>

    </header>
  );
}

export default Navbar;
