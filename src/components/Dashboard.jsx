// =============================================================================
// Dashboard.jsx — Interface Principal do SaaS (MVP funcional)
// =============================================================================
//
// Tela principal após login. Mostra:
//   - Header com nome do usuário + logout
//   - Lista de canais do usuário (cards)
//   - Botão "Criar Canal" → abre ChannelWizard
//   - Seleção de canal ativo
//   - Interface de geração de esteiras (slider dias + botão gerar)
//   - Feed de prompts gerados (cards com botão copiar)
//
// Fluxo:
//   1. Usuário cria canal via Wizard
//   2. Canal criado aparece na lista
//   3. Usuário seleciona canal
//   4. Usuário gera esteira (usePromptEngine recebe pools do Firestore)
//   5. Prompts aparecem em cards
// =============================================================================

import React, { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useChannels } from '../hooks/useChannels';
import { useChannelPools } from '../hooks/useChannelPools';
import { usePromptEngine } from '../hooks/usePromptEngine';
import ChannelWizard from './ChannelWizard';

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const { channels, loading: channelsLoading, createChannel } = useChannels(user);
  
  const [selectedChannelId, setSelectedChannelId] = useState(null);
  const [showWizard, setShowWizard] = useState(false);
  const [days, setDays] = useState(7);

  // Canal ativo
  const selectedChannel = channels.find(ch => ch.id === selectedChannelId) || null;

  // Pools do canal ativo
  const { pools, loading: poolsLoading } = useChannelPools(user, selectedChannelId);

  // Engine de geração
  const {
    prompts,
    isGenerating,
    generate,
    poolStats
  } = usePromptEngine({
    channel: selectedChannel,
    pools,
    options: { days, aiEnhancement: true, bilingualNotes: false }
  });

  // Handler: criar canal via Wizard
  const handleCreateChannel = async (channelData) => {
    try {
      const newChannel = await createChannel(channelData);
      setShowWizard(false);
      setSelectedChannelId(newChannel.id);
    } catch (err) {
      console.error('Erro ao criar canal:', err);
      alert('Erro ao criar canal. Veja o console.');
    }
  };

  // Handler: gerar esteira
  const handleGenerate = async () => {
    if (!selectedChannel) {
      alert('Selecione um canal primeiro');
      return;
    }
    try {
      await generate();
    } catch (err) {
      console.error('Erro ao gerar esteira:', err);
      alert('Erro ao gerar. Veja o console.');
    }
  };

  // Handler: copiar prompt
  const handleCopyPrompt = (promptText) => {
    const textarea = document.createElement('textarea');
    textarea.value = promptText;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    try {
      document.execCommand('copy');
    } catch (e) {
      console.error('Erro ao copiar:', e);
    }
    document.body.removeChild(textarea);
  };

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-sm border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20">
              <span className="text-amber-400 font-bold text-xs tracking-widest">PERSON.AI.GEN</span>
            </div>
            <h1 className="text-xl font-bold text-slate-100">Dashboard</h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-200">{user?.displayName || 'Usuário'}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
            {user?.photoURL && (
              <img 
                src={user.photoURL} 
                alt="Avatar" 
                className="w-10 h-10 rounded-full border-2 border-slate-700"
              />
            )}
            <button
              onClick={signOut}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 transition"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Wizard Modal */}
        {showWizard && (
          <div className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm z-50 overflow-y-auto">
            <div className="min-h-screen flex items-center justify-center p-4">
              <ChannelWizard
                onComplete={handleCreateChannel}
                onCancel={() => setShowWizard(false)}
              />
            </div>
          </div>
        )}

        {/* Grid 2 colunas: Canais | Geração */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Coluna 1: Lista de Canais */}
          <div className="lg:col-span-1">
            <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-slate-100">Meus Canais</h2>
                <button
                  onClick={() => setShowWizard(true)}
                  className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 text-sm font-bold rounded-lg transition"
                >
                  + Criar
                </button>
              </div>

              {channelsLoading ? (
                <p className="text-sm text-slate-500">Carregando...</p>
              ) : channels.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-sm text-slate-500 mb-4">
                    Nenhum canal criado ainda
                  </p>
                  <button
                    onClick={() => setShowWizard(true)}
                    className="text-amber-400 text-sm font-medium hover:text-amber-300 transition"
                  >
                    Criar meu primeiro canal →
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {channels.map(ch => (
                    <button
                      key={ch.id}
                      onClick={() => setSelectedChannelId(ch.id)}
                      className={[
                        'w-full text-left p-4 rounded-lg border-2 transition',
                        selectedChannelId === ch.id
                          ? 'border-amber-500 bg-amber-500/5'
                          : 'border-slate-800 hover:border-slate-700 bg-slate-900/50'
                      ].join(' ')}
                    >
                      <div className="font-semibold text-slate-100 text-sm mb-1">
                        {ch.name}
                      </div>
                      <div className="text-xs text-slate-500">
                        {ch.niche || 'Sem nicho'} · {ch.persona_age || 'Idade não definida'}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Pool Stats (se canal selecionado) */}
            {selectedChannel && poolStats && (
              <div className="mt-4 bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl p-4">
                <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wide mb-3">
                  Status dos Pools
                </h3>
                <div className="space-y-2 text-xs">
                  {Object.entries(poolStats).map(([key, stats]) => (
                    <div key={key} className="flex justify-between">
                      <span className="text-slate-500 capitalize">{key}:</span>
                      <span className={stats.usingSeeds ? 'text-amber-400' : 'text-emerald-400'}>
                        {stats.user} user {stats.usingSeeds && `+ ${stats.seed} seeds`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Coluna 2-3: Geração + Feed */}
          <div className="lg:col-span-2 space-y-6">
            {/* Controles de Geração */}
            {selectedChannel ? (
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-6">
                <h2 className="text-lg font-bold text-slate-100 mb-4">
                  Gerar Esteira · {selectedChannel.name}
                </h2>

                <div className="mb-4">
                  <label className="block text-sm font-medium text-slate-300 mb-2">
                    Dias: <span className="text-amber-400 font-bold">{days}</span>
                  </label>
                  <input
                    type="range"
                    min="1"
                    max="30"
                    value={days}
                    onChange={(e) => setDays(parseInt(e.target.value, 10))}
                    className="w-full accent-amber-500"
                  />
                  <div className="flex justify-between text-xs text-slate-500 mt-1">
                    <span>1 dia</span>
                    <span>30 dias</span>
                  </div>
                </div>

                <button
                  onClick={handleGenerate}
                  disabled={isGenerating || poolsLoading}
                  className={[
                    'w-full py-3 rounded-lg font-bold text-sm transition',
                    isGenerating || poolsLoading
                      ? 'bg-slate-800 text-slate-600 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                  ].join(' ')}
                >
                  {isGenerating ? 'Gerando...' : `Gerar Esteira (${days} ${days === 1 ? 'dia' : 'dias'})`}
                </button>
              </div>
            ) : (
              <div className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-2xl p-12 text-center">
                <p className="text-slate-500 text-sm">
                  Selecione um canal para gerar prompts
                </p>
              </div>
            )}

            {/* Feed de Prompts Gerados */}
            {prompts.length > 0 && (
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-100">
                  Prompts Gerados ({prompts.length})
                </h2>
                {prompts.map((p, idx) => (
                  <div
                    key={idx}
                    className="bg-slate-900/50 backdrop-blur-sm border border-slate-800 rounded-xl overflow-hidden"
                  >
                    {/* Header do Card */}
                    <div className="px-4 py-3 bg-slate-800/50 border-b border-slate-700 flex items-center justify-between">
                      <div>
                        <div className="font-semibold text-slate-100 text-sm">
                          {p.title}
                        </div>
                        <div className="text-xs text-slate-500">
                          Dia {p.day} · {p.date} · {p.wordCount} palavras
                        </div>
                      </div>
                      <button
                        onClick={() => handleCopyPrompt(p.prompt)}
                        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold rounded-lg transition"
                      >
                        Copiar
                      </button>
                    </div>

                    {/* Caption */}
                    {p.caption && (
                      <div className="px-4 py-2 bg-blue-500/5 border-b border-blue-500/10 text-xs">
                        <span className="font-semibold text-blue-400">Caption:</span>{' '}
                        <span className="text-slate-300">{p.caption}</span>
                      </div>
                    )}

                    {/* Hashtags */}
                    {p.hashtags && (
                      <div className="px-4 py-2 bg-emerald-500/5 border-b border-emerald-500/10 text-xs text-emerald-400">
                        {p.hashtags}
                      </div>
                    )}

                    {/* Prompt (collapsible) */}
                    <details className="group">
                      <summary className="px-4 py-2 text-xs text-slate-500 cursor-pointer hover:text-slate-400 bg-slate-900/50">
                        Ver prompt completo
                      </summary>
                      <pre className="px-4 py-3 text-xs text-slate-300 font-mono whitespace-pre-wrap bg-slate-950/50 max-h-96 overflow-y-auto">
                        {p.prompt}
                      </pre>
                    </details>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
