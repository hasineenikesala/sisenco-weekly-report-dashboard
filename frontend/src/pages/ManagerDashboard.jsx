import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import DashboardCharts from '../components/DashboardCharts';
import RecentActivity from '../components/RecentActivity';
import AiAssistantDrawer from '../components/AiAssistantDrawer';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Button, Input, Label, Badge } from '../components/ui/Primitives';
import { Calendar, Users, Ban, FileSpreadsheet, Bot, Sparkles, SlidersHorizontal, Trash2, ChevronRight, Layers, Clock } from 'lucide-react';

const ManagerDashboard = () => {
  // Target Analytics Week (defaults to current week's Monday)
  const [selectedWeek, setSelectedWeek] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loadingAnalytics, setLoadingAnalytics] = useState(true);
  const [analyticsError, setAnalyticsError] = useState('');

  // Detailed Reports Filter states
  const [reports, setReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(false);
  const [filterUser, setFilterUser] = useState('');
  const [filterProject, setFilterProject] = useState('');
  const [filterStart, setFilterStart] = useState('');
  const [filterEnd, setFilterEnd] = useState('');
  const [projectsList, setProjectsList] = useState([]);

  // AI Drawer state
  const [isAiOpen, setIsAiOpen] = useState(false);

  // Set default current week on load
  useEffect(() => {
    const now = new Date();
    const day = now.getDay();
    const diff = now.getDate() - day + (day === 0 ? -6 : 1); // Monday
    const monday = new Date(now.setDate(diff));
    monday.setHours(0,0,0,0);
    setSelectedWeek(monday.toISOString().split('T')[0]);
  }, []);

  const fetchAnalytics = async () => {
    if (!selectedWeek) return;
    setLoadingAnalytics(true);
    setAnalyticsError('');
    try {
      const data = await api.get(`/reports/analytics?week_start_date=${selectedWeek}`);
      setAnalytics(data);
    } catch (err) {
      console.error(err);
      setAnalyticsError('Failed to load dashboard metrics. Check DB connection.');
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const fetchFilteredReports = async () => {
    setLoadingReports(true);
    try {
      const params = new URLSearchParams();
      if (filterUser) params.append('user_id', filterUser);
      if (filterProject) params.append('project_id', filterProject);
      if (filterStart) params.append('start_date', filterStart);
      if (filterEnd) params.append('end_date', filterEnd);
      // If no custom dates are set, default to selected analytics week reports
      if (!filterStart && !filterEnd && selectedWeek) {
        params.append('week_start_date', selectedWeek);
      }

      const data = await api.get(`/reports?${params.toString()}`);
      setReports(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingReports(false);
    }
  };

  const fetchProjects = async () => {
    try {
      const data = await api.get('/projects');
      setProjectsList(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (selectedWeek) {
      fetchAnalytics();
      fetchProjects();
    }
  }, [selectedWeek]);

  useEffect(() => {
    if (selectedWeek) {
      fetchFilteredReports();
    }
  }, [selectedWeek, filterUser, filterProject, filterStart, filterEnd]);

  const clearDetailedFilters = () => {
    setFilterUser('');
    setFilterProject('');
    setFilterStart('');
    setFilterEnd('');
  };

  const formatDateLabel = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const handleDeleteReport = async (id) => {
    if (!window.confirm('Delete this report?')) return;
    try {
      await api.delete(`/reports/${id}`);
      fetchAnalytics();
      fetchFilteredReports();
    } catch (err) {
      alert('Failed to delete report: ' + err.message);
    }
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20 relative">
      
      {/* ── HEADER SECTION ────────────────────────────────────────────────── */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 border-b border-slate-850/60 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">Executive Dashboard</span>
            <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
          </h1>
          <p className="text-slate-400 text-base mt-2">Real-time team analytics, compliance, and automated insights</p>
        </div>

        <div className="flex items-center space-x-4 flex-wrap gap-y-3">
          {/* Calendar Picker Wrapper */}
          <div className="flex items-center space-x-3 bg-[#121824]/60 backdrop-blur-xl px-5 py-3 h-12 rounded-xl border border-slate-800/60 shadow-[0_0_15px_rgba(99,102,241,0.05)] hover:border-slate-700/80 transition-all duration-300">
            <Calendar className="w-5 h-5 text-indigo-400" />
            <span className="text-sm font-bold text-slate-350">View Week:</span>
            <input
              type="date"
              value={selectedWeek}
              onChange={(e) => {
                const date = new Date(e.target.value);
                const day = date.getDay();
                const diff = date.getDate() - day + (day === 0 ? -6 : 1);
                const mon = new Date(date.setDate(diff));
                setSelectedWeek(mon.toISOString().split('T')[0]);
              }}
              className="bg-transparent border-0 text-slate-100 text-sm focus:ring-0 outline-none w-32 cursor-pointer font-semibold"
            />
          </div>

          <Button
            onClick={() => setIsAiOpen(true)}
            className="flex items-center space-x-2 bg-gradient-to-br from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white font-bold shadow-lg hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] hover:scale-[1.02] active:scale-[0.98] transition-all duration-300 rounded-xl border border-indigo-500/20 cursor-pointer h-12 text-sm px-6"
          >
            <Bot className="w-5 h-5" />
            <span>AI Assistant</span>
          </Button>
        </div>
      </div>

      {analyticsError && (
        <div className="p-4.5 bg-red-950/20 border border-red-800/20 text-red-400 rounded-xl text-base shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          {analyticsError}
        </div>
      )}

      {loadingAnalytics ? (
        <div className="h-96 flex flex-col items-center justify-center gap-5">
          <div className="relative flex items-center justify-center">
            <div className="animate-dual-ring-lg w-14 h-14" />
            <div className="absolute w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/15 to-violet-600/15 border border-indigo-500/25" />
          </div>
          <div className="text-center space-y-1">
            <span className="text-slate-200 text-sm font-bold block">Loading Dashboard Metrics</span>
            <span className="text-slate-500 text-xs block">Fetching analytics for week of {selectedWeek}</span>
          </div>
        </div>
      ) : (
        analytics && (
          <>
            {/* ── KPI SUMMARY CARDS ─────────────────────────────────────────── */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* Card 1: Reports Submitted */}
              <Card className="relative overflow-hidden group hover:border-indigo-500/40 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(99,102,241,0.08)] border-slate-800/60 bg-[#121824]/40 backdrop-blur-xl rounded-2xl transition-all duration-300">
                <CardContent className="p-8 flex items-center justify-between">
                  <div className="space-y-2">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wider block">Reports Submitted</span>
                    <span className="text-4xl font-extrabold text-white tracking-tight block">
                      {analytics.summary.totalReports}
                    </span>
                    <span className="text-xs text-slate-500 block font-bold mt-1">For week starting {formatDateLabel(analytics.weekStart)}</span>
                  </div>
                  <div className="p-4.5 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                    <FileSpreadsheet className="w-7 h-7" />
                  </div>
                </CardContent>
              </Card>

              {/* Card 2: Compliance Rate */}
              <Card className="relative overflow-hidden group hover:border-emerald-500/40 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(16,185,129,0.08)] border-slate-800/60 bg-[#121824]/40 backdrop-blur-xl rounded-2xl transition-all duration-300">
                <CardContent className="p-8 flex items-center justify-between">
                  <div className="space-y-2">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wider block">Compliance Rate</span>
                    <span className="text-4xl font-extrabold text-emerald-400 tracking-tight block">
                      {analytics.summary.complianceRate}%
                    </span>
                    <span className="text-xs text-slate-500 block font-bold mt-1">Submitted reports / team member count</span>
                  </div>
                  <div className="p-4.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:scale-110 transition-transform duration-300">
                    <Users className="w-7 h-7" />
                  </div>
                </CardContent>
              </Card>

              {/* Card 3: Active Blockers */}
              <Card className={`relative overflow-hidden group hover:scale-[1.02] rounded-2xl transition-all duration-300 ${
                analytics.summary.totalBlockers > 0 
                  ? 'hover:border-red-500/40 hover:shadow-[0_0_20px_rgba(239,68,68,0.08)] border-red-500/25 bg-red-955/5' 
                  : 'hover:border-slate-700 border-slate-800/60 bg-[#121824]/40 backdrop-blur-xl'
              }`}>
                <CardContent className="p-8 flex items-center justify-between">
                  <div className="space-y-2">
                    <span className="text-sm font-bold text-slate-400 uppercase tracking-wider block">Open Blockers</span>
                    <span className={`text-4xl font-extrabold tracking-tight block ${analytics.summary.totalBlockers > 0 ? 'text-red-400' : 'text-slate-400'}`}>
                      {analytics.summary.totalBlockers}
                    </span>
                    <span className="text-xs text-slate-500 block font-bold mt-1">Critical workflow impediments</span>
                  </div>
                  <div className={`p-4.5 rounded-xl border group-hover:scale-110 transition-transform duration-300 ${
                    analytics.summary.totalBlockers > 0 ? 'bg-red-500/10 text-red-400 border-red-500/20' : 'bg-slate-800 text-slate-500 border-slate-700'
                  }`}>
                    <Ban className="w-7 h-7" />
                  </div>
                </CardContent>
              </Card>

            </div>

            {/* ── VISUAL ANALYTICS CHART PANEL ──────────────────────────────── */}
            <DashboardCharts
              completedTasksTrend={analytics.completedTasksTrend}
              submissionsBreakdown={analytics.submissionsBreakdown}
              projectDistribution={analytics.projectDistribution}
            />

            {/* ── RECENT TIMELINE & ALERTS ──────────────────────────────────── */}
            <RecentActivity
              recentActivity={analytics.recentActivity}
              blockerAlerts={analytics.blockerAlerts}
            />

            {/* ── REPORT DETAIL LOGS SEARCH SECTION ──────────────────────────── */}
            <Card className="border-slate-800/60 bg-[#121824]/30 backdrop-blur-xl rounded-2xl shadow-[0_0_25px_rgba(0,0,0,0.15)]">
              <CardHeader className="pb-5 pt-6 px-8 border-b border-slate-850/40">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
                  <div>
                    <CardTitle className="flex items-center space-x-3 text-slate-200 text-xl font-bold">
                      <SlidersHorizontal className="w-5.5 h-5.5 text-indigo-400" />
                      <span className="tracking-wide">Search Detailed Reports Logs</span>
                    </CardTitle>
                    <CardDescription className="text-slate-400 text-sm mt-1">Server-side report details log search and overview</CardDescription>
                  </div>
                  <Button 
                    id="reset-filters"
                    name="reset-filters"
                    variant="ghost" 
                    size="sm" 
                    onClick={clearDetailedFilters} 
                    className="text-sm font-semibold text-indigo-400 hover:text-indigo-300 border border-transparent hover:border-slate-800 rounded-xl cursor-pointer px-4 py-2"
                  >
                    Reset Filters
                  </Button>
                </div>

                {/* Filter Controls Row */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 mt-6 pt-6 border-t border-slate-850">
                  
                  {/* Filter by Team Member */}
                  <div className="space-y-2">
                    <Label htmlFor="userFilter" className="text-slate-400 text-sm font-semibold">Team Member</Label>
                    <select
                      id="userFilter"
                      name="user_filter"
                      value={filterUser}
                      onChange={(e) => setFilterUser(e.target.value)}
                      className="flex h-12 w-full rounded-xl border border-slate-800 bg-[#11151f]/65 px-4 py-3 text-base text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/80 transition-all cursor-pointer"
                    >
                      <option value="" className="bg-[#121824]">All Team Members</option>
                      {analytics.submissionsBreakdown.map((member) => (
                        <option key={member.userId} value={member.userId} className="bg-[#121824]">
                          {member.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Filter by Project */}
                  <div className="space-y-2">
                    <Label htmlFor="projectFilter" className="text-slate-400 text-sm font-semibold">Project Category</Label>
                    <select
                      id="projectFilter"
                      name="project_filter"
                      value={filterProject}
                      onChange={(e) => setFilterProject(e.target.value)}
                      className="flex h-12 w-full rounded-xl border border-slate-800 bg-[#11151f]/65 px-4 py-3 text-base text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/80 transition-all cursor-pointer"
                    >
                      <option value="" className="bg-[#121824]">All Projects</option>
                      {projectsList.map((p) => (
                        <option key={p.id} value={p.id} className="bg-[#121824]">
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Filter by Start Date */}
                  <div className="space-y-2">
                    <Label htmlFor="startFilter" className="text-slate-400 text-sm font-semibold">Custom Start Range</Label>
                    <Input
                      id="startFilter"
                      name="start_filter"
                      type="date"
                      value={filterStart}
                      onChange={(e) => setFilterStart(e.target.value)}
                      className="h-12 rounded-xl border-slate-800 bg-[#11151f]/65 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/80 hover:border-slate-700"
                    />
                  </div>

                  {/* Filter by End Date */}
                  <div className="space-y-2">
                    <Label htmlFor="endFilter" className="text-slate-400 text-sm font-semibold">Custom End Range</Label>
                    <Input
                      id="endFilter"
                      name="end_filter"
                      type="date"
                      value={filterEnd}
                      onChange={(e) => setFilterEnd(e.target.value)}
                      className="h-12 rounded-xl border-slate-800 bg-[#11151f]/65 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500/80 hover:border-slate-700"
                    />
                  </div>

                </div>
              </CardHeader>
              <CardContent className="p-8">
                {loadingReports ? (
                  <div className="py-16 flex flex-col items-center justify-center gap-4">
                    <div className="relative flex items-center justify-center">
                      <div className="animate-dual-ring w-10 h-10" />
                      <div className="absolute w-5 h-5 rounded-full bg-gradient-to-br from-indigo-500/15 to-violet-600/15 border border-indigo-500/25" />
                    </div>
                    <span className="text-slate-400 text-sm font-semibold">Searching reports...</span>
                  </div>
                ) : reports.length === 0 ? (
                  <div className="py-16 text-center text-slate-500 text-base border border-dashed border-slate-800 rounded-2xl">
                    No matching reports found for the selected filters.
                  </div>
                ) : (
                  <div className="space-y-6 max-h-[600px] overflow-y-auto pr-2">
                    {reports.map((report) => (
                      <div
                        key={report.id}
                        className="p-7 rounded-2xl border border-slate-850 bg-[#121824]/20 hover:border-indigo-500/30 hover:shadow-[0_0_15px_rgba(99,102,241,0.06)] hover:scale-[1.005] transition-all duration-300 space-y-5 animate-slide-in-bubble"
                      >
                        <div className="flex justify-between items-start flex-wrap gap-4">
                          <div>
                            <div className="flex items-center space-x-3">
                              <span className="font-extrabold text-slate-100 text-base tracking-wide">{report.user.name}</span>
                              <span className="text-slate-600 font-bold">•</span>
                              <span className="text-sm text-slate-400">{report.user.email}</span>
                            </div>
                            <div className="text-xs text-slate-500 mt-1.5 font-bold">
                              Submitted: {new Date(report.created_at).toLocaleString()}
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3">
                            <Badge variant="slate" className="bg-slate-800/50 text-slate-350 border-slate-700/60 text-xs px-3 py-1 font-semibold">{report.project.name}</Badge>
                            <Badge variant={report.status === 'Late' ? 'destructive' : 'success'} className="text-xs px-3 py-1 font-semibold">{report.status}</Badge>
                            <button
                              onClick={() => handleDeleteReport(report.id)}
                              className="text-slate-500 hover:text-red-400 p-2 rounded-xl hover:bg-slate-800/40 border border-transparent hover:border-slate-800 transition-all duration-200 cursor-pointer"
                              title="Delete report"
                            >
                              <Trash2 className="w-4.5 h-4.5" />
                            </button>
                          </div>
                        </div>

                        {/* Task Lists details */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5 border-t border-slate-850 text-sm">
                          {/* Completed */}
                          <div className="space-y-3">
                            <span className="font-bold text-emerald-400 flex items-center space-x-2.5 text-sm uppercase tracking-wide">
                              <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(16,185,129,0.8)] animate-pulse"></span>
                              <span>Completed Tasks</span>
                            </span>
                            <div className="space-y-2.5 pl-2">
                              {report.tasks.filter(t => t.task_type === 'Completed').map((t, idx) => (
                                <div key={t.id || idx} className="text-slate-300 pl-4 relative leading-relaxed">
                                  <span className="absolute left-0 text-indigo-400 font-bold">•</span>
                                  <span>{t.task_description}</span>
                                </div>
                              ))}
                              {report.tasks.filter(t => t.task_type === 'Completed').length === 0 && (
                                <span className="text-slate-500 italic block pl-4 text-xs font-semibold">None</span>
                              )}
                            </div>
                          </div>

                          {/* Planned */}
                          <div className="space-y-3">
                            <span className="font-bold text-indigo-400 flex items-center space-x-2.5 text-sm uppercase tracking-wide">
                              <span className="w-2 h-2 rounded-full bg-indigo-400 shadow-[0_0_8px_rgba(99,102,241,0.8)] animate-pulse"></span>
                              <span>Planned Next Week</span>
                            </span>
                            <div className="space-y-2.5 pl-2">
                              {report.tasks.filter(t => t.task_type === 'Planned').map((t, idx) => (
                                <div key={t.id || idx} className="text-slate-300 pl-4 relative leading-relaxed">
                                  <span className="absolute left-0 text-indigo-400 font-bold">•</span>
                                  <span>{t.task_description}</span>
                                </div>
                              ))}
                              {report.tasks.filter(t => t.task_type === 'Planned').length === 0 && (
                                <span className="text-slate-550 italic block pl-4 text-xs font-semibold">None</span>
                              )}
                            </div>
                          </div>

                          {/* Blockers */}
                          <div className="space-y-3">
                            <span className="font-bold text-amber-400 flex items-center space-x-2.5 text-sm uppercase tracking-wide">
                              <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.8)] animate-pulse"></span>
                              <span>Blockers</span>
                            </span>
                            <div className="space-y-2.5 pl-2">
                              {report.tasks.filter(t => t.task_type === 'Blocker').map((t, idx) => (
                                <div key={t.id || idx} className="text-slate-300 pl-4 relative leading-relaxed">
                                  <span className="absolute left-0 text-indigo-400 font-bold">•</span>
                                  <span>{t.task_description}</span>
                                </div>
                              ))}
                              {report.tasks.filter(t => t.task_type === 'Blocker').length === 0 && (
                                <span className="text-slate-500 italic block pl-4 text-xs font-semibold">None</span>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Extra metadata */}
                        {(report.hours_worked !== null || report.notes) && (
                          <div className="pt-4 border-t border-slate-850 flex flex-col gap-3 text-sm">
                            {report.hours_worked !== null && (
                              <div className="flex items-center space-x-2.5 text-slate-405">
                                <Clock className="w-5 h-5 text-indigo-400/85" />
                                <span>Logged Hours: <strong className="text-slate-200 font-extrabold">{report.hours_worked} hrs</strong></span>
                              </div>
                            )}
                            {report.notes && (
                              <div className="bg-[#0B0F17]/50 p-5 rounded-xl border border-slate-850 text-slate-400">
                                <div className="font-bold text-slate-300 text-xs uppercase tracking-wider mb-2 flex items-center gap-2">
                                  <span className="w-1.5 h-1.5 rounded-full bg-indigo-500"></span>
                                  Notes / References:
                                </div>
                                <p className="whitespace-pre-wrap leading-relaxed text-sm text-slate-350">{report.notes}</p>
                              </div>
                            )}
                          </div>
                        )}

                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </>
        )
      )}

      {/* FLOATING VIOLET CHAT BUBBLE FOR AI ASSISTANT */}
      {!isAiOpen && (
        <button
          onClick={() => setIsAiOpen(true)}
          className="fixed bottom-6 right-6 w-16 h-16 rounded-full bg-[#584bf7] hover:bg-[#4a3ce0] text-white flex items-center justify-center shadow-xl hover:shadow-2xl hover:scale-110 transition-all duration-300 z-40 border border-[#6b5ffd]/30 cursor-pointer animate-pulse-ring group"
          title="Open AI Assistant"
        >
          <Bot className="w-7 h-7 group-hover:rotate-12 transition-transform duration-300" />
          <span className="absolute -top-1 -right-1 w-4 h-4 bg-emerald-500 rounded-full border-2 border-[#090d16] animate-live-glow"></span>
        </button>
      )}

      {/* FLOATING GEMINI CHAT DRAWER */}
      <AiAssistantDrawer
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        selectedWeek={selectedWeek}
      />

    </div>
  );
};

export default ManagerDashboard;
