// =============================================================================
// useChannelPools.js — Custom Hook para buscar Pools de um Canal
// =============================================================================
//
// Busca os 5 pools de um canal específico:
//   - hooks (ganchos de entrada)
//   - ctas (calls to action)
//   - outfits (figurinos)
//   - scenarios (cenários/backgrounds)
//   - mascots (mascotes, opcional)
//
// Path: users/{uid}/channels/{channelId}/{poolType}/{itemId}
//
// Uso:
//   const { pools, loading, addItem, updateItem, deleteItem, refresh } = useChannelPools(user, channelId);
//
// pools = {
//   hooks: [{id, content}, ...],
//   ctas: [{id, content}, ...],
//   outfits: [{id, content}, ...],
//   scenarios: [{id, content}, ...],
//   mascots: [{id, animal, actions: [...] }, ...]
// }
// =============================================================================

import { useState, useEffect, useCallback } from 'react';
import { 
  collection, 
  doc,
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db } from '../lib/firebase';

const POOL_TYPES = ['hooks', 'ctas', 'outfits', 'scenarios', 'mascots'];

export function useChannelPools(user, channelId) {
  const [pools, setPools] = useState({
    hooks: [],
    ctas: [],
    outfits: [],
    scenarios: [],
    mascots: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch inicial: carrega todos os pools do canal
  const fetchPools = useCallback(async () => {
    if (!user || !channelId) {
      setPools({ hooks: [], ctas: [], outfits: [], scenarios: [], mascots: [] });
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      // Busca paralela dos 5 pools
      const poolPromises = POOL_TYPES.map(async (poolType) => {
        const poolRef = collection(db, 'users', user.uid, 'channels', channelId, poolType);
        const snapshot = await getDocs(poolRef);
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        return [poolType, items];
      });

      const results = await Promise.all(poolPromises);
      const poolsObj = Object.fromEntries(results);
      
      setPools(poolsObj);
    } catch (err) {
      console.error('[useChannelPools] Erro ao buscar pools:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [user, channelId]);

  useEffect(() => {
    fetchPools();
  }, [fetchPools]);

  // ADD — adiciona um item a um pool específico
  const addItem = async (poolType, itemData) => {
    if (!user || !channelId) throw new Error('Usuário ou canal não definido');
    if (!POOL_TYPES.includes(poolType)) throw new Error('Pool inválido');
    
    try {
      const poolRef = collection(db, 'users', user.uid, 'channels', channelId, poolType);
      const newItem = {
        ...itemData,
        created_at: serverTimestamp()
      };
      
      const docRef = await addDoc(poolRef, newItem);
      
      // Atualiza estado local
      const createdItem = {
        id: docRef.id,
        ...newItem,
        created_at: new Date()
      };
      
      setPools(prev => ({
        ...prev,
        [poolType]: [...prev[poolType], createdItem]
      }));
      
      return createdItem;
    } catch (err) {
      console.error('[useChannelPools] Erro ao adicionar item:', err);
      throw err;
    }
  };

  // UPDATE — atualiza um item existente
  const updateItem = async (poolType, itemId, updates) => {
    if (!user || !channelId) throw new Error('Usuário ou canal não definido');
    if (!POOL_TYPES.includes(poolType)) throw new Error('Pool inválido');
    
    try {
      const itemRef = doc(db, 'users', user.uid, 'channels', channelId, poolType, itemId);
      await updateDoc(itemRef, updates);
      
      // Atualiza estado local
      setPools(prev => ({
        ...prev,
        [poolType]: prev[poolType].map(item => 
          item.id === itemId ? { ...item, ...updates } : item
        )
      }));
    } catch (err) {
      console.error('[useChannelPools] Erro ao atualizar item:', err);
      throw err;
    }
  };

  // DELETE — deleta um item
  const deleteItem = async (poolType, itemId) => {
    if (!user || !channelId) throw new Error('Usuário ou canal não definido');
    if (!POOL_TYPES.includes(poolType)) throw new Error('Pool inválido');
    
    try {
      const itemRef = doc(db, 'users', user.uid, 'channels', channelId, poolType, itemId);
      await deleteDoc(itemRef);
      
      // Atualiza estado local
      setPools(prev => ({
        ...prev,
        [poolType]: prev[poolType].filter(item => item.id !== itemId)
      }));
    } catch (err) {
      console.error('[useChannelPools] Erro ao deletar item:', err);
      throw err;
    }
  };

  return {
    pools,
    loading,
    error,
    addItem,
    updateItem,
    deleteItem,
    refresh: fetchPools // Permite forçar reload manual
  };
}
