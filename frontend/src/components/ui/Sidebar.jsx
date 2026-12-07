
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  ChartBar,
  FileText,
  Settings,
  ClipboardList,
  MessageCircle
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
    <aside className="w-56 bg-gray-900 text-white min-h-screen p-5">
      <h2 className="text-lg font-bold mb-6">Menu</h2>

      {menu.map((item) => {
        const Icon = item.icon;

        return (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) =>
              `flex items-center gap-2 p-3 mb-3 rounded ${
                isActive ? "bg-blue-600" : "hover:bg-gray-700"
              }`
            }
          >
            <Icon size={20} />
            {item.name}
          </NavLink>
        );
      })}
    </aside>
  );
}

export default Sidebar;
