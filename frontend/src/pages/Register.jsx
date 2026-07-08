import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Input, Label, Button } from '../components/ui/Primitives';
import { User as UserIcon, Mail, KeyRound, AlertCircle, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import api from '../lib/api';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roleId, setRoleId] = useState('');
  const [roles, setRoles] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  useEffect(() => {
    const fetchRoles = async () => {
      try {
        const data = await api.get('/auth/roles');
        setRoles(data);
        if (data.length > 0) {
          const memberRole = data.find(r => r.name === 'Team Member') || data[0];
          setRoleId(memberRole.id.toString());
        }
      } catch (err) {
        console.error('Failed to load roles:', err);
        setRoles([
          { id: 1, name: 'Manager' },
          { id: 2, name: 'Team Member' }
        ]);
        setRoleId('2');
      }
    };
    fetchRoles();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name || !email || !password || !roleId) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await register(name, email, password, parseInt(roleId));
    } catch (err) {
      setError(err.message || 'Registration failed. Please check inputs.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070a13] flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background glow decorations */}
      <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[130px] -z-10 animate-pulse" style={{ animationDuration: '6s' }}></div>
      <div className="absolute bottom-1/4 right-1/4 w-[500px] h-[500px] bg-violet-600/6 rounded-full blur-[160px] -z-10"></div>
      <div className="absolute top-10 right-10 w-80 h-80 bg-[#584bf7]/5 rounded-full blur-[100px] -z-10"></div>

      {/* Register Box */}
      <div className="w-full max-w-lg space-y-8 z-10 animate-slide-in-bubble">
        
        {/* Logo and Headings */}
        <div className="text-center space-y-4">
          <div className="relative w-16 h-16 mx-auto group">
            <div className="absolute inset-0 rounded-2xl bg-indigo-500/25 blur-lg group-hover:bg-indigo-500/40 transition-all duration-500"></div>
            <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-[#584bf7] flex items-center justify-center font-black text-white text-3xl shadow-[0_0_25px_rgba(88,75,247,0.45)] border border-indigo-400/30 transform group-hover:scale-105 transition-all duration-300">
              W
            </div>
          </div>
          
          <div className="space-y-2">
            <h1 className="text-4xl font-extrabold tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-white via-indigo-100 to-indigo-300">
              WorkPulse Portal
            </h1>
            <p className="text-sm font-medium tracking-wider uppercase text-slate-500 flex items-center justify-center gap-2">
              <span>Weekly Reports</span>
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse"></span>
              <span>Team Analytics</span>
            </p>
          </div>
        </div>

        {/* Signup Card */}
        <Card className="border border-slate-800/80 bg-[#121824]/60 backdrop-blur-md shadow-[0_0_60px_rgba(0,0,0,0.5)] rounded-2xl relative overflow-visible">
          <div className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent"></div>

          <CardHeader className="pb-5 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2.5">
              Sign Up
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </CardTitle>
            <CardDescription className="text-slate-400 text-sm mt-1">Register your credentials to access the workspace</CardDescription>
          </CardHeader>
          
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center space-x-3 p-4 rounded-xl border border-red-500/20 bg-red-950/20 text-red-400 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Name field */}
              <div className="space-y-2">
                <Label htmlFor="name" className={`text-sm font-semibold transition-colors duration-200 ${focusedField === 'name' ? 'text-indigo-400' : 'text-slate-400'}`}>
                  Full Name
                </Label>
                <div className={`relative rounded-xl border transition-all duration-300 ${focusedField === 'name' ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.12)]' : 'border-slate-800 bg-[#11151f]/40 hover:border-slate-700'}`}>
                  <UserIcon className={`absolute left-4 top-3.5 w-5 h-5 transition-colors duration-200 ${focusedField === 'name' ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <Input
                    id="name"
                    name="name"
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    onFocus={() => setFocusedField('name')}
                    onBlur={() => setFocusedField(null)}
                    className="pl-12 pr-4 bg-transparent border-0 focus:ring-0 focus:ring-offset-0 h-13 text-base font-medium text-slate-200 placeholder-slate-600"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Email field */}
              <div className="space-y-2">
                <Label htmlFor="email" className={`text-sm font-semibold transition-colors duration-200 ${focusedField === 'email' ? 'text-indigo-400' : 'text-slate-400'}`}>
                  Email Address
                </Label>
                <div className={`relative rounded-xl border transition-all duration-300 ${focusedField === 'email' ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.12)]' : 'border-slate-800 bg-[#11151f]/40 hover:border-slate-700'}`}>
                  <Mail className={`absolute left-4 top-3.5 w-5 h-5 transition-colors duration-200 ${focusedField === 'email' ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onFocus={() => setFocusedField('email')}
                    onBlur={() => setFocusedField(null)}
                    className="pl-12 pr-4 bg-transparent border-0 focus:ring-0 focus:ring-offset-0 h-13 text-base font-medium text-slate-200 placeholder-slate-600"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Password field */}
              <div className="space-y-2">
                <Label htmlFor="password" className={`text-sm font-semibold transition-colors duration-200 ${focusedField === 'password' ? 'text-indigo-400' : 'text-slate-400'}`}>
                  Password (min. 6 chars)
                </Label>
                <div className={`relative rounded-xl border transition-all duration-300 ${focusedField === 'password' ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.12)]' : 'border-slate-800 bg-[#11151f]/40 hover:border-slate-700'}`}>
                  <KeyRound className={`absolute left-4 top-3.5 w-5 h-5 transition-colors duration-200 ${focusedField === 'password' ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onFocus={() => setFocusedField('password')}
                    onBlur={() => setFocusedField(null)}
                    className="pl-12 pr-4 bg-transparent border-0 focus:ring-0 focus:ring-offset-0 h-13 text-base font-medium text-slate-200 placeholder-slate-600"
                    disabled={loading}
                    required
                  />
                </div>
              </div>

              {/* Assign Role field */}
              <div className="space-y-2">
                <Label htmlFor="role" className={`text-sm font-semibold transition-colors duration-200 ${focusedField === 'role' ? 'text-indigo-400' : 'text-slate-400'}`}>
                  Assign Role
                </Label>
                <div className={`relative rounded-xl border transition-all duration-300 ${focusedField === 'role' ? 'border-indigo-500 ring-2 ring-indigo-500/15 shadow-[0_0_18px_rgba(99,102,241,0.12)]' : 'border-slate-800 bg-[#11151f]/40 hover:border-slate-700'}`}>
                  <ShieldCheck className={`absolute left-4 top-3.5 w-5 h-5 transition-colors duration-200 ${focusedField === 'role' ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <select
                    id="role"
                    name="role"
                    value={roleId}
                    onChange={(e) => setRoleId(e.target.value)}
                    onFocus={() => setFocusedField('role')}
                    onBlur={() => setFocusedField(null)}
                    className="flex h-13 w-full rounded-xl border-0 bg-transparent pl-12 pr-4 text-base font-medium text-slate-200 focus:outline-none focus:ring-0 transition-all cursor-pointer select-none"
                    disabled={loading}
                    required
                  >
                    <option value="" disabled className="bg-[#121824] text-slate-500">Select role...</option>
                    {roles.map((r) => (
                      <option key={r.id} value={r.id.toString()} className="bg-[#121824] text-slate-200">
                        {r.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Submit button */}
              <Button 
                id="register-submit"
                name="register-submit"
                type="submit" 
                className="w-full h-13 mt-2 text-base font-bold bg-gradient-to-r from-indigo-600 to-indigo-850 hover:from-indigo-500 hover:to-indigo-750 text-white transition-all duration-300 hover:shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:scale-[1.01] active:scale-[0.98] border border-indigo-500/20 cursor-pointer" 
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2.5">
                    <span className="animate-dual-ring w-5 h-5" />
                    Registering...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Create Account <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Link */}
        <p className="text-center text-sm text-slate-400">
          Already have an account?{' '}
          <button
            onClick={() => navigate('/login')}
            className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline transition-all duration-200 cursor-pointer"
          >
            Sign in here
          </button>
        </p>

      </div>
    </div>
  );
};

export default Register;
