import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { startSync, stopSync } from '../services/syncservice';

export function useSync() {
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      if (state.isConnected) {
        startSync();
      } else {
        stopSync();
      }
    });

    return () => unsubscribe();
  }, []);
}
