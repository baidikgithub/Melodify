import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView } from 'react-native';
import { ArrowLeft, Bell, Music2, UserPlus, Heart } from 'lucide-react-native';
import { COLORS } from '../../theme';

const NOTIFICATIONS = [
  { id: '1', title: 'New Release', message: 'The Weeknd just dropped a new single!', type: 'music', time: '2h ago' },
  { id: '2', title: 'New Follower', message: 'Sarah started following you', type: 'user', time: '5h ago' },
  { id: '3', title: 'Song Liked', message: 'Your playlist "Chill Hits" was liked by Mike', type: 'like', time: '1d ago' },
];

const NotificationsScreen = ({ navigation }: any) => {
  const getIcon = (type: string) => {
    switch (type) {
      case 'music': return <Music2 color={COLORS.primary} size={20} />;
      case 'user': return <UserPlus color={COLORS.accent} size={20} />;
      case 'like': return <Heart color={COLORS.secondary} size={20} />;
      default: return <Bell color={COLORS.textSecondary} size={20} />;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      <FlatList
        data={NOTIFICATIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.notificationItem}>
            <View style={styles.iconContainer}>
              {getIcon(item.type)}
            </View>
            <View style={styles.content}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.message}>{item.message}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  notificationItem: {
    flexDirection: 'row',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  content: {
    flex: 1,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
  },
  message: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
  },
  time: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 8,
  },
});

export default NotificationsScreen;
