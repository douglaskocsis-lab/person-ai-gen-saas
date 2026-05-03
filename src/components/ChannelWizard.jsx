// =============================================================================
// ChannelWizard.jsx — Wizard de Criação de Canal (MVP simplificado)
// =============================================================================
import React, { useState } from 'react';

const NICHES = [
  { id: 'lifestyle', label: 'Lifestyle/Beleza' },
  { id: 'business', label: 'Business/Executivo' },
  { id: 'mystic_comedy', label: 'Místico Cômico' },
  { id: 'devotional', label: 'Devocional' },
  { id: 'shop_seller', label: 'Afiliado/Shop' }
];

export default function ChannelWizard({ onComplete, onCancel }) {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    name: '',
    niche: '',
    persona_age: '',
    body_prompt: '',
    voice_sig: {
      gender: 'female',
      age_range: '30-40',
      timbre: 'warm',
      accent: 'paulistana',
      pace: 'natural',
      pitch: 'medium',
      emotion: 'confident'
    },
    default_hands: 'selfie_off',
    default_camera: 'subtle_push_in',
    default_framing: 'chest_up',
    reference_image_url: ''
  });

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleVoiceSigChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      voice_sig: { ...prev.voice_sig, [field]: value }
    }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.name.trim()) {
      alert('Preencha o nome do canal');
      return;
    }
    if (step === 2 && !formData.niche) {
      alert('Escolha um nicho');
      return;
    }
    setStep(prev => prev + 1);
  };

  const handlePrevious = () => {
    setStep(prev => prev - 1);
  };

  const handleSubmit = () => {
    if (!formData.persona_age.trim()) {
      alert('Preencha a idade da persona');
      return;
    }
    onComplete(formData);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-2xl w-full">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-slate-100 mb-2">
          Criar Novo Canal
        </h2>
        <div className="flex items-center gap-2">
          {[1, 2, 3].map(s => (
            <div
              key={s}
              className={[
                'flex-1 h-1 rounded-full transition',
                s <= step ? 'bg-amber-500' : 'bg-slate-700'
              ].join(' ')}
            />
          ))}
        </div>
        <p className="text-sm text-slate-400 mt-2">
          Passo {step} de 3
        </p>
      </div>

      {/* Step 1: Básico */}
      {step === 1 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Nome do Canal
            </label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => handleChange('name', e.target.value)}
              placeholder="Ex: Larissa Glow"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Idade da Persona
            </label>
            <input
              type="text"
              value={formData.persona_age}
              onChange={(e) => handleChange('persona_age', e.target.value)}
              placeholder="Ex: 30-40 anos"
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Descrição Física (opcional)
            </label>
            <textarea
              value={formData.body_prompt}
              onChange={(e) => handleChange('body_prompt', e.target.value)}
              placeholder="Ex: mulher brasileira, morena, cabelos longos ondulados..."
              rows={3}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
            />
          </div>
        </div>
      )}

      {/* Step 2: Nicho */}
      {step === 2 && (
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">
              Escolha o Nicho
            </label>
            <div className="grid grid-cols-1 gap-3">
              {NICHES.map(n => (
                <button
                  key={n.id}
                  onClick={() => handleChange('niche', n.id)}
                  className={[
                    'px-4 py-3 rounded-lg border-2 text-left transition',
                    formData.niche === n.id
                      ? 'border-amber-500 bg-amber-500/10 text-amber-400'
                      : 'border-slate-700 bg-slate-800 text-slate-300 hover:border-slate-600'
                  ].join(' ')}
                >
                  <div className="font-medium">{n.label}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Voz */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Gênero
              </label>
              <select
                value={formData.voice_sig.gender}
                onChange={(e) => handleVoiceSigChange('gender', e.target.value)}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="female">Feminino</option>
                <option value="male">Masculino</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">
                Faixa Etária
              </label>
              <select
                value={formData.voice_sig.age_range}
                onChange={(e) => handleVoiceSigChange('age_range', e.target.value)}
                className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                <option value="20-30">20-30 anos</option>
                <option value="30-40">30-40 anos</option>
                <option value="40-50">40-50 anos</option>
                <option value="50-60">50-60 anos</option>
                <option value="60+">60+ anos</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">
              Sotaque
            </label>
            <select
              value={formData.voice_sig.accent}
              onChange={(e) => handleVoiceSigChange('accent', e.target.value)}
              className="w-full px-4 py-2 bg-slate-800 border border-slate-700 rounded-lg text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              <option value="paulistana">Paulistana</option>
              <option value="carioca">Carioca</option>
              <option value="mineira">Mineira</option>
              <option value="gaucha">Gaúcha</option>
              <option value="nordestina">Nordestina</option>
              <option value="caipira">Caipira</option>
            </select>
          </div>
        </div>
      )}

      {/* Botões */}
      <div className="flex items-center justify-between mt-8 pt-6 border-t border-slate-800">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-slate-200 transition"
        >
          Cancelar
        </button>

        <div className="flex gap-3">
          {step > 1 && (
            <button
              onClick={handlePrevious}
              className="px-6 py-2 text-sm font-medium text-slate-300 bg-slate-800 hover:bg-slate-700 rounded-lg transition"
            >
              Voltar
            </button>
          )}

          {step < 3 ? (
            <button
              onClick={handleNext}
              className="px-6 py-2 text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition"
            >
              Próximo
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              className="px-6 py-2 text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 rounded-lg transition"
            >
              Criar Canal
            </button>
          )}
        </div>
      </div>
    </div>
  );
}