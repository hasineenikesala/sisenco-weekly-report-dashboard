import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Input, Textarea, Label, Button, Badge } from '../components/ui/Primitives';
import { Calendar, Plus, Trash2, Edit, AlertCircle, Clock, BookOpen, Layers, CheckCircle2, ChevronRight, Ban, Sparkles } from 'lucide-react';

const TeamMemberDashboard = () => {
  const [projects, setProjects] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form State
  const [editingReportId, setEditingReportId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [weekStart, setWeekStart] = useState('');
  const [weekEnd, setWeekEnd] = useState('');
  const [projectId, setProjectId] = useState('');
  const [hoursWorked, setHoursWorked] = useState('');
  const [notes, setNotes] = useState('');

  // Task lists state
  const [completedTasks, setCompletedTasks] = useState(['']);
  const [plannedTasks, setPlannedTasks] = useState(['']);
  const [blockers, setBlockers] = useState(['']);

  // Calculate Monday and Sunday for the selected date
  useEffect(() => {
    if (!selectedDate) return;
    const date = new Date(selectedDate);
    const day = date.getDay();
    const diff = date.getDate() - day + (day === 0 ? -6 : 1); // Adjust for Monday-start
    
    const monday = new Date(date.setDate(diff));
    monday.setHours(0,0,0,0);
    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23,59,59,999);

    setWeekStart(monday.toISOString().split('T')[0]);
    setWeekEnd(sunday.toISOString().split('T')[0]);
  }, [selectedDate]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [projectsData, reportsData] = await Promise.all([
        api.get('/projects'),
        api.get('/reports')
      ]);
      setProjects(projectsData);
      setReports(reportsData);
      if (projectsData.length > 0) {
        setProjectId(projectsData[0].id.toString());
      }
    } catch (err) {
      console.error(err);
      setError('Failed to fetch data from the server.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (projects.length === 0) {
      fetchData();
    }
  }, []);

  // List manipulators
  const handleAddTaskField = (type) => {
    if (type === 'completed') setCompletedTasks([...completedTasks, '']);
    if (type === 'planned') setPlannedTasks([...plannedTasks, '']);
    if (type === 'blocker') setBlockers([...blockers, '']);
  };

  const handleRemoveTaskField = (type, index) => {
    if (type === 'completed') {
      const updated = completedTasks.filter((_, i) => i !== index);
      setCompletedTasks(updated.length ? updated : ['']);
    }
    if (type === 'planned') {
      const updated = plannedTasks.filter((_, i) => i !== index);
      setPlannedTasks(updated.length ? updated : ['']);
    }
    if (type === 'blocker') {
      const updated = blockers.filter((_, i) => i !== index);
      setBlockers(updated.length ? updated : ['']);
    }
  };

  const handleTaskChange = (type, index, value) => {
    if (type === 'completed') {
      const updated = [...completedTasks];
      updated[index] = value;
      setCompletedTasks(updated);
    }
    if (type === 'planned') {
      const updated = [...plannedTasks];
      updated[index] = value;
      setPlannedTasks(updated);
    }
    if (type === 'blocker') {
      const updated = [...blockers];
      updated[index] = value;
      setBlockers(updated);
    }
  };

  const resetForm = () => {
    setEditingReportId(null);
    setHoursWorked('');
    setNotes('');
    setCompletedTasks(['']);
    setPlannedTasks(['']);
    setBlockers(['']);
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Filters out empty lines
    const validCompleted = completedTasks.filter(t => t.trim() !== '');
    const validPlanned = plannedTasks.filter(t => t.trim() !== '');
    const validBlockers = blockers.filter(t => t.trim() !== '');

    if (!projectId) {
      setError('Please select a project/category');
      return;
    }
    if (validCompleted.length === 0 && validPlanned.length === 0 && validBlockers.length === 0) {
      setError('You must input at least one task (Completed, Planned, or Blocker)');
      return;
    }

    const payloadTasks = [
      ...validCompleted.map(desc => ({ task_description: desc, task_type: 'Completed' })),
      ...validPlanned.map(desc => ({ task_description: desc, task_type: 'Planned' })),
      ...validBlockers.map(desc => ({ task_description: desc, task_type: 'Blocker' }))
    ];

    const payload = {
      project_id: parseInt(projectId),
      week_start_date: new Date(weekStart).toISOString(),
      week_end_date: new Date(weekEnd).toISOString(),
      hours_worked: hoursWorked ? parseInt(hoursWorked) : null,
      notes: notes.trim() || null,
      tasks: payloadTasks
    };

    setSubmitting(true);
    try {
      if (editingReportId) {
        await api.put(`/reports/${editingReportId}`, payload);
        setSuccess('Weekly report updated successfully.');
      } else {
        await api.post('/reports', payload);
        setSuccess('Weekly report submitted successfully.');
      }
      resetForm();
      // reload history
      const updatedReports = await api.get('/reports');
      setReports(updatedReports);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setSuccess(''), 4000);
    } catch (err) {
      setError(err.message || 'Failed to submit weekly report.');
    } finally {
      setSubmitting(false);
    }
  };

  const startEdit = (report) => {
    setEditingReportId(report.id);
    setSelectedDate(report.week_start_date.split('T')[0]);
    setProjectId(report.project_id.toString());
    setHoursWorked(report.hours_worked !== null ? report.hours_worked.toString() : '');
    setNotes(report.notes || '');

    const completed = report.tasks.filter(t => t.task_type === 'Completed').map(t => t.task_description);
    const planned = report.tasks.filter(t => t.task_type === 'Planned').map(t => t.task_description);
    const blk = report.tasks.filter(t => t.task_type === 'Blocker').map(t => t.task_description);

    setCompletedTasks(completed.length ? completed : ['']);
    setPlannedTasks(planned.length ? planned : ['']);
    setBlockers(blk.length ? blk : ['']);
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this weekly report?')) return;
    try {
      await api.delete(`/reports/${id}`);
      setSuccess('Report deleted successfully.');
      setReports(reports.filter(r => r.id !== id));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete report.');
    }
  };

  const formatDateLabel = (isoString) => {
    const d = new Date(isoString);
    return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
  };

  return (
    <div className="space-y-10 animate-fade-in pb-20">
      
      {/* ── HEADER ───────────────────────────────────────────────────────── */}
      {loading ? (
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6">
          <div className="relative flex items-center justify-center">
            <div className="animate-dual-ring-lg w-14 h-14" />
            <div className="absolute w-7 h-7 rounded-full bg-gradient-to-br from-indigo-500/15 to-violet-600/15 border border-indigo-500/25" />
          </div>
          <div className="text-center space-y-1.5">
            <span className="text-slate-200 text-base font-bold block">Loading Your Reports</span>
            <span className="text-slate-500 text-xs block">Fetching projects and submission history...</span>
          </div>
        </div>
      ) : (<>
      
      {/* ── HEADER ───────────────────────────────────────────────────────── */}
      <div className="border-b border-slate-850/60 pb-6">
        <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">Weekly Reports Portal</span>
          <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
        </h1>
        <p className="text-slate-400 text-base mt-2">Submit your structured reports, hours, and notes</p>
      </div>

      {success && (
        <div className="p-4.5 bg-emerald-955/20 border border-emerald-500/25 text-emerald-400 rounded-xl text-base animate-fade-in shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4.5 bg-red-955/20 border border-red-800/25 text-red-400 rounded-xl text-base flex items-center space-x-3 animate-fade-in shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          <AlertCircle className="w-6 h-6" />
          <span>{error}</span>
        </div>
      )}

      {/* ── DASHBOARD GRID ───────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* REPORT SUBMISSION FORM */}
        <div className="lg:col-span-7">
          <Card className="border-slate-800/60 bg-[#121824]/30 backdrop-blur-xl rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.15)] relative overflow-visible">
            {/* Elegant top accent line */}
            <div className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/50 to-transparent"></div>

            <CardHeader className="flex justify-between flex-row items-center pb-5 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
              <div>
                <CardTitle className="text-xl text-slate-100 font-bold">{editingReportId ? 'Edit Weekly Report' : 'Submit Weekly Report'}</CardTitle>
                <CardDescription className="text-slate-400 text-sm mt-1">All fields are standardized across the workspace</CardDescription>
              </div>
              {editingReportId && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={resetForm} 
                  className="text-xs text-indigo-400 hover:text-indigo-300 border border-transparent hover:border-slate-800/60 rounded-lg cursor-pointer px-3 py-1"
                >
                  Cancel Edit
                </Button>
              )}
            </CardHeader>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="space-y-8">
                
                {/* Dates & Projects Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  
                  {/* Select Week Date */}
                  <div className="space-y-2">
                    <Label htmlFor="datePicker" className="text-slate-400 text-sm font-semibold">Select Week Date</Label>
                    <div className="relative rounded-xl border border-slate-800 bg-[#11151f]/60 hover:border-slate-700 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all duration-300">
                      <Calendar className="absolute left-4 top-3.5 w-5 h-5 text-slate-500 pointer-events-none" />
                      <Input
                        id="datePicker"
                        name="week_start_date"
                        type="date"
                        value={selectedDate}
                        onChange={(e) => setSelectedDate(e.target.value)}
                        className="pl-12 pr-4 bg-transparent border-0 focus:ring-0 focus:ring-offset-0 text-base text-slate-200 h-12"
                        required
                      />
                    </div>
                    {weekStart && (
                      <span className="text-xs font-semibold text-slate-500 block pt-1.5 pl-1">
                        Mon: <span className="text-slate-400">{formatDateLabel(weekStart)}</span> to Sun: <span className="text-slate-400">{formatDateLabel(weekEnd)}</span>
                      </span>
                    )}
                  </div>

                  {/* Project Select */}
                  <div className="space-y-2">
                    <Label htmlFor="projectSelect" className="text-slate-400 text-sm font-semibold">Project/Category</Label>
                    <div className="relative rounded-xl border border-slate-800 bg-[#11151f]/60 hover:border-slate-700 focus-within:border-indigo-500/80 focus-within:ring-2 focus-within:ring-indigo-500/10 transition-all duration-300">
                      <select
                        id="projectSelect"
                        name="project_id"
                        value={projectId}
                        onChange={(e) => setProjectId(e.target.value)}
                        className="flex h-12 w-full bg-transparent border-0 px-4 py-3 text-base font-semibold text-slate-200 focus:outline-none focus:ring-0 transition-all cursor-pointer"
                        required
                      >
                        <option value="" disabled className="bg-[#121824] text-slate-500">Select project...</option>
                        {projects.map((p) => (
                          <option key={p.id} value={p.id.toString()} className="bg-[#121824] text-slate-200">
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* TASKS COMPLETED (Structured Array) */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-850/40">
                    <Label className="flex items-center space-x-2 text-emerald-400 font-bold text-sm tracking-wide uppercase">
                      <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                      <span>Tasks Completed</span>
                    </Label>
                    <button
                      type="button"
                      onClick={() => handleAddTaskField('completed')}
                      className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-bold transition-colors duration-250 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Task</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {completedTasks.map((task, index) => (
                      <div key={index} className="flex space-x-3 animate-slide-in-bubble">
                        <Input
                          id={`completed-task-${index}`}
                          name={`completed_task_${index}`}
                          placeholder={`Completed task item #${index + 1}...`}
                          value={task}
                          onChange={(e) => handleTaskChange('completed', index, e.target.value)}
                          className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base h-12 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskField('completed', index)}
                          className="p-3.5 rounded-xl border border-slate-805 bg-[#11151f]/40 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all duration-200 cursor-pointer hover:scale-[1.03]"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* TASKS PLANNED (Structured Array) */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-850/40">
                    <Label className="flex items-center space-x-2 text-indigo-400 font-bold text-sm tracking-wide uppercase">
                      <Clock className="w-5 h-5 text-indigo-400" />
                      <span>Tasks Planned for Next Week</span>
                    </Label>
                    <button
                      type="button"
                      onClick={() => handleAddTaskField('planned')}
                      className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-bold transition-colors duration-250 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Task</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {plannedTasks.map((task, index) => (
                      <div key={index} className="flex space-x-3 animate-slide-in-bubble">
                        <Input
                          id={`planned-task-${index}`}
                          name={`planned_task_${index}`}
                          placeholder={`Planned task item #${index + 1}...`}
                          value={task}
                          onChange={(e) => handleTaskChange('planned', index, e.target.value)}
                          className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base h-12 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskField('planned', index)}
                          className="p-3.5 rounded-xl border border-slate-805 bg-[#11151f]/40 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all duration-200 cursor-pointer hover:scale-[1.03]"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* BLOCKERS / CHALLENGES (Structured Array) */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-850/40">
                    <Label className="flex items-center space-x-2 text-amber-400 font-bold text-sm tracking-wide uppercase">
                      <Ban className="w-5 h-5 text-amber-400" />
                      <span>Blockers & Challenges</span>
                    </Label>
                    <button
                      type="button"
                      onClick={() => handleAddTaskField('blocker')}
                      className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center space-x-1 font-bold transition-colors duration-250 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add Blocker</span>
                    </button>
                  </div>
                  <div className="space-y-3">
                    {blockers.map((task, index) => (
                      <div key={index} className="flex space-x-3 animate-slide-in-bubble">
                        <Input
                          id={`blocker-${index}`}
                          name={`blocker_${index}`}
                          placeholder={`Blocker item #${index + 1}...`}
                          value={task}
                          onChange={(e) => handleTaskChange('blocker', index, e.target.value)}
                          className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base h-12 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveTaskField('blocker', index)}
                          className="p-3.5 rounded-xl border border-slate-805 bg-[#11151f]/40 text-slate-400 hover:text-red-400 hover:border-red-500/40 transition-all duration-200 cursor-pointer hover:scale-[1.03]"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hours Worked */}
                <div className="space-y-2">
                  <Label htmlFor="hoursWorked" className="text-slate-400 text-sm font-semibold">Hours Worked (Optional)</Label>
                  <Input
                    id="hoursWorked"
                    name="hours_worked"
                    type="number"
                    min="0"
                    placeholder="e.g. 40"
                    value={hoursWorked}
                    onChange={(e) => setHoursWorked(e.target.value)}
                    className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base h-12 focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
                  />
                </div>

                {/* Notes */}
                <div className="space-y-2">
                  <Label htmlFor="notes" className="text-slate-400 text-sm font-semibold">Optional Notes / Links (Markdown support)</Label>
                  <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Add hyperlinks, documentation references, or markdown text details..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={4}
                    className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
                  />
                </div>

                {/* Footer buttons */}
                <div className="pt-6 border-t border-slate-850 flex justify-end space-x-4">
                  <Button 
                    id="reset-report"
                    name="reset-report"
                    type="button" 
                    variant="outline" 
                    onClick={resetForm} 
                    disabled={submitting} 
                    className="rounded-xl border-slate-800 hover:bg-[#121824] transition-all cursor-pointer hover:scale-[1.02] active:scale-[0.98] h-12 text-sm font-semibold px-5"
                  >
                    Reset Form
                  </Button>
                  <Button 
                    id="submit-report"
                    name="submit-report"
                    type="submit" 
                    disabled={submitting} 
                    className="bg-gradient-to-r from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white font-semibold transition-all duration-300 rounded-xl hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] cursor-pointer hover:scale-[1.02] active:scale-[0.98] h-12 text-sm font-bold px-6 min-w-[160px]"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2.5">
                        <span className="animate-dual-ring w-4 h-4" style={{ borderWidth: '2px' }} />
                        <span>{editingReportId ? 'Updating...' : 'Submitting...'}</span>
                      </span>
                    ) : (
                      editingReportId ? 'Update Report' : 'Submit Report'
                    )}
                  </Button>
                </div>

              </form>
            </CardContent>
          </Card>
        </div>

        {/* REPORT SUBMISSION HISTORY */}
        <div className="lg:col-span-5 space-y-8">
          <h2 className="text-xl font-semibold text-slate-200 flex items-center space-x-3">
            <BookOpen className="w-5.5 h-5.5 text-indigo-400" />
            <span className="tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-200">Chronological History</span>
          </h2>

          {reports.length === 0 ? (
            <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-sm">
              No reports submitted yet. Create one on the left.
            </div>
          ) : (
            <div className="space-y-5 max-h-[950px] overflow-y-auto pr-2">
              {reports.map((report) => (
                <Card 
                  key={report.id} 
                  className="border border-slate-800/60 bg-[#121824]/30 hover:bg-[#121824]/50 hover:border-indigo-500/25 hover:shadow-[0_0_15px_rgba(99,102,241,0.04)] hover:scale-[1.01] transition-all duration-300 rounded-2xl"
                >
                  <div className="p-7 space-y-5">
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="font-extrabold text-white text-base tracking-wide">{report.project.name}</div>
                        <div className="text-xs font-bold text-slate-550 mt-1.5">
                          {formatDateLabel(report.week_start_date)} - {formatDateLabel(report.week_end_date)}
                        </div>
                      </div>
                      <Badge variant={report.status === 'Late' ? 'destructive' : 'success'} className="text-xs font-semibold px-2 py-0.5">
                        {report.status}
                      </Badge>
                    </div>

                    {/* Brief stats */}
                    <div className="flex items-center text-xs text-slate-400 space-x-5 bg-[#0B0F17]/50 p-3 rounded-xl border border-slate-850/50 shadow-inner">
                      <span className="flex items-center space-x-2">
                        <Layers className="w-4 h-4 text-indigo-400" />
                        <span className="font-bold text-slate-350">{report.tasks.length} tasks</span>
                      </span>
                      {report.hours_worked !== null && (
                        <span className="flex items-center space-x-2">
                          <Clock className="w-4 h-4 text-emerald-400 animate-pulse" />
                          <span className="font-bold text-slate-350">{report.hours_worked} hrs</span>
                        </span>
                      )}
                    </div>

                    {/* Brief Task Preview */}
                    <div className="space-y-3.5 text-sm">
                      {report.tasks.slice(0, 3).map((t, idx) => (
                        <div key={t.id || idx} className="flex items-start space-x-2 text-slate-300">
                          <ChevronRight className="w-4.5 h-4.5 text-indigo-500/80 shrink-0 mt-0.5" />
                          <span className="line-clamp-2 leading-relaxed text-sm text-slate-350">{t.task_description}</span>
                          <span className={`text-[9px] tracking-wider px-2 py-0.5 rounded uppercase font-bold border select-none shrink-0 ${
                            t.task_type === 'Completed' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                            t.task_type === 'Planned' ? 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' :
                            'bg-amber-500/10 text-amber-400 border-amber-500/20'
                          }`}>
                            {t.task_type}
                          </span>
                        </div>
                      ))}
                      {report.tasks.length > 3 && (
                        <span className="text-xs text-slate-550 block pt-1.5 pl-6 font-bold">
                          + {report.tasks.length - 3} more items
                        </span>
                      )}
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-4.5 border-t border-slate-850/50">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(report)}
                        className="h-10 text-xs py-2 px-4 flex items-center space-x-2 rounded-xl border-slate-800 hover:border-slate-700 cursor-pointer"
                      >
                        <Edit className="w-4 h-4 text-indigo-400" />
                        <span>Edit</span>
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(report.id)}
                        className="h-10 text-xs py-2 px-4 flex items-center space-x-2 rounded-xl cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                        <span>Delete</span>
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
      </>
      )}
    </div>
  );
};

export default TeamMemberDashboard;
