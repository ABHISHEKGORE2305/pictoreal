import { useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { Alert, FlatList, RefreshControl, StyleSheet, Text, TouchableOpacity, View, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { deleteReport, getAllReports, Report } from '../src/services/reportservice';

export default function ReportsListScreen() {
    const router = useRouter();
    const [reports, setReports] = useState<Report[]>([]);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    const loadReports = async () => {
        try {
            const allReports = await getAllReports();
            setReports(allReports);
        } catch (error) {
            console.error('Failed to load reports:', error);
            Alert.alert('Error', 'Failed to load reports');
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => {
        loadReports();
    }, []);

    const onRefresh = useCallback(() => {
        setRefreshing(true);
        loadReports();
    }, []);

    const handleDelete = (report: Report) => {
        Alert.alert(
            'Delete Report',
            `Are you sure you want to delete "${report.title}"?`,
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Delete',
                    style: 'destructive',
                    onPress: async () => {
                        try {
                            await deleteReport(report._id);
                            await loadReports();
                            Alert.alert('Success', 'Report deleted');
                        } catch (error) {
                            Alert.alert('Error', 'Failed to delete report');
                        }
                    },
                },
            ]
        );
    };

    const formatDate = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
    };

    const renderReport = ({ item }: { item: Report }) => (
        <View style={styles.reportCard}>
            <View style={styles.reportHeader}>
                <View style={styles.reportTitleContainer}>
                    <View style={styles.reportIcon}>
                        <Ionicons name="document-text" size={20} color="#667eea" />
                    </View>
                    <Text style={styles.reportTitle}>{item.title}</Text>
                </View>
                <TouchableOpacity
                    style={styles.deleteButton}
                    onPress={() => handleDelete(item)}
                    activeOpacity={0.7}
                >
                    <Ionicons name="trash-outline" size={20} color="#ff6b6b" />
                </TouchableOpacity>
            </View>
            <Text style={styles.reportDescription}>{item.description}</Text>
            <View style={styles.reportFooter}>
                <View style={styles.dateContainer}>
                    <Ionicons name="time-outline" size={14} color="#999" />
                    <Text style={styles.reportDate}>{formatDate(item.createdAt)}</Text>
                </View>
            </View>
        </View>
    );

    return (
        <View style={styles.container}>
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
                        <Text style={styles.headerTitle}>All Reports</Text>
                        <Text style={styles.headerSubtitle}>{reports.length} {reports.length === 1 ? 'report' : 'reports'}</Text>
                    </View>
                    <View style={styles.placeholder} />
                </View>
            </LinearGradient>

            {loading ? (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#667eea" />
                    <Text style={styles.loadingText}>Loading reports...</Text>
                </View>
            ) : reports.length === 0 ? (
                <View style={styles.centerContainer}>
                    <View style={styles.emptyIconContainer}>
                        <Ionicons name="document-outline" size={64} color="#ccc" />
                    </View>
                    <Text style={styles.emptyText}>No reports yet</Text>
                    <Text style={styles.emptySubtext}>Create your first report to get started!</Text>
                    <TouchableOpacity
                        style={styles.createFirstButton}
                        onPress={() => router.push('/')}
                        activeOpacity={0.8}
                    >
                        <LinearGradient
                            colors={['#667eea', '#764ba2']}
                            style={styles.createFirstButtonGradient}
                        >
                            <Ionicons name="add-circle" size={20} color="#fff" style={styles.buttonIcon} />
                            <Text style={styles.createFirstButtonText}>Create Report</Text>
                        </LinearGradient>
                    </TouchableOpacity>
                </View>
            ) : (
                <FlatList
                    data={reports}
                    renderItem={renderReport}
                    keyExtractor={(item) => item._id}
                    contentContainerStyle={styles.listContent}
                    refreshControl={
                        <RefreshControl 
                            refreshing={refreshing} 
                            onRefresh={onRefresh}
                            tintColor="#667eea"
                            colors={['#667eea']}
                        />
                    }
                    showsVerticalScrollIndicator={false}
                />
            )}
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
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 16,
        fontSize: 16,
        color: '#666',
    },
    emptyIconContainer: {
        marginBottom: 24,
    },
    emptyText: {
        fontSize: 22,
        fontWeight: '600',
        color: '#333',
        marginBottom: 8,
    },
    emptySubtext: {
        fontSize: 15,
        color: '#999',
        textAlign: 'center',
        marginBottom: 32,
    },
    createFirstButton: {
        borderRadius: 12,
        overflow: 'hidden',
        shadowColor: '#667eea',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 5,
    },
    createFirstButtonGradient: {
        paddingVertical: 14,
        paddingHorizontal: 28,
        flexDirection: 'row',
        alignItems: 'center',
    },
    buttonIcon: {
        marginRight: 8,
    },
    createFirstButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    listContent: {
        padding: 20,
        paddingTop: 20,
    },
    reportCard: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.08,
        shadowRadius: 12,
        elevation: 4,
        borderLeftWidth: 4,
        borderLeftColor: '#667eea',
    },
    reportHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: 12,
    },
    reportTitleContainer: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
    },
    reportIcon: {
        width: 36,
        height: 36,
        borderRadius: 18,
        backgroundColor: '#667eea15',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    reportTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        flex: 1,
    },
    deleteButton: {
        padding: 8,
        borderRadius: 8,
        backgroundColor: '#ff6b6b15',
    },
    reportDescription: {
        fontSize: 15,
        color: '#666',
        marginBottom: 16,
        lineHeight: 22,
    },
    reportFooter: {
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#f0f0f0',
    },
    dateContainer: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    reportDate: {
        fontSize: 13,
        color: '#999',
        marginLeft: 6,
    },
});
