import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import Sidebar from "./Sidebar.jsx";
import DashboardNavbar from "./DashboardNavbar.jsx";
import GlobalSearch from "../ui/GlobalSearch.jsx";
import useWorkspaceScrollReveal from "../../hooks/useWorkspaceScrollReveal.js";

const COLLAPSE_STORAGE_KEY = "repolens-sidebar-collapsed";

export default function DashboardLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const mainRef = useRef(null);
  const { pathname } = useLocation();
  useWorkspaceScrollReveal(mainRef, pathname);
  const [collapsed, setCollapsed] = useState(() => {
    try {
      return localStorage.getItem(COLLAPSE_STORAGE_KEY) === "true";
    } catch {
      return false;
    }
  });
  const navigate = useNavigate();

  const handleToggleCollapse = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COLLAPSE_STORAGE_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  // Global keyboard shortcuts (Cmd/Ctrl+K, G+D, G+R, G+A)
  useEffect(() => {
    let keySeq = [];
    let timeout;

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
        return;
      }

      const tag = e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target.isContentEditable) {
        return;
      }

      keySeq.push(e.key.toLowerCase());
      if (timeout) clearTimeout(timeout);

      const seqStr = keySeq.join("");
      if (seqStr === "gd") {
        navigate("/dashboard");
        keySeq = [];
      } else if (seqStr === "gr") {
        navigate("/repositories");
        keySeq = [];
      } else if (seqStr === "ga") {
        navigate("/analysis");
        keySeq = [];
      } else {
        timeout = setTimeout(() => {
          keySeq = [];
        }, 500);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      if (timeout) clearTimeout(timeout);
    };
  }, [navigate]);

  return (
    <div className="flex h-screen overflow-hidden bg-[var(--bg-app)] text-[var(--text-primary)] relative">
      {/* Subtle Signal & Structure coordinate dot-matrix backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-dot-matrix opacity-70" />

      <Sidebar
        isOpen={sidebarOpen}
        setIsOpen={setSidebarOpen}
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        onSearchOpen={() => setSearchOpen(true)}
      />

      <GlobalSearch isOpen={searchOpen} onClose={() => setSearchOpen(false)} />

      <div
        className={`flex-1 flex flex-col min-w-0 relative z-10 transition-[padding-left] duration-[var(--transition-base)] ${
          collapsed ? "md:pl-[var(--sidebar-collapsed-width)]" : "md:pl-[var(--sidebar-width)]"
        }`}
      >
        <DashboardNavbar
          toggleSidebar={() => setSidebarOpen((o) => !o)}
          onSearchOpen={() => setSearchOpen(true)}
        />
        <main ref={mainRef} className="flex-1 overflow-auto p-3 sm:p-5 md:p-6 custom-scrollbar">
          <div className="max-w-[1360px] mx-auto w-full">{children}</div>
        </main>
      </div>
    </div>
  );
}
