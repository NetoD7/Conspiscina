/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Lock, 
  Eye, 
  EyeOff, 
  UserPlus, 
  LogIn, 
  AlertCircle, 
  CheckCircle2, 
  Sparkles, 
  ShieldCheck,
  Moon,
  Sun
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { UserRole } from '../types';

interface AuthScreenProps {
  onLoginSuccess: (user: { id: string; fullName: string; role: UserRole }) => void;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
}

interface RegisteredUser {
  id: string;
  fullName: string;
  password: string;
  role: UserRole;
}

export default function AuthScreen({ onLoginSuccess, isDarkMode, onToggleDarkMode }: AuthScreenProps) {
  const [isRegistering, setIsRegistering] = useState<boolean>(false);
  
  // Login Form States
  const [loginName, setLoginName] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [loginError, setLoginError] = useState('');

  // Registration Form States
  const [regFullName, setRegFullName] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regRole, setRegRole] = useState<UserRole>('Admin');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [regError, setRegError] = useState('');
  const [regSuccessMsg, setRegSuccessMsg] = useState('');

  // Read users from localStorage or set defaults
  const [users, setUsers] = useState<RegisteredUser[]>(() => {
    const saved = localStorage.getItem('conspicina_users');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // ignore and fallback
      }
    }
    return [
      { id: 'u-1', fullName: 'Carlos Silva', password: '123', role: 'Admin' },
      { id: 'u-2', fullName: 'Mariana Costa', password: '123', role: 'Manager' },
      { id: 'u-3', fullName: 'Miguel Operador', password: '123', role: 'Operator' }
    ];
  });

  // Sync users list with localStorage
  useEffect(() => {
    localStorage.setItem('conspicina_users', JSON.stringify(users));
  }, [users]);

  // Handle Login Submission
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');

    if (!loginName.trim()) {
      setLoginError('Por favor, introduza o seu nome de registo.');
      return;
    }
    if (!loginPassword) {
      setLoginError('Por favor, introduza a sua senha.');
      return;
    }

    // Search user matching exact Name and Password (trimmed, case-insensitive helper or exact match)
    const foundUser = users.find(
      u => u.fullName.trim().toLowerCase() === loginName.trim().toLowerCase() && u.password === loginPassword
    );

    if (foundUser) {
      onLoginSuccess({
        id: foundUser.id,
        fullName: foundUser.fullName,
        role: foundUser.role
      });
    } else {
      setLoginError('Utilizador ou senha incorretos. Por favor, verifique os seus dados.');
    }
  };

  // Handle Registration Submission
  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setRegError('');
    setRegSuccessMsg('');

    if (!regFullName.trim()) {
      setRegError('O nome completo é obrigatório.');
      return;
    }
    if (regFullName.trim().length < 3) {
      setRegError('O nome completo deve conter pelo menos 3 caracteres.');
      return;
    }
    if (!regPassword) {
      setRegError('A senha é obrigatória.');
      return;
    }
    if (regPassword.length < 3) {
      setRegError('A senha deve conter pelo menos 3 caracteres.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setRegError('As senhas não coincidem.');
      return;
    }

    // Check if name is already registered
    const exists = users.some(
      u => u.fullName.trim().toLowerCase() === regFullName.trim().toLowerCase()
    );

    if (exists) {
      setRegError('Este nome já está registado. Escolha outro ou faça Login.');
      return;
    }

    const newUser: RegisteredUser = {
      id: `u-${Date.now()}`,
      fullName: regFullName.trim(),
      password: regPassword,
      role: regRole
    };

    setUsers(prev => [...prev, newUser]);
    setRegSuccessMsg('Cadastro efetuado com sucesso! Agora já pode iniciar sessão.');
    
    // Auto populate the login field for convenience and switch view after delay
    setLoginName(newUser.fullName);
    setLoginPassword(newUser.password);
    
    // Clear registration fields
    setRegFullName('');
    setRegPassword('');
    setRegConfirmPassword('');

    setTimeout(() => {
      setIsRegistering(false);
      setRegSuccessMsg('');
    }, 2000);
  };

  return (
    <div className={`min-h-screen flex flex-col justify-center items-center p-4 transition-all duration-300 ${
      isDarkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-800'
    }`}>
      
      {/* Top Floating Dark Mode Toggle */}
      <div className="absolute top-4 right-4">
        <button 
          onClick={onToggleDarkMode}
          className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all cursor-pointer shadow-sm bg-white dark:bg-slate-900"
          id="auth_theme_toggle_btn"
        >
          {isDarkMode ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
        </button>
      </div>

      <div className="w-full max-w-md space-y-8">
        
        {/* Brand Header */}
        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl shadow-xl border border-slate-200/60 dark:border-slate-800/80 inline-block">
              <svg viewBox="0 0 120 100" className="h-14 w-16" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="35" y="15" width="50" height="50" rx="6" fill="#009EE0" transform="skewX(-10)" />
                <path d="M 52 28 C 45 28, 41 33, 41 40 C 41 47, 46 52, 53 52 C 58 52, 60 49, 61 47" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M 64 24 L 59 58 M 62 28 C 68 24, 76 27, 76 34 C 76 41, 68 45, 62 44" stroke="white" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M 5 72 C 25 60, 35 84, 55 72 C 75 60, 85 84, 105 72 C 115 66, 118 64, 115 76 C 112 88, 105 84, 85 90 C 65 96, 55 84, 35 90 C 15 96, 8 84, 5 82 Z" fill="#1B3674" />
                <path d="M 5 80 C 20 70, 30 90, 45 80 C 60 70, 70 90, 85 80 C 95 73, 105 77, 108 82 C 100 87, 85 84, 75 88 C 65 92, 55 83, 40 88 C 25 93, 15 84, 5 90 Z" fill="#009EE0" />
              </svg>
            </div>
          </div>
          
          <div className="leading-tight">
            <h1 className="font-display font-black italic text-3xl tracking-tight text-slate-900 dark:text-white">
              <span className="text-[#009EE0]">CONS</span><span className="text-slate-800 dark:text-white">PISCINA</span>
            </h1>
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400 dark:text-slate-500 mt-1">
              Stock & Enterprise Manager
            </p>
          </div>
        </div>

        {/* Auth Main Card */}
        <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-850 shadow-2xl overflow-hidden p-6 md:p-8">
          
          {/* Top Form Switcher */}
          <div className="flex border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
            <button 
              type="button"
              onClick={() => { setIsRegistering(false); setRegError(''); setLoginError(''); }}
              className={`flex-1 text-center font-bold text-sm pb-2.5 border-b-2 transition-all cursor-pointer ${
                !isRegistering 
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              id="auth_switch_login_tab"
            >
              Iniciar Sessão
            </button>
            <button 
              type="button"
              onClick={() => { setIsRegistering(true); setRegError(''); setLoginError(''); }}
              className={`flex-1 text-center font-bold text-sm pb-2.5 border-b-2 transition-all cursor-pointer ${
                isRegistering 
                  ? 'border-indigo-600 text-indigo-600 dark:border-indigo-400 dark:text-indigo-400' 
                  : 'border-transparent text-slate-400 hover:text-slate-600 dark:hover:text-slate-300'
              }`}
              id="auth_switch_register_tab"
            >
              Fazer Cadastramento
            </button>
          </div>

          <AnimatePresence mode="wait">
            {!isRegistering ? (
              
              /* LOGIN FORM */
              <motion.form 
                key="login"
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 15 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleLoginSubmit}
                className="space-y-4"
                id="login_form"
              >
                <div>
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Aceder ao Estoque</h2>
                  <p className="text-xs text-slate-500 mb-4">Insira o seu nome de registo completo e senha para aceder.</p>
                </div>

                {loginError && (
                  <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 text-xs rounded-xl border border-rose-100 dark:border-rose-900/40 animate-shake">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{loginError}</span>
                  </div>
                )}

                {/* Full Name Input */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Ex: Carlos Silva"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className="pl-10 pr-4 py-2.5 w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      id="login_fullname_input"
                    />
                  </div>
                </div>

                {/* Password Input */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Senha de Acesso
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type={showLoginPassword ? 'text' : 'password'}
                      placeholder="Insira a sua senha"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="pl-10 pr-10 py-2.5 w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      id="login_password_input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPassword(!showLoginPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showLoginPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl transition shadow-md shadow-indigo-500/10 cursor-pointer mt-6 text-sm"
                  id="login_submit_btn"
                >
                  <LogIn className="h-4.5 w-4.5" />
                  <span>Entrar no Sistema</span>
                </button>

                <div className="mt-6 border-t border-slate-100 dark:border-slate-800 pt-4">
                  <span className="text-[10px] font-mono text-slate-400 block text-center">
                    Credenciais de Teste: Carlos Silva | Senha: 123
                  </span>
                </div>
              </motion.form>
            ) : (
              
              /* REGISTRATION FORM (CADASTRAMENTO) */
              <motion.form 
                key="register"
                initial={{ opacity: 0, x: 15 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -15 }}
                transition={{ duration: 0.15 }}
                onSubmit={handleRegisterSubmit}
                className="space-y-4"
                id="register_form"
              >
                <div>
                  <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-2">Criar Nova Conta</h2>
                  <p className="text-xs text-slate-500 mb-4">Registe o seu utilizador para poder aceder e gerir o inventário.</p>
                </div>

                {regError && (
                  <div className="flex items-start gap-2 p-3 bg-rose-50 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300 text-xs rounded-xl border border-rose-100 dark:border-rose-900/40 animate-shake">
                    <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{regError}</span>
                  </div>
                )}

                {regSuccessMsg && (
                  <div className="flex items-start gap-2 p-3 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 text-xs rounded-xl border border-emerald-100 dark:border-emerald-900/40 animate-fade-in">
                    <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
                    <span>{regSuccessMsg}</span>
                  </div>
                )}

                {/* Reg Full Name */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Nome Completo
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <User className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      placeholder="Ex: Dimer Arquiteto"
                      value={regFullName}
                      onChange={(e) => setRegFullName(e.target.value)}
                      className="pl-10 pr-4 py-2.5 w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      id="register_fullname_input"
                    />
                  </div>
                </div>

                {/* Choose Role dropdown to make it fully functional and fun! */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Função / Cargo de Acesso
                  </label>
                  <select
                    value={regRole}
                    onChange={(e) => setRegRole(e.target.value as UserRole)}
                    className="w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 px-3.5 py-2.5 font-semibold"
                    id="register_role_select"
                  >
                    <option value="Admin">Administrador do Estoque</option>
                    <option value="Manager">Gerente de Loja</option>
                    <option value="Operator">Operador de Armazém</option>
                    <option value="Buyer">Comprador Comercial</option>
                    <option value="Finance">Analista Financeiro</option>
                    <option value="View">Consultor de Leitura</option>
                  </select>
                </div>

                {/* Reg Password */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Palavra-passe / Senha
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Crie uma senha de acesso"
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="pl-10 pr-10 py-2.5 w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      id="register_password_input"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPassword(!showRegPassword)}
                      className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                    >
                      {showRegPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {/* Reg Confirm Password */}
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wide block">
                    Confirmar Senha
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                      <Lock className="h-4 w-4" />
                    </span>
                    <input
                      type={showRegPassword ? 'text' : 'password'}
                      placeholder="Repita a senha de acesso"
                      value={regConfirmPassword}
                      onChange={(e) => setRegConfirmPassword(e.target.value)}
                      className="pl-10 pr-4 py-2.5 w-full bg-slate-50 dark:bg-slate-950 text-slate-950 dark:text-white border border-slate-200 dark:border-slate-800 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                      id="register_confirm_password_input"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-indigo-600 to-indigo-700 hover:from-indigo-750 hover:to-indigo-800 text-white font-bold py-2.5 rounded-xl transition shadow-md shadow-indigo-500/10 cursor-pointer mt-6 text-sm"
                  id="register_submit_btn"
                >
                  <UserPlus className="h-4.5 w-4.5" />
                  <span>Cadastrar Novo Utilizador</span>
                </button>
              </motion.form>
            )}
          </AnimatePresence>

        </div>

        {/* Footer info banner */}
        <div className="flex items-center justify-center gap-2 text-slate-400 dark:text-slate-500 text-xs">
          <ShieldCheck className="h-4 w-4 text-[#009EE0]" />
          <span>Controle de Acesso em Tempo Real - Conspicina AI</span>
        </div>

      </div>
    </div>
  );
}
