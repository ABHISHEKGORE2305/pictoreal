import HttpPouch from 'pouchdb-adapter-http';
import PouchDB from 'pouchdb-core';
import MapReduce from 'pouchdb-mapreduce';
import Replication from 'pouchdb-replication';
import 'react-native-get-random-values';
import AsyncStorageAdapter from '../vendor/pouchdb-adapter-asyncstorage';

// Register plugins
PouchDB.plugin(HttpPouch);
PouchDB.plugin(Replication);
PouchDB.plugin(MapReduce);
PouchDB.plugin(AsyncStorageAdapter);

export const localDB = new PouchDB('reports_local', {
  adapter: 'asyncstorage'
});

// ⚠️ Use LAN IP, not 127.0.0.1
export const remoteDB = new PouchDB(
  'http://abhishek:2305@192.168.1.7:5984/reports'
);
