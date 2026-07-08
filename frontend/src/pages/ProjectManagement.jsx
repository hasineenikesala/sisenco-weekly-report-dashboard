import React, { useState, useEffect } from 'react';
import api from '../lib/api';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Input, Textarea, Label, Button, Dialog } from '../components/ui/Primitives';
import { FolderPlus, Pencil, Trash2, LayoutGrid, AlertCircle, Sparkles } from 'lucide-react';

const ProjectManagement = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  // Form states for Create/Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProject, setEditProject] = useState(null); // null means Creating
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchProjects = async () => {
    setLoading(true);
    try {
      const data = await api.get('/projects');
      setProjects(data);
    } catch (err) {
      setError('Failed to load projects list.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreateModal = () => {
    setEditProject(null);
    setName('');
    setDescription('');
    setFormError('');
    setIsModalOpen(true);
  };

  const openEditModal = (project) => {
    setEditProject(project);
    setName(project.name);
    setDescription(project.description || '');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    
    if (name.trim().length < 2) {
      setFormError('Project name must be at least 2 characters');
      return;
    }

    setSubmitting(true);
    try {
      if (editProject) {
        // Edit flow
        const result = await api.put(`/projects/${editProject.id}`, { name, description });
        setSuccess('Project updated successfully.');
        setProjects(projects.map(p => p.id === editProject.id ? result.project : p));
      } else {
        // Create flow
        const result = await api.post('/projects', { name, description });
        setSuccess('New project created successfully.');
        setProjects([...projects, result.project]);
      }
      setIsModalOpen(false);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setFormError(err.message || 'Operation failed. Verify database connection.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this project? Any reports attached to this project will be deleted.')) {
      return;
    }
    
    try {
      await api.delete(`/projects/${id}`);
      setSuccess('Project deleted successfully.');
      setProjects(projects.filter(p => p.id !== id));
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message || 'Failed to delete project.');
      setTimeout(() => setError(''), 3000);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in pb-16">
      
      {/* ── HEADER SECTION ────────────────────────────────────────────────── */}
      <div className="flex justify-between items-center flex-wrap gap-6 border-b border-slate-850/60 pb-6">
        <div>
          <h1 className="text-4xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">Project Management</span>
            <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
          </h1>
          <p className="text-slate-405 text-base mt-2">Create and modify workspace projects & categories</p>
        </div>
        <Button 
          onClick={openCreateModal} 
          className="flex items-center space-x-2 bg-gradient-to-br from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white font-semibold transition-all duration-300 rounded-xl hover:shadow-[0_0_20px_rgba(99,102,241,0.35)] cursor-pointer hover:scale-[1.02] py-3.5 px-6 text-base"
        >
          <FolderPlus className="w-5 h-5" />
          <span>Add Project</span>
        </Button>
      </div>

      {success && (
        <div className="p-4 bg-emerald-950/20 border border-emerald-500/20 text-emerald-400 rounded-xl text-base animate-fade-in shadow-[0_0_15px_rgba(16,185,129,0.1)]">
          {success}
        </div>
      )}

      {error && (
        <div className="p-4 bg-red-955/20 border border-red-800/20 text-red-400 rounded-xl text-base animate-fade-in flex items-center space-x-3 shadow-[0_0_15px_rgba(239,68,68,0.1)]">
          <AlertCircle className="w-5.5 h-5.5" />
          <span>{error}</span>
        </div>
      )}

      {/* ── PROJECTS LIST GRID ────────────────────────────────────────────── */}
      {loading ? (
        <div className="h-64 flex items-center justify-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-indigo-500"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.length === 0 ? (
            <div className="col-span-full py-20 text-center text-slate-500 text-base border border-dashed border-slate-800 rounded-2xl">
              No projects created yet. Click "Add Project" to register one.
            </div>
          ) : (
            projects.map((project) => (
              <Card key={project.id} className="flex flex-col h-full border border-slate-800/60 bg-[#121824]/40 backdrop-blur-xl rounded-2xl shadow-[0_0_20px_rgba(99,102,241,0.04)] hover:border-indigo-500/40 hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(99,102,241,0.08)] transition-all duration-300 group">
                <CardHeader className="flex-row items-center justify-between space-y-0 pb-4 pt-6 px-8 bg-transparent border-b-0">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 group-hover:scale-110 transition-transform duration-300">
                      <LayoutGrid className="w-5.5 h-5.5" />
                    </div>
                    <CardTitle className="text-xl text-slate-100 font-bold tracking-wide">{project.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col justify-between pt-3 px-8 pb-6 bg-transparent">
                  <p className="text-sm text-slate-400 leading-relaxed line-clamp-3 mb-6 min-h-[3rem]">
                    {project.description || 'No description provided.'}
                  </p>
                  <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-850">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(project)}
                      className="flex items-center space-x-2 rounded-xl h-10 text-sm hover:border-slate-700 cursor-pointer px-4"
                    >
                      <Pencil className="w-4 h-4 text-indigo-400" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(project.id)}
                      className="flex items-center space-x-2 rounded-xl h-10 text-sm cursor-pointer px-4"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      )}

      {/* ── DIALOG MODAL FOR CREATE/EDIT ──────────────────────────────────── */}
      <Dialog
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editProject ? 'Edit Project' : 'Create Project'}
      >
        <form onSubmit={handleSubmit} className="space-y-5">
          {formError && (
            <div className="p-4 bg-red-955/20 border border-red-800/20 text-red-400 rounded-xl text-sm flex items-center space-x-2.5 shadow-[0_0_10px_rgba(239,68,68,0.1)]">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span className="font-semibold">{formError}</span>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="projectName" className="text-slate-450 text-sm font-semibold">Project/Category Name</Label>
            <Input
              id="projectName"
              placeholder="e.g. Client A, Internal Tooling"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={submitting}
              className="rounded-xl border-slate-800 bg-[#11151f]/60 h-12 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="projectDesc" className="text-slate-455 text-sm font-semibold">Description (Optional)</Label>
            <Textarea
              id="projectDesc"
              placeholder="Provide a brief summary of the work area..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={submitting}
              rows={3}
              className="rounded-xl border-slate-800 bg-[#11151f]/60 text-base focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 hover:border-slate-700 transition-all duration-300"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-5 border-t border-slate-850">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsModalOpen(false)}
              disabled={submitting}
              className="rounded-xl border-slate-800 hover:bg-[#121824] transition-all cursor-pointer h-12 px-5 text-sm font-semibold"
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={submitting}
              className="bg-gradient-to-r from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white font-semibold transition-all duration-300 rounded-xl hover:shadow-[0_0_15px_rgba(99,102,241,0.3)] cursor-pointer h-12 px-6 text-sm"
            >
              {submitting ? 'Saving...' : 'Save Project'}
            </Button>
          </div>
        </form>
      </Dialog>
    </div>
  );
};

export default ProjectManagement;
