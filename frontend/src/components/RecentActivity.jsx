import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './ui/Primitives';
import { AlertOctagon, RefreshCw, CheckCircle2, AlertCircle, Calendar } from 'lucide-react';

export const RecentActivity = ({ recentActivity, blockerAlerts }) => {

  const formatRelativeTime = (isoString) => {
    const date = new Date(isoString);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.round(diffMs / 60000);
    const diffHours = Math.round(diffMs / 3600000);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  const formatDateLabel = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
      
      {/* ── 1. BLOCKER ALERTS ─────────────────────────────────────────────── */}
      <Card className="border border-red-500/25 bg-red-950/5 backdrop-blur-xl rounded-2xl hover:border-red-500/35 hover:shadow-[0_0_25px_rgba(239,68,68,0.08)] transition-all duration-300">
        <CardHeader className="pb-5 pt-6 px-8 border-b border-red-950/20 bg-transparent">
          <CardTitle className="flex items-center space-x-3 text-red-400">
            <div className="p-2 rounded-xl bg-red-500/10 border border-red-500/20">
              <AlertOctagon className="w-5 h-5 text-red-400 animate-pulse" />
            </div>
            <span className="text-xl font-bold tracking-wide">Critical Blocker Alerts</span>
          </CardTitle>
          <CardDescription className="text-red-305/60 text-sm mt-1">Active challenges blocking project milestones</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {blockerAlerts.length === 0 ? (
              <div className="py-12 text-center">
                <CheckCircle2 className="w-10 h-10 text-emerald-500/40 mx-auto mb-3" />
                <span className="text-slate-400 text-sm font-semibold block">No active blockers this week!</span>
                <span className="text-slate-550 text-xs block mt-1.5">Team is on track. ✅</span>
              </div>
            ) : (
              blockerAlerts.map((alert, index) => (
                <div
                  key={alert.taskId || index}
                  className="p-5 rounded-xl border border-red-500/15 bg-[#0B0F17]/60 flex items-start space-x-4 text-base animate-slide-in-bubble hover:border-red-500/25 transition-all duration-250"
                >
                  <div className="p-1.5 rounded-lg bg-red-500/10 border border-red-500/20 shrink-0 mt-0.5">
                    <AlertCircle className="w-4.5 h-4.5 text-red-400" />
                  </div>
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex items-center space-x-2.5 flex-wrap gap-y-1">
                      <span className="font-bold text-slate-100 text-base">{alert.userName}</span>
                      <span className="text-slate-650 text-xs font-semibold">on</span>
                      <span className="px-2 py-0.5 rounded-md bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 font-bold font-mono text-[10px] uppercase tracking-wider">
                        {alert.projectName}
                      </span>
                    </div>
                    <p className="text-slate-300 font-medium leading-relaxed text-sm">
                      "{alert.blockerDescription}"
                    </p>
                    <span className="text-xs text-slate-550 block font-semibold">
                      Reported {formatRelativeTime(alert.createdAt)}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* ── 2. RECENT ACTIVITY FEED ───────────────────────────────────────── */}
      <Card className="border-slate-800/60 bg-[#121824]/30 backdrop-blur-xl rounded-2xl hover:border-slate-700/60 hover:shadow-[0_0_25px_rgba(99,102,241,0.06)] transition-all duration-300">
        <CardHeader className="pb-5 pt-6 px-8 border-b border-slate-850 bg-transparent">
          <CardTitle className="flex items-center space-x-3 text-slate-200">
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
              <RefreshCw className="w-5 h-5 text-indigo-400" />
            </div>
            <span className="text-xl font-bold tracking-wide">Submission Activity Feed</span>
          </CardTitle>
          <CardDescription className="text-slate-450 text-sm mt-1">Live timeline of report updates across the team</CardDescription>
        </CardHeader>
        <CardContent className="p-8">
          <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
            {recentActivity.length === 0 ? (
              <div className="py-12 text-center text-slate-500 text-sm font-semibold">
                No recent activity recorded.
              </div>
            ) : (
              <div className="relative">
                {/* Vertical timeline line */}
                <div className="absolute left-[20px] top-3.5 bottom-3.5 w-px bg-gradient-to-b from-indigo-500/40 via-slate-800/60 to-transparent"></div>

                <div className="space-y-5">
                  {recentActivity.map((act, index) => (
                    <div
                      key={act.id || index}
                      className="flex items-start space-x-4 text-base animate-slide-in-bubble"
                    >
                      {/* Timeline node */}
                      <div className="relative p-1.5 rounded-full bg-[#0B0F17] border border-indigo-500/30 mt-0.5 shrink-0 z-10 shadow-[0_0_12px_rgba(99,102,241,0.2)]">
                        <CheckCircle2 className="w-4 h-4 text-indigo-400" />
                      </div>
                      
                      <div className="flex-1 min-w-0 pb-4 border-b border-slate-850/40 last:border-0 last:pb-0">
                        <div className="flex justify-between items-baseline gap-2.5">
                          <span className="font-bold text-slate-100 truncate text-base">{act.userName}</span>
                          <span className="text-xs font-semibold text-slate-500 shrink-0">{formatRelativeTime(act.createdAt)}</span>
                        </div>
                        <p className="text-slate-400 mt-1 leading-relaxed text-sm">
                          Submitted report for{' '}
                          <span className="text-indigo-400 font-semibold">{act.projectName}</span>
                        </p>
                        <div className="flex items-center space-x-2.5 text-xs text-slate-550 pt-1.5 font-semibold">
                          <span className="flex items-center space-x-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-600" />
                            <span>Week of {formatDateLabel(act.weekStart)}</span>
                          </span>
                          <span className="text-slate-700">•</span>
                          <span className={act.status === 'Late' ? 'text-red-400/80' : 'text-emerald-400/80'}>
                            {act.status}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

    </div>
  );
};
export default RecentActivity;
