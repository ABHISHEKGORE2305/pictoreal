import { remoteDB } from '../db/pouch';

export interface ConnectionStatus {
    isConnected: boolean;
    serverUrl: string;
    error?: string;
    serverInfo?: {
        couchdb: string;
        version: string;
        vendor: { name: string };
    };
}

export async function checkServerConnection(): Promise<ConnectionStatus> {
    const serverUrl = 'http://abhishek:2305@192.168.1.7:5984/reports';

    try {
        // Try to get server info
        const info = await remoteDB.info();

        return {
            isConnected: true,
            serverUrl,
            serverInfo: info as any,
        };
    } catch (error: any) {
        console.error('Server connection error:', error);

        let errorMessage = 'Unknown error';

        if (error.message?.includes('Network request failed')) {
            errorMessage = 'Cannot reach server. Check if:\n1. CouchDB is running\n2. You are on the same WiFi network\n3. Server IP is correct (192.168.1.7)';
        } else if (error.status === 401) {
            errorMessage = 'Authentication failed. Check username/password';
        } else if (error.status === 404) {
            errorMessage = 'Database not found on server';
        } else {
            errorMessage = error.message || 'Connection failed';
        }

        return {
            isConnected: false,
            serverUrl,
            error: errorMessage,
        };
    }
}

export async function getNetworkInfo() {
    try {
        // Get device's network info
        const NetInfo = require('@react-native-community/netinfo');
        const state = await NetInfo.fetch();

        return {
            type: state.type, // wifi, cellular, etc.
            isConnected: state.isConnected,
            isInternetReachable: state.isInternetReachable,
            details: state.details,
        };
    } catch (error) {
        console.error('NetInfo error:', error);
        return null;
    }
}
