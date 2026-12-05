import React from 'react';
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
    cmd: './trace-bs',
  },
  { id: 'addition', label: 'Addition', Icon: Plus, section: 'topics', cmd: './add' },
  { id: 'subtraction', label: 'Subtraction', Icon: Minus, section: 'topics', cmd: './sub' },
  { id: 'multiplication', label: 'Multiplication', Icon: X, section: 'topics', cmd: './mul' },
  { id: 'division', label: 'Division', Icon: Divide, section: 'topics', cmd: './div' },
  {
    id: 'other-problems',
    label: 'Other Problems',
    Icon: Terminal,
    section: 'topics',
    cmd: './solve',
  },
  { id: 'history', label: 'Learning History', Icon: History, section: 'system' },
  { id: 'settings', label: 'Settings', Icon: Settings, section: 'system' },
];

export function Sidebar({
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
  const renderNavButton = (item) => {
    const isActive = activeTab === item.id;
    const Icon = item.Icon;

    if (item.featured) {
      return (
        <button
          key={item.id}
          type="button"
          title={collapsed ? `${item.label} (Primary)` : undefined}
          onClick={() => {
            onSelectTab(item.id);
            onCloseMobile();
          }}
          className={`group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold transition-all duration-200 ${
            isActive
              ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20 dark:from-emerald-600 dark:to-teal-600 dark:shadow-emerald-500/15'
              : 'border border-indigo-200/80 bg-indigo-50/70 text-indigo-900 hover:bg-indigo-100/80 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-200 dark:hover:bg-emerald-500/20'
          } ${collapsed ? 'justify-center px-2' : ''}`}
        >
          <Icon
            className={`h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110 ${
              isActive ? 'fill-current text-white' : 'fill-current text-indigo-600 dark:text-emerald-400'
            }`}
          />
          {!collapsed && (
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
        title={collapsed ? item.label : undefined}
        onClick={() => {
          onSelectTab(item.id);
          onCloseMobile();
        }}
        className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-medium transition-all duration-150 ${
          isActive
            ? 'bg-slate-900 font-semibold text-white shadow-xs dark:bg-slate-800 dark:text-emerald-300 dark:ring-1 dark:ring-emerald-500/40'
            : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800/70 dark:hover:text-slate-100'
        } ${collapsed ? 'justify-center px-2' : ''}`}
      >
        <Icon
          className={`h-4 w-4 shrink-0 transition-transform duration-150 group-hover:scale-105 ${
            isActive
              ? 'text-white dark:text-emerald-400'
              : 'text-slate-400 group-hover:text-slate-700 dark:text-slate-500 dark:group-hover:text-slate-200'
          }`}
        />
        {!collapsed && (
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

  const sidebarContent = (isMobileDrawer = false) => (
    <div className="flex h-full flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div
          className={`flex items-center border-b border-slate-200 px-3.5 py-3.5 dark:border-slate-800 ${
            collapsed && !isMobileDrawer ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center gap-2.5 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-sm dark:from-emerald-500 dark:to-cyan-600">
              <Sparkles className="h-4.5 w-4.5" />
            </div>
            {(!collapsed || isMobileDrawer) && (
              <div className="min-w-0">
                <p className="truncate text-sm font-bold tracking-tight text-slate-900 dark:text-white">
                  PromptWar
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
              <X className="h-4 w-4" />
            </button>
          ) : (
            !collapsed && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200 lg:inline-flex"
              >
                <PanelLeftClose className="h-4 w-4" />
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
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            >
              <PanelLeftOpen className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Nav Sections */}
        <div className="space-y-4 p-3">
          <div className="space-y-1">
            {(!collapsed || isMobileDrawer) && (
              <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Overview
              </p>
            )}
            {NAV_ITEMS.filter((i) => i.section === 'core').map(renderNavButton)}
          </div>

          <div className="space-y-1.5">
            {(!collapsed || isMobileDrawer) && (
              <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Topics
              </p>
            )}
            {NAV_ITEMS.filter((i) => i.section === 'topics').map(renderNavButton)}
          </div>

          <div className="space-y-1 border-t border-slate-100 pt-3 dark:border-slate-800">
            {(!collapsed || isMobileDrawer) && (
              <p className="px-2 pb-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                Workspace
              </p>
            )}
            {NAV_ITEMS.filter((i) => i.section === 'system').map(renderNavButton)}
          </div>
        </div>
      </div>

      {/* Sidebar Footer Theme Switcher */}
      <div className="border-t border-slate-200 p-3 dark:border-slate-800">
        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          title={collapsed && !isMobileDrawer ? 'Toggle Light/Dark Theme' : undefined}
          className={`flex w-full items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${
            collapsed && !isMobileDrawer ? 'justify-center px-2' : 'justify-between'
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {theme === 'dark' ? (
              <Sun className="h-4 w-4 text-amber-400" />
            ) : (
              <Moon className="h-4 w-4 text-indigo-600" />
            )}
            {(!collapsed || isMobileDrawer) && (
              <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
            )}
          </span>
          {(!collapsed || isMobileDrawer) && (
            <span className="rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-400">
              {theme === 'dark' ? 'DARK' : 'LIGHT'}
            </span>
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Collapsible Sidebar */}
      <aside
        aria-label="Primary Sidebar"
        className={`hidden shrink-0 border-r border-slate-200 bg-white transition-all duration-200 dark:border-slate-800 dark:bg-[#0b101b] lg:sticky lg:top-0 lg:block lg:h-screen lg:overflow-y-auto ${
          collapsed ? 'w-[74px]' : 'w-64'
        }`}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs transition-opacity"
          />
          <aside className="relative z-10 flex h-full w-72 max-w-[85vw] flex-col border-r border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#0b101b]">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
