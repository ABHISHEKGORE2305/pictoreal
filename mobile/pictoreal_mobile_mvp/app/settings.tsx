import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { checkServerConnection, ConnectionStatus, getNetworkInfo } from '../src/services/connectionservice';

export default function SettingsScreen() {
    const router = useRouter();
    const [checking, setChecking] = useState(false);
    const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus | null>(null);
    const [networkInfo, setNetworkInfo] = useState<any>(null);

    const runConnectionTest = async () => {
        setChecking(true);

        try {
            // Check network info
            const netInfo = await getNetworkInfo();
            setNetworkInfo(netInfo);

            // Check server connection
            const status = await checkServerConnection();
            setConnectionStatus(status);
        } catch (error) {
            console.error('Connection test failed:', error);
        } finally {
            setChecking(false);
        }
    };

    useEffect(() => {
        runConnectionTest();
    }, []);

    return (
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
            <LinearGradient
                colors={['#667eea', '#764ba2']}
                style={styles.headerGradient}
            >
                <View style={styles.header}>
                    <TouchableOpacity
                        style={styles.backButton}
                        onPress={() => router.back()}
                        activeOpacity={0.7}
                    >
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <View style={styles.headerTitleContainer}>
                        <Text style={styles.headerTitle}>Connection Settings</Text>
                        <Text style={styles.headerSubtitle}>Monitor sync status</Text>
                    </View>
                    <View style={styles.placeholder} />
                </View>
            </LinearGradient>

            <View style={styles.content}>
                {/* Network Info Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: '#667eea20' }]}>
                            <Ionicons name="wifi" size={20} color="#667eea" />
                        </View>
                        <Text style={styles.sectionTitle}>Network Status</Text>
                    </View>
                    {networkInfo ? (
                        <View style={styles.infoCard}>
                            <InfoRow 
                                icon="globe-outline"
                                label="Connection Type" 
                                value={networkInfo.type || 'Unknown'} 
                            />
                            <InfoRow
                                icon={networkInfo.isConnected ? "checkmark-circle" : "close-circle"}
                                label="Connected"
                                value={networkInfo.isConnected ? 'Yes' : 'No'}
                                valueColor={networkInfo.isConnected ? '#10b981' : '#ef4444'}
                            />
                            <InfoRow
                                icon={networkInfo.isInternetReachable ? "checkmark-circle" : "close-circle"}
                                label="Internet Reachable"
                                value={networkInfo.isInternetReachable ? 'Yes' : 'No'}
                                valueColor={networkInfo.isInternetReachable ? '#10b981' : '#ef4444'}
                            />
                            {networkInfo.details?.ipAddress && (
                                <InfoRow 
                                    icon="location-outline"
                                    label="Device IP" 
                                    value={networkInfo.details.ipAddress} 
                                />
                            )}
                        </View>
                    ) : (
                        <View style={styles.infoCard}>
                            <Text style={styles.infoText}>Network info not available</Text>
                        </View>
                    )}
                </View>

                {/* Server Connection Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: '#764ba220' }]}>
                            <Ionicons name="server" size={20} color="#764ba2" />
                        </View>
                        <Text style={styles.sectionTitle}>CouchDB Server</Text>
                    </View>
                    {connectionStatus ? (
                        <View style={styles.infoCard}>
                            <InfoRow 
                                icon="link-outline"
                                label="Server URL" 
                                value={connectionStatus.serverUrl} 
                            />
                            <InfoRow
                                icon={connectionStatus.isConnected ? "checkmark-circle" : "close-circle"}
                                label="Status"
                                value={connectionStatus.isConnected ? 'Connected' : 'Disconnected'}
                                valueColor={connectionStatus.isConnected ? '#10b981' : '#ef4444'}
                            />

                            {connectionStatus.isConnected && connectionStatus.serverInfo && (
                                <>
                                    <InfoRow 
                                        icon="information-circle-outline"
                                        label="CouchDB Version" 
                                        value={connectionStatus.serverInfo.version} 
                                    />
                                    <InfoRow 
                                        icon="business-outline"
                                        label="Vendor" 
                                        value={connectionStatus.serverInfo.vendor} 
                                    />
                                </>
                            )}

                            {!connectionStatus.isConnected && connectionStatus.error && (
                                <View style={styles.errorBox}>
                                    <View style={styles.errorHeader}>
                                        <Ionicons name="warning" size={20} color="#f59e0b" />
                                        <Text style={styles.errorTitle}>Connection Error</Text>
                                    </View>
                                    <Text style={styles.errorText}>{connectionStatus.error}</Text>
                                </View>
                            )}
                        </View>
                    ) : (
                        <View style={styles.infoCard}>
                            <View style={styles.loadingContainer}>
                                <ActivityIndicator size="small" color="#667eea" />
                                <Text style={styles.infoText}>Checking server...</Text>
                            </View>
                        </View>
                    )}
                </View>

                {/* How to Connect Section */}
                <View style={styles.section}>
                    <View style={styles.sectionHeader}>
                        <View style={[styles.sectionIcon, { backgroundColor: '#10b98120' }]}>
                            <Ionicons name="information-circle" size={20} color="#10b981" />
                        </View>
                        <Text style={styles.sectionTitle}>How to Connect</Text>
                    </View>
                    <View style={styles.infoCard}>
                        <Text style={styles.instructionText}>
                            To sync with the CouchDB server:
                        </Text>
                        <View style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>1</Text>
                            </View>
                            <Text style={styles.instructionStep}>
                                Ensure CouchDB is running on 192.168.1.7:5984
                            </Text>
                        </View>
                        <View style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>2</Text>
                            </View>
                            <Text style={styles.instructionStep}>
                                Connect your phone to the same WiFi network
                            </Text>
                        </View>
                        <View style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>3</Text>
                            </View>
                            <Text style={styles.instructionStep}>
                                Check that your device IP is in the same subnet (192.168.1.x)
                            </Text>
                        </View>
                        <View style={styles.instructionItem}>
                            <View style={styles.instructionNumber}>
                                <Text style={styles.instructionNumberText}>4</Text>
                            </View>
                            <Text style={styles.instructionStep}>
                                Verify credentials: abhishek:2305
                            </Text>
                        </View>
                    </View>
                </View>

                {/* Test Connection Button */}
                <TouchableOpacity
                    style={styles.testButton}
                    onPress={runConnectionTest}
                    disabled={checking}
                    activeOpacity={0.8}
                >
                    <LinearGradient
                        colors={checking ? ['#ccc', '#aaa'] : ['#667eea', '#764ba2']}
                        style={styles.testButtonGradient}
                    >
                        {checking ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <>
                                <Ionicons name="refresh" size={20} color="#fff" style={styles.buttonIcon} />
                                <Text style={styles.testButtonText}>Test Connection</Text>
                            </>
                        )}
                    </LinearGradient>
                </TouchableOpacity>
            </View>
        </ScrollView>
    );
}

