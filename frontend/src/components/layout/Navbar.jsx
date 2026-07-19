import { Moon, Sun } from "lucide-react";
import { useThemeContext } from "../../context/ThemeContext";

export default function Navbar() {
  const { darkMode, toggleTheme } = useThemeContext();

  return (
    <nav
      className={`sticky top-0 z-50 flex h-16 items-center justify-between border-b px-6 transition-colors duration-300
      ${
        darkMode
          ? "bg-zinc-900 border-zinc-800 text-white"
          : "bg-white border-gray-200 text-gray-900"
      }`}
    >
      <h1 className="text-2xl font-bold tracking-wide">
        FinTrack
      </h1>

      <button
        onClick={toggleTheme}
        className={`rounded-lg p-2 transition
        ${
          darkMode
            ? "hover:bg-zinc-800"
            : "hover:bg-gray-100"
        }`}
      >
        {darkMode ? (
          <Sun size={22} />
        ) : (
          <Moon size={22} />
        )}
      </button>
    </nav>
  );
}