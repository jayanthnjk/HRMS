import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, AlertCircle, Shield, Stethoscope, Heart, Users, FlaskConical, Activity, ArrowRight, Sparkles, Calendar, FileText, TrendingUp, Clock, Pill, Radio, Briefcase, IndianRupee, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, isAuthenticated } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [focusedInput, setFocusedInput] = useState<string | null>(null);

  const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/';

  useEffect(() => { setMounted(true); }, []);
  useEffect(() => { if (isAuthenticated) navigate(from, { replace: true }); }, [isAuthenticated, navigate, from]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const success = await login({ email, password, rememberMe });
    setLoading(false);
    if (!success) setError('Invalid email or password');
  };

  const roles = [
    { role: 'Admin', email: 'admin@hospital.com', password: 'Admin@123', icon: Shield, gradient: 'from-violet-500 to-purple-600', bg: 'bg-violet-50', border: 'border-violet-200', text: 'text-violet-600' },
    { role: 'Doctor', email: 'doctor@hospital.com', password: 'Doctor@123', icon: Stethoscope, gradient: 'from-cyan-500 to-teal-600', bg: 'bg-cyan-50', border: 'border-cyan-200', text: 'text-cyan-600' },
    { role: 'Nurse', email: 'nurse@hospital.com', password: 'Nurse@123', icon: Heart, gradient: 'from-rose-500 to-pink-600', bg: 'bg-rose-50', border: 'border-rose-200', text: 'text-rose-600' },
    { role: 'Reception', email: 'reception@hospital.com', password: 'Reception@123', icon: Users, gradient: 'from-amber-500 to-orange-600', bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-600' },
    { role: 'Lab Tech', email: 'lab@hospital.com', password: 'Lab@1234', icon: FlaskConical, gradient: 'from-emerald-500 to-green-600', bg: 'bg-emerald-50', border: 'border-emerald-200', text: 'text-emerald-600' },
    { role: 'Pharmacy', email: 'pharmacy@hospital.com', password: 'Pharmacy@123', icon: Pill, gradient: 'from-blue-500 to-indigo-600', bg: 'bg-blue-50', border: 'border-blue-200', text: 'text-blue-600' },
    { role: 'Radiology', email: 'radiology@hospital.com', password: 'Radiology@123', icon: Radio, gradient: 'from-sky-500 to-cyan-600', bg: 'bg-sky-50', border: 'border-sky-200', text: 'text-sky-600' },
    { role: 'HR', email: 'hr@hospital.com', password: 'HR@12345', icon: Briefcase, gradient: 'from-orange-500 to-red-500', bg: 'bg-orange-50', border: 'border-orange-200', text: 'text-orange-600' },
    { role: 'Finance', email: 'finance@hospital.com', password: 'Finance@123', icon: IndianRupee, gradient: 'from-green-500 to-emerald-600', bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-600' },
    { role: 'Patient', email: 'patient@example.com', password: 'Patient@123', icon: User, gradient: 'from-teal-500 to-cyan-600', bg: 'bg-teal-50', border: 'border-teal-200', text: 'text-teal-600' },
  ];

  const features = [
    { icon: Calendar, title: 'Smart Scheduling', desc: 'AI-powered appointment management', gradient: 'from-cyan-500 to-teal-500' },
    { icon: FileText, title: 'Digital Records', desc: 'Secure patient data management', gradient: 'from-violet-500 to-purple-500' },
    { icon: TrendingUp, title: 'Analytics', desc: 'Real-time insights & reports', gradient: 'from-emerald-500 to-green-500' },
    { icon: Clock, title: '24/7 Support', desc: 'Round-the-clock assistance', gradient: 'from-amber-500 to-orange-500' },
  ];

  const stats = [
    { value: '2M+', label: 'Patients Served' },
    { value: '500+', label: 'Partner Hospitals' },
    { value: '99.9%', label: 'System Uptime' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-cyan-50/30 relative overflow-hidden">
      {/* Animated circles background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {/* Large animated circles */}
        <div className="absolute -top-40 -right-40 w-[500px] h-[500px] rounded-full border-2 border-cyan-500/50 animate-circle-1" />
        <div className="absolute -top-20 -right-20 w-[400px] h-[400px] rounded-full border-2 border-teal-500/40 animate-circle-2" />
        <div className="absolute top-10 right-10 w-[300px] h-[300px] rounded-full bg-gradient-to-br from-cyan-400/30 to-teal-400/30 animate-circle-3" />
        
        <div className="absolute -bottom-40 -left-40 w-[500px] h-[500px] rounded-full border-2 border-violet-500/40 animate-circle-4" />
        <div className="absolute -bottom-20 -left-20 w-[400px] h-[400px] rounded-full border-2 border-purple-500/35 animate-circle-5" />
        <div className="absolute bottom-10 left-10 w-[300px] h-[300px] rounded-full bg-gradient-to-br from-violet-400/25 to-purple-400/25 animate-circle-6" />

        {/* Medium floating circles */}
        <div className="absolute top-1/4 left-1/4 w-32 h-32 rounded-full border-2 border-cyan-500/40 animate-float-1" />
        <div className="absolute top-1/3 right-1/3 w-24 h-24 rounded-full bg-teal-400/35 animate-float-2" />
        <div className="absolute bottom-1/4 right-1/4 w-28 h-28 rounded-full border-2 border-emerald-500/40 animate-float-3" />
        <div className="absolute bottom-1/3 left-1/3 w-20 h-20 rounded-full bg-amber-400/35 animate-float-4" />

        {/* Small floating dots */}
        <div className="absolute top-20 left-1/4 w-4 h-4 rounded-full bg-cyan-500/60 animate-dot-1" />
        <div className="absolute top-1/3 right-20 w-3 h-3 rounded-full bg-teal-500/70 animate-dot-2" />
        <div className="absolute bottom-1/4 left-20 w-5 h-5 rounded-full bg-violet-500/60 animate-dot-3" />
        <div className="absolute bottom-20 right-1/4 w-3 h-3 rounded-full bg-emerald-500/70 animate-dot-4" />
        <div className="absolute top-1/2 left-10 w-2 h-2 rounded-full bg-amber-500/80 animate-dot-5" />
        <div className="absolute top-1/2 right-10 w-4 h-4 rounded-full bg-rose-500/60 animate-dot-6" />

        {/* Dot grid pattern */}
        <div 
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, rgb(0 0 0) 1px, transparent 0)`,
            backgroundSize: '32px 32px',
          }}
        />
      </div>

      {/* Main container - centered layout */}
      <div className="relative min-h-screen flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className={`w-full max-w-6xl flex flex-col lg:flex-row items-center justify-center gap-8 lg:gap-12 xl:gap-16 transition-all duration-1000 ${mounted ? 'opacity-100' : 'opacity-0'}`}>
          
          {/* Left Panel - Branding & Features */}
          <div className={`flex-1 w-full max-w-xl transition-all duration-700 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Left Card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden p-6 sm:p-8">
              {/* Logo */}
              <div className="flex items-center justify-center gap-4 mb-8">
                <div className="relative group">
                  <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
                  <div className="relative w-14 h-14 bg-gradient-to-br from-cyan-500 to-teal-600 rounded-2xl flex items-center justify-center shadow-xl shadow-cyan-500/25">
                    <Activity className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div>
                  <h1 className="text-2xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent">MediCare Pro</h1>
                  <p className="text-cyan-600 text-sm font-medium">Healthcare Platform</p>
                </div>
              </div>

              {/* Badge */}
              <div className="text-center mb-6">
                <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-cyan-50 to-teal-50 border border-cyan-200 rounded-full">
                  <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
                  <span className="text-cyan-700 text-sm font-semibold">Next-Gen Hospital Management</span>
                </div>
              </div>

              {/* Heading */}
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-800 leading-tight mb-4 text-center">
                Streamline Your
                <span className="block bg-gradient-to-r from-cyan-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent">
                  Healthcare Operations
                </span>
              </h2>

              <p className="text-base text-slate-500 leading-relaxed mb-8 text-center">
                Transform patient care with our comprehensive platform. Manage appointments, 
                track records, and optimize workflows—all in one place.
              </p>

              {/* Features Grid */}
              <div className="grid grid-cols-2 gap-3 mb-8">
                {features.map((feature, i) => (
                  <div 
                    key={i}
                    className={`group p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:shadow-lg hover:shadow-cyan-500/10 hover:border-cyan-200 transition-all duration-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
                    style={{ transitionDelay: `${200 + i * 100}ms` }}
                  >
                    <div className={`w-11 h-11 bg-gradient-to-br ${feature.gradient} rounded-xl flex items-center justify-center mb-3 shadow-lg group-hover:scale-110 transition-transform mx-auto`}>
                      <feature.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="text-sm font-bold text-slate-800 mb-1 text-center">{feature.title}</div>
                    <div className="text-xs text-slate-500 text-center">{feature.desc}</div>
                  </div>
                ))}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-center gap-8 pt-6 border-t border-slate-200">
                {stats.map((stat, i) => (
                  <div key={i} className="text-center">
                    <div className="text-2xl font-bold bg-gradient-to-r from-cyan-600 to-teal-600 bg-clip-text text-transparent">{stat.value}</div>
                    <div className="text-xs text-slate-400 font-medium">{stat.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Panel - Login Form */}
          <div className={`w-full max-w-md flex-shrink-0 transition-all duration-700 delay-300 ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'}`}>
            {/* Login Card */}
            <div className="bg-white/90 backdrop-blur-sm rounded-3xl shadow-2xl shadow-slate-200/60 border border-slate-100 overflow-hidden">
              {/* Top gradient accent */}
              <div className="h-1.5 bg-gradient-to-r from-cyan-500 via-teal-500 to-cyan-500" />
              
              <div className="p-6 sm:p-8">
                {/* Header */}
                <div className="text-center mb-8">
                  <h3 className="text-2xl font-bold text-slate-800 mb-2">Welcome Back</h3>
                  <p className="text-slate-500">Sign in to access your dashboard</p>
                </div>

                {/* Error message */}
                {error && (
                  <div className="mb-6 p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-center gap-3 animate-[shake_0.5s_ease-in-out]">
                    <div className="w-10 h-10 bg-rose-100 rounded-xl flex items-center justify-center flex-shrink-0">
                      <AlertCircle className="w-5 h-5 text-rose-500" />
                    </div>
                    <div>
                      <p className="text-rose-700 font-semibold text-sm">Authentication Failed</p>
                      <p className="text-rose-600 text-xs">{error}</p>
                    </div>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Email Address</label>
                    <div className={`relative rounded-xl transition-all duration-300 ${focusedInput === 'email' ? 'ring-2 ring-cyan-500/20' : ''}`}>
                      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${focusedInput === 'email' ? 'text-cyan-500' : 'text-slate-400'}`}>
                        <Mail className="w-5 h-5" />
                      </div>
                      <input
                        type="email"
                        value={email}
                        onChange={e => setEmail(e.target.value)}
                        onFocus={() => setFocusedInput('email')}
                        onBlur={() => setFocusedInput(null)}
                        required
                        className="w-full pl-12 pr-4 py-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-cyan-500 transition-all"
                        placeholder="name@hospital.com"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-700 mb-2">Password</label>
                    <div className={`relative rounded-xl transition-all duration-300 ${focusedInput === 'password' ? 'ring-2 ring-cyan-500/20' : ''}`}>
                      <div className={`absolute left-4 top-1/2 -translate-y-1/2 transition-colors ${focusedInput === 'password' ? 'text-cyan-500' : 'text-slate-400'}`}>
                        <Lock className="w-5 h-5" />
                      </div>
                      <input
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={e => setPassword(e.target.value)}
                        onFocus={() => setFocusedInput('password')}
                        onBlur={() => setFocusedInput(null)}
                        required
                        className="w-full pl-12 pr-12 py-4 bg-slate-50 border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-cyan-500 transition-all"
                        placeholder="Enter your password"
                      />
                      <button 
                        type="button" 
                        onClick={() => setShowPassword(!showPassword)} 
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-cyan-500 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-3 cursor-pointer group">
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-all ${rememberMe ? 'bg-cyan-500 border-cyan-500' : 'border-slate-300 group-hover:border-cyan-400'}`}>
                        {rememberMe && <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>}
                      </div>
                      <input type="checkbox" checked={rememberMe} onChange={e => setRememberMe(e.target.checked)} className="sr-only" />
                      <span className="text-slate-600 text-sm">Remember me</span>
                    </label>
                    <button type="button" className="text-cyan-600 hover:text-cyan-700 text-sm font-semibold transition-colors">
                      Forgot password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="relative w-full group overflow-hidden rounded-xl"
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-cyan-500 to-teal-500 group-hover:from-cyan-600 group-hover:to-teal-600 transition-all" />
                    <div className="relative py-4 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/30">
                      {loading ? (
                        <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <>
                          Sign In
                          <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                        </>
                      )}
                    </div>
                  </button>
                </form>

                {/* Demo access */}
                <div className="mt-8">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                    <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider">Quick Demo</span>
                    <div className="flex-1 h-px bg-gradient-to-r from-transparent via-slate-200 to-transparent" />
                  </div>

                  {/* Scrollable cascade container */}
                  <div className="relative">
                    {/* Fade indicators */}
                    <div className="absolute left-0 top-0 bottom-0 w-6 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 w-6 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none" />
                    
                    {/* Scrollable row */}
                    <div className="overflow-x-auto pb-2 -mx-2 px-2 scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent hover:scrollbar-thumb-slate-300">
                      <div className="flex gap-2 min-w-max">
                        {roles.map((r, idx) => (
                          <button
                            key={r.role}
                            onClick={() => { setEmail(r.email); setPassword(r.password); }}
                            className={`group flex-shrink-0 p-3 rounded-xl border ${r.border} ${r.bg} hover:shadow-lg transition-all duration-300 hover:scale-105 hover:-translate-y-1`}
                            style={{ 
                              animationDelay: `${idx * 50}ms`,
                              transform: `translateY(${idx % 2 === 0 ? '0' : '4px'})`
                            }}
                          >
                            <div className="flex flex-col items-center gap-1.5 w-14">
                              <div className={`w-9 h-9 bg-gradient-to-br ${r.gradient} rounded-lg flex items-center justify-center shadow-md group-hover:scale-110 transition-transform`}>
                                <r.icon className="w-4 h-4 text-white" />
                              </div>
                              <span className={`text-[10px] font-semibold ${r.text} whitespace-nowrap`}>{r.role}</span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                  
                  {/* Scroll hint */}
                  <p className="text-[10px] text-slate-400 text-center mt-2">← Scroll to see all roles →</p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <p className="text-center text-slate-400 text-sm mt-6">
              © 2024 MediCare Pro. All rights reserved.
            </p>
          </div>
        </div>
      </div>

      {/* Animation styles */}
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        @keyframes circle-1 {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.1) rotate(10deg); }
        }
        @keyframes circle-2 {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.15) rotate(-8deg); }
        }
        @keyframes circle-3 {
          0%, 100% { transform: scale(1); opacity: 0.4; }
          50% { transform: scale(1.2); opacity: 0.6; }
        }
        @keyframes circle-4 {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.1) rotate(-10deg); }
        }
        @keyframes circle-5 {
          0%, 100% { transform: scale(1) rotate(0deg); }
          50% { transform: scale(1.12) rotate(8deg); }
        }
        @keyframes circle-6 {
          0%, 100% { transform: scale(1); opacity: 0.3; }
          50% { transform: scale(1.15); opacity: 0.5; }
        }
        @keyframes float-1 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(20px, -20px) rotate(10deg); }
        }
        @keyframes float-2 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-15px, 15px); }
        }
        @keyframes float-3 {
          0%, 100% { transform: translate(0, 0) rotate(0deg); }
          50% { transform: translate(-20px, -15px) rotate(-10deg); }
        }
        @keyframes float-4 {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(15px, 20px); }
        }
        @keyframes dot-1 {
          0%, 100% { transform: translate(0, 0); opacity: 0.4; }
          25% { transform: translate(15px, -10px); opacity: 0.7; }
          50% { transform: translate(25px, 5px); opacity: 0.5; }
          75% { transform: translate(10px, 15px); opacity: 0.6; }
        }
        @keyframes dot-2 {
          0%, 100% { transform: translate(0, 0); opacity: 0.5; }
          25% { transform: translate(-10px, 15px); opacity: 0.7; }
          50% { transform: translate(5px, 25px); opacity: 0.4; }
          75% { transform: translate(15px, 10px); opacity: 0.6; }
        }
        @keyframes dot-3 {
          0%, 100% { transform: translate(0, 0); opacity: 0.4; }
          25% { transform: translate(20px, 10px); opacity: 0.6; }
          50% { transform: translate(10px, -15px); opacity: 0.5; }
          75% { transform: translate(-10px, -5px); opacity: 0.7; }
        }
        @keyframes dot-4 {
          0%, 100% { transform: translate(0, 0); opacity: 0.5; }
          25% { transform: translate(-15px, -15px); opacity: 0.6; }
          50% { transform: translate(-25px, 10px); opacity: 0.4; }
          75% { transform: translate(-5px, 20px); opacity: 0.7; }
        }
        @keyframes dot-5 {
          0%, 100% { transform: translate(0, 0); opacity: 0.6; }
          50% { transform: translate(30px, -20px); opacity: 0.4; }
        }
        @keyframes dot-6 {
          0%, 100% { transform: translate(0, 0); opacity: 0.4; }
          50% { transform: translate(-25px, 25px); opacity: 0.6; }
        }
        .animate-circle-1 { animation: circle-1 12s ease-in-out infinite; }
        .animate-circle-2 { animation: circle-2 15s ease-in-out infinite; }
        .animate-circle-3 { animation: circle-3 10s ease-in-out infinite; }
        .animate-circle-4 { animation: circle-4 14s ease-in-out infinite; }
        .animate-circle-5 { animation: circle-5 16s ease-in-out infinite; }
        .animate-circle-6 { animation: circle-6 11s ease-in-out infinite; }
        .animate-float-1 { animation: float-1 8s ease-in-out infinite; }
        .animate-float-2 { animation: float-2 10s ease-in-out infinite; }
        .animate-float-3 { animation: float-3 9s ease-in-out infinite; }
        .animate-float-4 { animation: float-4 7s ease-in-out infinite; }
        .animate-dot-1 { animation: dot-1 6s ease-in-out infinite; }
        .animate-dot-2 { animation: dot-2 7s ease-in-out infinite; }
        .animate-dot-3 { animation: dot-3 8s ease-in-out infinite; }
        .animate-dot-4 { animation: dot-4 5s ease-in-out infinite; }
        .animate-dot-5 { animation: dot-5 9s ease-in-out infinite; }
        .animate-dot-6 { animation: dot-6 6s ease-in-out infinite; }
        
        /* Custom scrollbar for demo roles */
        .scrollbar-thin::-webkit-scrollbar {
          height: 6px;
        }
        .scrollbar-thin::-webkit-scrollbar-track {
          background: transparent;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 3px;
        }
        .scrollbar-thin::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
};