function InfoRow({ 
    icon, 
    label, 
    value, 
    valueColor 
}: { 
    icon?: string; 
    label: string; 
    value: string; 
    valueColor?: string;
}) {
    return (
        <View style={styles.infoRow}>
            <View style={styles.infoRowLeft}>
                {icon && (
                    <Ionicons 
                        name={icon as any} 
                        size={16} 
                        color={valueColor || '#666'} 
                        style={styles.infoRowIcon} 
                    />
                )}
                <Text style={styles.infoLabel}>{label}</Text>
            </View>
            <Text style={[styles.infoValue, valueColor && { color: valueColor }]}>{value}</Text>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8f9fa',
    },
    headerGradient: {
        paddingTop: 50,
        paddingBottom: 20,
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitleContainer: {
        flex: 1,
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    headerSubtitle: {
        fontSize: 13,
        color: 'rgba(255, 255, 255, 0.9)',
        marginTop: 4,
    },
    placeholder: {
        width: 40,
    },
    content: {
        padding: 20,
    },
    section: {
        marginBottom: 24,
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    sectionIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    sectionTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    infoCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
    },
    infoRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#f0f0f0',
    },
    infoRowLeft: {
        flexDirection: 'row',
        alignItems: 'center',
        flex: 1,
    },
    infoRowIcon: {
        marginRight: 8,
    },
    infoLabel: {
        fontSize: 15,
        color: '#666',
        fontWeight: '500',
    },
    infoValue: {
        fontSize: 15,
        color: '#333',
        fontWeight: '600',
    },
    infoText: {
        fontSize: 14,
        color: '#999',
        fontStyle: 'italic',
        textAlign: 'center',
    },
    loadingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 8,
    },
    errorBox: {
        marginTop: 16,
        padding: 16,
        backgroundColor: '#fef3c7',
        borderRadius: 12,
        borderLeftWidth: 4,
        borderLeftColor: '#f59e0b',
    },
    errorHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 8,
    },
    errorTitle: {
        fontSize: 15,
        fontWeight: 'bold',
        color: '#92400e',
        marginLeft: 8,
    },
    errorText: {
        fontSize: 14,
        color: '#92400e',
        lineHeight: 20,
    },
    instructionText: {
        fontSize: 15,
        color: '#333',
        marginBottom: 16,
        fontWeight: '600',
    },
    instructionItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    instructionNumber: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#667eea',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
        marginTop: 2,
    },
    instructionNumberText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#fff',
    },
    instructionStep: {
        fontSize: 14,
        color: '#666',
        flex: 1,
        lineHeight: 20,
    },
    testButton: {
        borderRadius: 12,
        overflow: 'hidden',
        marginTop: 8,
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    testButtonGradient: {
        paddingVertical: 16,
        paddingHorizontal: 24,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonIcon: {
        marginRight: 8,
    },
    testButtonText: {
        color: '#fff',
        fontSize: 17,
        fontWeight: 'bold',
    },
});
