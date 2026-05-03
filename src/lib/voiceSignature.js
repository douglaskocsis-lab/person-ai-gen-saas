// voiceSignature.js — Voice signature helpers
export function buildVoiceSignature(channel) {
  if (!channel || !channel.voice_sig) return null;
  
  const sig = channel.voice_sig;
  return {
    gender: sig.gender || 'female',
    age_range: sig.age_range || '30-40',
    timbre: sig.timbre || 'warm',
    accent: sig.accent || 'paulistana',
    pace: sig.pace || 'natural',
    pitch: sig.pitch || 'medium',
    emotion: sig.emotion || 'confident'
  };
}