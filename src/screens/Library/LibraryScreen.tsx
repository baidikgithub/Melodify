import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, SafeAreaView } from 'react-native';
import { Heart, ListMusic, User, Disc, TrendingUp, Music2 } from 'lucide-react-native';
import { COLORS } from '../../theme';

const LIBRARY_OPTIONS = [
  { id: '1', title: 'Liked Songs', icon: Heart, color: COLORS.primary },
  { id: '2', title: 'Playlists', icon: ListMusic, color: '#4ADE80' },
  { id: '3', title: 'Trending Playlists', icon: TrendingUp, color: COLORS.secondary },
  { id: '4', title: 'Trending Songs', icon: Music2, color: COLORS.accent },
  { id: '5', title: 'Artists', icon: User, color: '#F87171' },
  { id: '6', title: 'Albums', icon: Disc, color: '#60A5FA' },
];

const LibraryScreen = ({ navigation }: any) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Your Library</Text>
      </View>

      <FlatList
        data={LIBRARY_OPTIONS}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.listItem}
            onPress={() => {
              if (item.title === 'Trending Playlists') {
                navigation.navigate('TrendingPlaylists');
              } else if (item.title === 'Trending Songs') {
                navigation.navigate('TrendingSongs');
              } else if (item.title === 'Artists') {
                navigation.navigate('Artists');
              } else {
                navigation.navigate('Playlist', {
                  playlist: {
                    title: item.title,
                    artwork: 'https://api.dicebear.com/7.x/avataaars/svg?seed=' + item.title
                  }
                });
              }
            }}
          >
            <View style={[styles.iconContainer, { backgroundColor: item.color + '20' }]}>
              <item.icon color={item.color} size={24} />
            </View>
            <Text style={styles.listItemText}>{item.title}</Text>
          </TouchableOpacity>
        )}
        ListHeaderComponent={() => (
          <View style={styles.recentSection}>
            <Text style={styles.recentTitle}>Recently Added</Text>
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
    padding: 20,
    marginTop: 20,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listItemText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 16,
  },
  recentSection: {
    paddingHorizontal: 20,
    marginTop: 20,
    marginBottom: 10,
  },
  recentTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default LibraryScreen;
