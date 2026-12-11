
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ChartBar,
  FileText,
  Settings,
  ClipboardList,
  MessageCircle,
  ChevronRight
} from "lucide-react";

function Sidebar() {
  const menu = [
    { name: "Dashboard", path: "/", icon: LayoutDashboard },
    { name: "Forecast", path: "/forecast", icon: ChartBar },
    { name: "Analytics", path: "/analytics", icon: ClipboardList },
    { name: "Reports", path: "/reports", icon: FileText },
    { name: "AI Chat", path: "/ai-chat", icon: MessageCircle },
    { name: "Settings", path: "/settings", icon: Settings }
  ];

  return (
    <aside className="w-full md:w-64 bg-white border-r border-gray-200 min-h-screen p-5">

      <div className="mb-8">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-gray-400">
          Main Menu
        </h2>
      </div>

      <nav className="space-y-2">
        {menu.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `flex items-center justify-between p-3 rounded-xl transition duration-200 ${
                  isActive
                    ? "bg-blue-50 text-blue-600 font-semibold"
                    : "text-gray-600 hover:bg-gray-50 hover:text-blue-600"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <span className="flex items-center gap-3">
                    <Icon size={20} />
                    {item.name}
                  </span>

                  {isActive && <ChevronRight size={17} />}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-10 p-4 bg-blue-50 rounded-xl">
        <h3 className="text-sm font-semibold text-blue-700">
          Predicta AI
        </h3>
        <p className="text-xs text-gray-500 mt-2">
          Get smart insights for your business.
        </p>
      </div>

    </aside>
  );
}

export default Sidebar;
