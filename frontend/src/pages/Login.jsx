import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, Input, Label, Button } from '../components/ui/Primitives';
import { KeyRound, Mail, AlertCircle, ArrowRight, Sparkles } from 'lucide-react';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }

    setLoading(true);
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message || 'Invalid email or password');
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

      {/* Login Box */}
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

        {/* Credentials Card */}
        <Card className="border border-slate-800/80 bg-[#121824]/60 backdrop-blur-md shadow-[0_0_60px_rgba(0,0,0,0.5)] rounded-2xl relative overflow-visible">
          <div className="absolute top-0 left-8 right-8 h-[1.5px] bg-gradient-to-r from-transparent via-indigo-500/60 to-transparent"></div>
          
          <CardHeader className="pb-5 pt-6 px-8 border-b border-slate-850/40 bg-transparent">
            <CardTitle className="text-2xl font-bold text-white flex items-center gap-2.5">
              Sign In
              <Sparkles className="w-5 h-5 text-indigo-400" />
            </CardTitle>
            <CardDescription className="text-slate-400 text-sm mt-1">Enter your details to access your dashboard</CardDescription>
          </CardHeader>
          
          <CardContent className="p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {error && (
                <div className="flex items-center space-x-3 p-4 rounded-xl border border-red-500/20 bg-red-950/20 text-red-400 text-sm animate-fade-in">
                  <AlertCircle className="w-5 h-5 shrink-0" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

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
                  Password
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

              {/* Submit button */}
              <Button 
                id="login-submit"
                name="login-submit"
                type="submit" 
                className="w-full h-13 mt-2 text-base font-bold bg-gradient-to-r from-indigo-600 to-indigo-800 hover:from-indigo-500 hover:to-indigo-700 text-white transition-all duration-300 hover:shadow-[0_0_25px_rgba(99,102,241,0.45)] hover:scale-[1.01] active:scale-[0.98] border border-indigo-500/20 cursor-pointer" 
                disabled={loading}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2.5">
                    <span className="animate-dual-ring w-5 h-5" />
                    Authenticating...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Sign In <ArrowRight className="w-5 h-5" />
                  </span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer Link */}
        <p className="text-center text-sm text-slate-400">
          Don't have an account yet?{' '}
          <button
            onClick={() => navigate('/register')}
            className="text-indigo-400 hover:text-indigo-300 font-bold hover:underline transition-all duration-200 cursor-pointer"
          >
            Create profile
          </button>
        </p>
      </div>
    </div>
  );
};

export default Login;
