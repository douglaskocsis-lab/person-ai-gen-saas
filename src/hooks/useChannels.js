// =============================================================================
// useChannels.js — Custom Hook de CRUD de Canais
// =============================================================================
//
// Gerencia operações de Create/Read/Update/Delete de canais no Firestore.
// Path: users/{uid}/channels/{channelId}
//
// Uso:
//   const { channels, loading, createChannel, updateChannel, deleteChannel } = useChannels(user);
//
// Estrutura de um canal:
//   {
//     id: string,
//     name: string,
//     niche: string (lifestyle|business|mystic_comedy|devotional|shop_seller),
//     persona_age: string,
//     body_prompt: string,
//     voice_sig: { gender, age_range, timbre, accent, pace, pitch, emotion },
//     default_hands: string,
//     default_camera: string,
//     default_framing: string,
//     reference_image_url: string (URL da Imagem Mestra no Storage),
//     created_at: timestamp,
//     updated_at: timestamp
//   }
// =============================================================================

import { useState, useEffect } from 'react';
import { 
  collection, 
  doc, 
  getDocs, 
  getDoc,
  addDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp,
  query,
  orderBy
} from 'firebase/firestore';
import { db } from '../lib/firebase';

export function useChannels(user) {
  const [channels, setChannels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch inicial: carrega todos os canais do usuário
  useEffect(() => {
    if (!user) {
      setChannels([]);
      setLoading(false);
      return;
    }

    const fetchChannels = async () => {
      setLoading(true);
      setError(null);
      try {
        const channelsRef = collection(db, 'users', user.uid, 'channels');
        const q = query(channelsRef, orderBy('created_at', 'desc'));
        const snapshot = await getDocs(q);
        
        const channelsList = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        
        setChannels(channelsList);
      } catch (err) {
        console.error('[useChannels] Erro ao buscar canais:', err);
        setError(err);
      } finally {
        setLoading(false);
      }
    };

    fetchChannels();
  }, [user]);

  // CREATE — cria um novo canal
  const createChannel = async (channelData) => {
    if (!user) throw new Error('Usuário não autenticado');
    
    try {
      const channelsRef = collection(db, 'users', user.uid, 'channels');
      const newChannel = {
        ...channelData,
        created_at: serverTimestamp(),
        updated_at: serverTimestamp()
      };
      
      const docRef = await addDoc(channelsRef, newChannel);
      
      // Atualiza estado local
      const createdChannel = {
        id: docRef.id,
        ...newChannel,
        created_at: new Date(), // Aproximação local (server vai gravar o real)
        updated_at: new Date()
      };
      
      setChannels(prev => [createdChannel, ...prev]);
      return createdChannel;
    } catch (err) {
      console.error('[useChannels] Erro ao criar canal:', err);
      throw err;
    }
  };

  // UPDATE — atualiza um canal existente
  const updateChannel = async (channelId, updates) => {
    if (!user) throw new Error('Usuário não autenticado');
    
    try {
      const channelRef = doc(db, 'users', user.uid, 'channels', channelId);
      const updateData = {
        ...updates,
        updated_at: serverTimestamp()
      };
      
      await updateDoc(channelRef, updateData);
      
      // Atualiza estado local
      setChannels(prev => prev.map(ch => 
        ch.id === channelId 
          ? { ...ch, ...updates, updated_at: new Date() }
          : ch
      ));
    } catch (err) {
      console.error('[useChannels] Erro ao atualizar canal:', err);
      throw err;
    }
  };

  // DELETE — deleta um canal
  const deleteChannel = async (channelId) => {
    if (!user) throw new Error('Usuário não autenticado');
    
    try {
      const channelRef = doc(db, 'users', user.uid, 'channels', channelId);
      await deleteDoc(channelRef);
      
      // Atualiza estado local
      setChannels(prev => prev.filter(ch => ch.id !== channelId));
    } catch (err) {
      console.error('[useChannels] Erro ao deletar canal:', err);
      throw err;
    }
  };

  // GET ONE — busca um canal específico (útil pra refresh)
  const getChannel = async (channelId) => {
    if (!user) throw new Error('Usuário não autenticado');
    
    try {
      const channelRef = doc(db, 'users', user.uid, 'channels', channelId);
      const snapshot = await getDoc(channelRef);
      
      if (!snapshot.exists()) {
        throw new Error('Canal não encontrado');
      }
      
      return {
        id: snapshot.id,
        ...snapshot.data()
      };
    } catch (err) {
      console.error('[useChannels] Erro ao buscar canal:', err);
      throw err;
    }
  };

  return {
    channels,
    loading,
    error,
    createChannel,
    updateChannel,
    deleteChannel,
    getChannel
  };
}
