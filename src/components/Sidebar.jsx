import React, { useEffect } from 'react';
import {
  Divide,
  History,
  LayoutDashboard,
  Minus,
  Moon,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Sparkles,
  Star,
  Sun,
  Terminal,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', Icon: LayoutDashboard, section: 'core' },
  {
    id: 'binary-search',
    label: 'Binary Search',
    Icon: Star,
    section: 'topics',
    featured: true,
  },
  { id: 'addition', label: 'Addition', Icon: Plus, section: 'topics' },
  { id: 'subtraction', label: 'Subtraction', Icon: Minus, section: 'topics' },
  { id: 'multiplication', label: 'Multiplication', Icon: X, section: 'topics' },
  { id: 'division', label: 'Division', Icon: Divide, section: 'topics' },
  { id: 'other-problems', label: 'Other Problems', Icon: Terminal, section: 'topics' },
  { id: 'history', label: 'Learning History', Icon: History, section: 'system' },
  { id: 'settings', label: 'Settings', Icon: Settings, section: 'system' },
];

export const Sidebar = React.memo(function Sidebar({
  activeTab,
  onSelectTab,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  theme,
  onToggleTheme,
  historyCount,
}) {
  useEffect(() => {
    if (!mobileOpen) return;
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        onCloseMobile();
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen, onCloseMobile]);

  const renderNavButton = (item, isMobileDrawer) => {
    const isActive = activeTab === item.id;
    const Icon = item.Icon;
    const isIconOnly = collapsed && !isMobileDrawer;

    if (item.featured) {
      return (
        <button
          key={item.id}
          type="button"
          aria-current={isActive ? 'page' : undefined}
          aria-label={isIconOnly ? `${item.label} (Primary)` : undefined}
          title={isIconOnly ? `${item.label} (Primary)` : undefined}
          onClick={() => {
            onSelectTab(item.id);
            onCloseMobile();
          }}
          className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-500/15'
              : 'border border-indigo-200/80 bg-indigo-50/70 text-indigo-900 hover:bg-indigo-100/80 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20'
          } ${isIconOnly ? 'justify-center px-2' : ''}`}
        >
          <Icon
            aria-hidden="true"
            className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
              isActive
                ? 'fill-current text-white'
                : 'fill-current text-indigo-600 dark:text-emerald-400'
            }`}
          />
          {!isIconOnly && (
            <div className="flex min-w-0 flex-1 items-center justify-between gap-1.5">
              <span className="truncate">{item.label}</span>
              <span
                className={`rounded-md px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-wider ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-indigo-600 text-white dark:bg-emerald-600'
                }`}
              >
                Primary
              </span>
            </div>
          )}
        </button>
      );
    }

    return (
      <button
        key={item.id}
        type="button"
        aria-current={isActive ? 'page' : undefined}
        aria-label={isIconOnly ? item.label : undefined}
        title={isIconOnly ? item.label : undefined}
        onClick={() => {
          onSelectTab(item.id);
          onCloseMobile();
        }}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all duration-150 ${
          isActive
            ? 'bg-slate-900 font-semibold text-white shadow-xs dark:bg-slate-800 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-500/40'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
        } ${isIconOnly ? 'justify-center px-2' : ''}`}
      >
        <Icon
          aria-hidden="true"
          className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
            isActive
              ? 'text-white dark:text-emerald-400'
              : 'text-slate-500 group-hover:text-slate-700 dark:text-slate-400 dark:group-hover:text-slate-200'
          }`}
        />
        {!isIconOnly && (
          <div className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className="truncate">{item.label}</span>
            {item.id === 'history' && historyCount > 0 && (
              <span
                className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-slate-200 text-slate-700 dark:bg-slate-800 dark:text-slate-300'
                }`}
              >
                {historyCount}
              </span>
            )}
          </div>
        )}
      </button>
    );
  };

  const sidebarContent = (isMobileDrawer = false) => {
    const isIconOnly = collapsed && !isMobileDrawer;

    return (
      <nav
        aria-label="Primary sections"
        className="flex h-full flex-col justify-between"
      >
        <div>
          {/* Brand Header */}
          <div
            className={`flex items-center border-b border-slate-200 px-3.5 py-3.5 dark:border-slate-800 ${
              isIconOnly ? 'justify-center' : 'justify-between'
            }`}
          >
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm dark:from-emerald-500 dark:to-cyan-600">
                <Sparkles className="h-4.5 w-4.5" aria-hidden="true" />
              </div>
              {!isIconOnly && (
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                    TraceTutor
                  </p>
                  <p className="truncate font-mono text-[10px] text-indigo-600 dark:text-emerald-400">
                    $ ./tracetutor-ai
                  </p>
                </div>
              )}
            </div>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            ) : (
              !collapsed && (
                <button
                  type="button"
                  onClick={onToggleCollapse}
                  aria-expanded={!collapsed}
                  aria-label="Collapse sidebar"
                  title="Collapse sidebar"
                  className="hidden rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:inline-flex"
                >
                  <PanelLeftClose className="h-4 w-4" aria-hidden="true" />
                </button>
              )
            )}
          </div>

          {/* Expand button when collapsed */}
          {!isMobileDrawer && collapsed && (
            <div className="flex justify-center border-b border-slate-100 py-2 dark:border-slate-800/70">
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-expanded={!collapsed}
                aria-label="Expand sidebar"
                title="Expand sidebar"
                className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
              >
                <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          )}

          {/* Nav Sections */}
          <div className="space-y-4 p-3">
            <div className="space-y-1">
              {!isIconOnly && (
                <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Overview
                </p>
              )}
              {NAV_ITEMS.filter((i) => i.section === 'core').map((item) =>
                renderNavButton(item, isMobileDrawer)
              )}
            </div>

            <div className="space-y-1.5">
              {!isIconOnly && (
                <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Topics
                </p>
              )}
              {NAV_ITEMS.filter((i) => i.section === 'topics').map((item) =>
                renderNavButton(item, isMobileDrawer)
              )}
            </div>

            <div className="space-y-1 border-t border-slate-100 pt-3 dark:border-slate-800">
              {!isIconOnly && (
                <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Workspace
                </p>
              )}
              {NAV_ITEMS.filter((i) => i.section === 'system').map((item) =>
                renderNavButton(item, isMobileDrawer)
              )}
            </div>
          </div>
        </div>

        {/* Sidebar Footer Theme Switcher */}
        <div className="border-t border-slate-200 p-3 dark:border-slate-800">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            title={isIconOnly ? 'Toggle Light/Dark Theme' : undefined}
            className={`flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
              isIconOnly ? 'justify-center px-2' : 'justify-between'
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {theme === 'dark' ? (
                <Sun className="h-4 w-4 text-amber-400" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4 text-indigo-600" aria-hidden="true" />
              )}
              {!isIconOnly && (
                <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
              )}
            </span>
            {!isIconOnly && (
              <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                {theme === 'dark' ? 'DARK' : 'LIGHT'}
              </span>
            )}
          </button>
        </div>
      </nav>
    );
  };

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Desktop sidebar navigation"
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#0b101b] lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation menu"
          className="fixed inset-0 z-50 flex lg:hidden"
        >
          <div
            onClick={onCloseMobile}
            aria-hidden="true"
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b101b]">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
});
