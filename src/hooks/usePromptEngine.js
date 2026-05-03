// =============================================================================
// usePromptEngine.js — Engine de Geração de Prompts (client-side, Firebase)
// =============================================================================
import { useState } from 'react';

export function usePromptEngine({ channel, pools, options = {} }) {
  const [prompts, setPrompts] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Calcula estatísticas dos pools (user vs seeds)
  const poolStats = channel ? {
    hooks: {
      user: pools?.hooks?.length || 0,
      seed: 0,
      usingSeeds: (pools?.hooks?.length || 0) === 0
    },
    ctas: {
      user: pools?.ctas?.length || 0,
      seed: 0,
      usingSeeds: (pools?.ctas?.length || 0) === 0
    },
    outfits: {
      user: pools?.outfits?.length || 0,
      seed: 0,
      usingSeeds: (pools?.outfits?.length || 0) === 0
    },
    scenarios: {
      user: pools?.scenarios?.length || 0,
      seed: 0,
      usingSeeds: (pools?.scenarios?.length || 0) === 0
    }
  } : null;

  // Gera esteira de prompts
  const generate = async () => {
    if (!channel) {
      throw new Error('Canal não selecionado');
    }

    setIsGenerating(true);

    try {
      const days = options.days || 7;
      const generatedPrompts = [];

      // Simula geração (MVP simplificado)
      for (let day = 1; day <= days; day++) {
        const date = new Date();
        date.setDate(date.getDate() + day - 1);
        
        const dateStr = formatDate(date);
        const weekday = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][date.getDay()];

        // Gera 1 Mestra + 2 vídeos por dia (simplificado)
        
        // Mestra
        generatedPrompts.push({
          title: `${channel.name} - ${dateStr} - Mestra`,
          day,
          date: dateStr,
          weekday,
          tag: 'MESTRA',
          wordCount: 0,
          prompt: generateMestraPrompt(channel, dateStr),
          caption: null,
          hashtags: null
        });

        // Vídeo Manhã
        const hookManha = pickRandom(pools?.hooks || []) || 'Bom dia, pessoal!';
        const ctaManha = pickRandom(pools?.ctas || []) || 'Me segue aí!';
        
        generatedPrompts.push({
          title: `${channel.name} - ${dateStr} - Vídeo - Manhã - 09h00`,
          day,
          date: dateStr,
          weekday,
          tag: 'VIDEO',
          wordCount: countWords(hookManha),
          prompt: generateVideoPrompt(channel, dateStr, 'Manhã', hookManha, ctaManha),
          caption: `${channel.name} - ${dateStr}`,
          hashtags: '#ai #persona #tiktok'
        });

        // Vídeo Tarde
        const hookTarde = pickRandom(pools?.hooks || []) || 'E aí, como vai?';
        const ctaTarde = pickRandom(pools?.ctas || []) || 'Não esquece de seguir!';
        
        generatedPrompts.push({
          title: `${channel.name} - ${dateStr} - Vídeo - Tarde - 15h00`,
          day,
          date: dateStr,
          weekday,
          tag: 'VIDEO',
          wordCount: countWords(hookTarde),
          prompt: generateVideoPrompt(channel, dateStr, 'Tarde', hookTarde, ctaTarde),
          caption: `${channel.name} - ${dateStr}`,
          hashtags: '#ai #persona #tiktok'
        });
      }

      setPrompts(generatedPrompts);
    } catch (err) {
      console.error('[usePromptEngine] Erro ao gerar:', err);
      throw err;
    } finally {
      setIsGenerating(false);
    }
  };

  return {
    prompts,
    isGenerating,
    generate,
    poolStats
  };
}

// =============================================================================
// HELPERS
// =============================================================================

