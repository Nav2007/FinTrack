import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  Wallet,
  Receipt,
  ChartPie,
  User,
  LogOut,
} from "lucide-react";

import { useThemeContext } from "../../context/ThemeContext";

const menuItems = [
  {
    title: "Dashboard",
    path: "/",
    icon: LayoutDashboard,
  },
  {
    title: "Accounts",
    path: "/accounts",
    icon: Wallet,
  },
  {
    title: "Transactions",
    path: "/transactions",
    icon: Receipt,
  },
  {
    title: "Analytics",
    path: "/analytics",
    icon: ChartPie,
  },
];

export default function Sidebar() {
  const { darkMode } = useThemeContext();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/login", { replace: true });
  };

  return (
    <aside
      className={`flex h-[calc(100vh-64px)] w-64 flex-col border-r transition-colors duration-300
      ${
        darkMode
          ? "border-zinc-800 bg-zinc-900"
          : "border-gray-200 bg-white"
      }`}
    >
      <div className="flex-1 space-y-2 p-4">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.title}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-4 py-3 transition
                ${
                  isActive
                    ? "bg-blue-600 text-white"
                    : darkMode
                    ? "text-gray-300 hover:bg-zinc-800"
                    : "text-gray-700 hover:bg-gray-100"
                }`
              }
            >
              <Icon size={20} />
              <span>{item.title}</span>
            </NavLink>
          );
        })}
      </div>

      <div className="border-t p-4 space-y-2">
        <NavLink
          to="/profile"
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-4 py-3 transition
            ${
              isActive
                ? "bg-blue-600 text-white"
                : darkMode
                ? "text-gray-300 hover:bg-zinc-800"
                : "text-gray-700 hover:bg-gray-100"
            }`
          }
        >
          <User size={20} />
          <span>Profile</span>
        </NavLink>

        <button
          onClick={handleLogout}
          className={`flex w-full items-center gap-3 rounded-lg px-4 py-3 transition
          ${
            darkMode
              ? "text-red-400 hover:bg-zinc-800"
              : "text-red-600 hover:bg-red-50"
          }`}
        >
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}