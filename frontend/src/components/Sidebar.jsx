import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, FolderKanban, Sparkles, Bot } from 'lucide-react';
import { cn } from './ui/Primitives';

const Sidebar = ({ isOpen, onClose }) => {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) return null;

  const menuItems = [
    {
      id: 'dashboard',
      path: '/dashboard',
      label: user.role === 'Manager' ? 'Team Dashboard' : 'My Reports Portal',
      icon: LayoutDashboard,
      roles: ['Manager', 'Team Member'],
    },
    {
      id: 'projects',
      path: '/projects',
      label: 'Manage Projects',
      icon: FolderKanban,
      roles: ['Manager'],
    },
  ];

  const filteredItems = menuItems.filter(item => item.roles.includes(user.role));

  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div
          id="sidebar-backdrop"
          name="sidebar-backdrop"
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden cursor-pointer"
          onClick={onClose}
        />
      )}

      <aside className={cn(
        "w-72 border-r border-slate-800/60 bg-[#0B0F17]/95 md:bg-[#0B0F17]/55 backdrop-blur-xl h-[calc(100vh-4.5rem)] flex flex-col py-6 px-4 space-y-2 shrink-0 shadow-[inset_-1px_0_0_rgba(255,255,255,0.02)] transition-transform duration-300 z-45",
        "fixed md:static top-18 bottom-0 left-0",
        isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
      )}>
        
        {/* Section Label */}
        <div className="px-4 pb-3">
          <span className="text-[10px] uppercase tracking-widest font-bold text-slate-600">Main Navigation</span>
        </div>

        {/* Nav Items */}
        <div className="space-y-1.5 flex-1">
          {filteredItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.id}
                to={item.path}
                onClick={onClose}
                className={cn(
                  'w-full flex items-center space-x-3.5 px-4 py-3.5 rounded-xl text-base font-semibold transition-all duration-250 group relative',
                  isActive
                    ? 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/25 shadow-[0_0_18px_rgba(99,102,241,0.12)]'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40 border border-transparent hover:border-slate-800/60 hover:scale-[1.02]'
                )}
              >
              {/* Active glow left-pill */}
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-7 bg-indigo-500 rounded-r-full shadow-[0_0_10px_rgba(99,102,241,0.9)]"></span>
              )}
              <Icon className={cn(
                'w-5 h-5 shrink-0 transition-all duration-250',
                isActive ? 'text-indigo-400' : 'text-slate-500 group-hover:text-slate-300 group-hover:scale-110'
              )} />
              <span className="tracking-wide">{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* ── AI ASSISTANT PROMO CARD ───────────────────────────────────────── */}
      <div className="border-t border-slate-800/50 pt-5">
        <div className="relative rounded-2xl overflow-hidden p-5 border border-indigo-500/15 bg-gradient-to-br from-indigo-500/5 to-violet-600/5 group cursor-default">
          {/* Ambient glow orbs */}
          <div className="absolute -top-8 -right-8 w-28 h-28 bg-indigo-500/10 rounded-full blur-2xl group-hover:bg-indigo-500/20 transition-all duration-500"></div>
          <div className="absolute -bottom-6 -left-6 w-24 h-24 bg-violet-600/8 rounded-full blur-xl"></div>

          {/* Content */}
          <div className="relative flex items-start space-x-3.5">
            <div className="p-2.5 rounded-xl bg-indigo-500/15 border border-indigo-500/20 shrink-0">
              <Bot className="w-5 h-5 text-indigo-400" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-slate-200 flex items-center gap-1.5">
                WorkPulse AI
                <Sparkles className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
              </span>
              <span className="text-xs text-slate-500 block leading-relaxed mt-1">
                Gemini 1.5 Flash · Live DB context · RBAC-secured
              </span>
            </div>
          </div>

          {/* Live status pill */}
          <div className="relative mt-3.5 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-50" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500 animate-emerald-glow" />
            </span>
            <span className="text-xs font-semibold text-emerald-400/80 uppercase tracking-wider">AI Online</span>
          </div>
        </div>
      </div>
    </aside>
    </>
  );
};

export default Sidebar;
