// =============================================================================
// AuthGate.jsx — Wrapper de Proteção de Rotas
// =============================================================================
//
// Componente que envolve o app e força autenticação.
// Mostra:
//   - Tela de loading enquanto Firebase verifica estado de auth
//   - Tela de login se usuário não autenticado
//   - App (children) se usuário autenticado
//
// Uso em App.jsx:
//   <AuthGate>
//     <Dashboard />
//   </AuthGate>
// =============================================================================

import React from 'react';
import { useAuth } from '../hooks/useAuth';

export default function AuthGate({ children }) {
  const { user, loading, signInWithGoogle, error } = useAuth();

  // Loading inicial (Firebase verificando estado de auth)
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-amber-500 border-r-transparent mb-4"></div>
          <p className="text-slate-400 text-sm">Carregando...</p>
        </div>
      </div>
    );
  }

  // Não autenticado — mostra tela de login
  if (!user) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4">
        <div className="max-w-md w-full">
          {/* Logo / Branding */}
          <div className="text-center mb-8">
            <div className="inline-block px-4 py-2 rounded-full bg-amber-500/10 border border-amber-500/20 mb-4">
              <span className="text-amber-400 font-bold text-sm tracking-widest">PERSON.AI.GEN</span>
            </div>
            <h1 className="text-3xl font-bold text-slate-100 mb-2">
              Gerador de Prompts IA
            </h1>
            <p className="text-slate-400 text-sm">
              Crie personas realistas para TikTok com Google Flow + Veo
            </p>
          </div>

          {/* Card de Login */}
          <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-8">
            <div className="mb-6">
              <h2 className="text-lg font-semibold text-slate-100 mb-2">
                Bem-vindo de volta
              </h2>
              <p className="text-sm text-slate-400">
                Faça login com sua conta Google para continuar
              </p>
            </div>

            {/* Botão Google */}
            <button
              onClick={signInWithGoogle}
              className="w-full flex items-center justify-center gap-3 px-6 py-3 bg-white hover:bg-gray-50 text-gray-800 font-medium rounded-lg transition-all shadow-lg hover:shadow-xl"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
              <span>Continuar com Google</span>
            </button>

            {/* Erro (se houver) */}
            {error && (
              <div className="mt-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                <p className="text-xs text-red-400">
                  Erro ao fazer login. Tente novamente.
                </p>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="mt-6 text-center text-xs text-slate-500">
            <p>Ao fazer login, você concorda com nossos</p>
            <p>Termos de Serviço e Política de Privacidade</p>
          </div>
        </div>
      </div>
    );
  }

  // Autenticado — renderiza o app
  return <>{children}</>;
}
