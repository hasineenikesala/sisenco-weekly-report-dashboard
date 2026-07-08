import React from 'react';
import { useAuth } from '../context/AuthContext';
import { LogOut, User as UserIcon, Menu } from 'lucide-react';
import { Badge } from './ui/Primitives';

const Navbar = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="h-18 border-b border-slate-800/60 bg-[#0B0F17]/85 backdrop-blur-xl sticky top-0 z-40 flex items-center justify-between px-4 sm:px-8 shadow-[0_1px_0_rgba(255,255,255,0.03),0_6px_40px_rgba(0,0,0,0.35)]">
      
      {/* ── BRAND LOGO & HAMBURGER ───────────────────────────────────────── */}
      <div className="flex items-center space-x-3 sm:space-x-4">
        {user && (
          <button
            id="mobile-sidebar-toggle"
            name="mobile-sidebar-toggle"
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent hover:border-slate-800 transition-all duration-200 block md:hidden cursor-pointer"
            title="Toggle Menu"
          >
            <Menu className="w-5.5 h-5.5" />
          </button>
        )}

        <div className="relative group">
          <div className="absolute inset-0 rounded-xl bg-indigo-500/20 blur-md group-hover:bg-indigo-500/35 transition-all duration-500"></div>
          <div className="relative w-11 h-11 rounded-xl bg-gradient-to-br from-indigo-500 to-[#584bf7] flex items-center justify-center font-extrabold text-white text-xl shadow-[0_0_20px_rgba(88,75,247,0.35)] border border-indigo-400/25">
            W
          </div>
        </div>
        <div className="leading-tight hidden sm:block">
          <span className="font-extrabold text-white tracking-widest text-base uppercase block">WorkPulse</span>
          <span className="text-slate-500 text-xs font-semibold block mt-0.5 tracking-wide">Weekly Portal & Analytics</span>
        </div>
      </div>

      {/* ── USER SECTION ─────────────────────────────────────────────────── */}
      {user && (
        <div className="flex items-center space-x-5">
          <div className="hidden sm:flex items-center space-x-3.5">
            {/* Avatar */}
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/25 to-violet-500/25 border border-indigo-500/20 flex items-center justify-center">
              <UserIcon className="w-5 h-5 text-indigo-400" />
            </div>
            {/* Name & Email */}
            <div className="text-right leading-tight">
              <span className="text-base font-bold text-slate-200 block">{user.name}</span>
              <span className="text-xs font-medium text-slate-500 block mt-0.5">{user.email}</span>
            </div>
            {/* Role badge */}
            <Badge
              variant={user.role === 'Manager' ? 'success' : 'default'}
              className="text-xs px-3 py-1 tracking-wide font-semibold"
            >
              {user.role}
            </Badge>
          </div>

          <div className="w-px h-7 bg-slate-800/80 hidden sm:block"></div>

          {/* Logout button */}
          <button
            onClick={logout}
            className="flex items-center space-x-2 px-4 py-2 rounded-xl text-sm font-semibold text-slate-400 hover:text-white hover:bg-slate-800/50 border border-transparent hover:border-slate-800 transition-all duration-200 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
            title="Log Out"
          >
            <LogOut className="w-4.5 h-4.5" />
            <span className="hidden md:inline">Sign Out</span>
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