function formatDate(date) {
  const d = new Date(date);
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

function pickRandom(arr) {
  if (!arr || arr.length === 0) return null;
  return arr[Math.floor(Math.random() * arr.length)].content;
}

function countWords(text) {
  return (text || '').trim().split(/\s+/).length;
}

function generateMestraPrompt(channel, dateStr) {
  return `${channel.name} - ${dateStr} - Imagem Mestra
SUGGESTED FILENAME: ${channel.name}_${dateStr.replace(/\//g, '')}_Mestra.png

[BLOCK 1 — IDENTIFICATION & NAMING]
Title: ${channel.name} - ${dateStr} - Mestra
Suggested filename: ${channel.name}_${dateStr.replace(/\//g, '')}_Mestra.png
Purpose: Imagem Mestra (Start Frame para os vídeos do dia)

[BLOCK 2 — TECHNICAL CONTEXT]
Format: vertical 9:16 ULTRA-REALISTIC PHOTO
Resolution: 4K, 8K visual quality, photorealistic

[BLOCK 3 — CRITICAL RULES]
RULE 1: NO TEXT ON SCREEN. NO WATERMARKS. NO LOGOS.
RULE 2: Photorealistic, natural composition.

[BLOCK 4 — IDENTITY ANCHORS (CARDINAL)]
persona:
- ${channel.persona_age || '30-40 anos'}
${channel.body_prompt ? '\nbody: ' + channel.body_prompt : ''}

voice signature:
- gender: ${channel.voice_sig?.gender || 'female'}
- age: ${channel.voice_sig?.age_range || '30-40'}
- timbre: ${channel.voice_sig?.timbre || 'warm'}
- accent: ${channel.voice_sig?.accent || 'paulistana'}

[BLOCK 5 — CINEMATOGRAPHY]
Lens: 50mm lens at f/1.8
Lighting: natural balanced

[BLOCK 8 — NEGATIVE PROMPT]
[1] Sobreposição visual: NO text overlays, NO subtitles, NO watermarks
[2] Trilha sonora: NO background music
[3] Anatomia: NO extra fingers, NO deformities
[4] Face: NO morphing, NO inconsistency
[5] Câmera: NO abrupt movements
[6] Voz: NO voice drift
[7] Comportamento: NO sudden changes`;
}

function generateVideoPrompt(channel, dateStr, period, hook, cta) {
  const speech = `${hook} ${cta}`;
  const wordCount = countWords(speech);

  return `${channel.name} - ${dateStr} - Vídeo - ${period}
SUGGESTED FILENAME: ${channel.name}_${dateStr.replace(/\//g, '')}_${period}.mp4

[BLOCK 1 — IDENTIFICATION & NAMING]
Title: ${channel.name} - ${dateStr} - ${period}
Suggested filename: ${channel.name}_${dateStr.replace(/\//g, '')}_${period}.mp4

[BLOCK 2 — TECHNICAL CONTEXT]
Format: vertical 9:16, 8 seconds
Resolution: 1080p, ultra-realistic
Reference: USE attached IMAGEM MESTRA as Start Frame

[BLOCK 3 — CRITICAL RULES]
RULE 1: NO TEXT ON SCREEN. NO SUBTITLES. NO WATERMARKS.
RULE 2: FACE CONSISTENCY ONLY. Face MUST match Mestra exactly.
RULE 3: AUDIO IN BRAZILIAN PORTUGUESE (PT-BR).
RULE 4: ABSOLUTELY NO BACKGROUND MUSIC.
RULE 5: PERFECT LIP-SYNC.

[BLOCK 4 — IDENTITY ANCHORS (CARDINAL)]
persona: ${channel.persona_age || '30-40 anos'}
${channel.body_prompt ? 'body: ' + channel.body_prompt : ''}

voice signature:
- gender: ${channel.voice_sig?.gender || 'female'}
- age: ${channel.voice_sig?.age_range || '30-40'}
- timbre: ${channel.voice_sig?.timbre || 'warm'}
- accent: ${channel.voice_sig?.accent || 'paulistana'}
- pace: ${channel.voice_sig?.pace || 'natural'}
- pitch: ${channel.voice_sig?.pitch || 'medium'}
- emotion: ${channel.voice_sig?.emotion || 'confident'}

[BLOCK 5 — CINEMATOGRAPHY]
Lens: 50mm lens at f/1.8
Camera: ${channel.default_camera || 'subtle push-in'}
Framing: ${channel.default_framing || 'chest-up close-up'}

[BLOCK 6 — SUBJECT BEHAVIOR]
Hands: ${channel.default_hands || 'natural gestures'}
Background: soft natural background
Behavior: natural, authentic delivery
Active mouth movements perfectly synced with audio

[BLOCK 7 — VOICE & SPEECH]
Speech (${wordCount} words, Brazilian Portuguese only):
"${speech}"

Ambient audio: Quiet natural ambiance. ABSOLUTELY NO MUSIC.

[BLOCK 8 — NEGATIVE PROMPT]
[1] Sobreposição visual: NO text overlays, NO subtitles
[2] Trilha sonora: NO background music
[3] Anatomia: NO extra fingers, NO morphing
[4] Face: NO inconsistency from Mestra
[5] Câmera: NO shaky movements
[6] Voz: NO voice changes
[7] Comportamento: NO sudden movements`;
}