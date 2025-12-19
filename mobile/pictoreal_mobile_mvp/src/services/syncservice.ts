import { localDB, remoteDB } from '../db/pouch';

let syncHandler: PouchDB.Replication.Sync<Record<string, any>> | null = null;

export function startSync() {
  if (syncHandler) return;

  syncHandler = localDB.sync(remoteDB, {
    live: true,
    retry: true
  })
    .on('active', () => console.log('🔄 Sync active'))
    .on('paused', () => console.log('⏸ Sync paused'))
    .on('error', err => console.log('❌ Sync error', err));
}

export function stopSync() {
  if (syncHandler) {
    syncHandler.cancel();
    syncHandler = null;
  }
}
