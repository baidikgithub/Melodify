import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  SafeAreaView,
  RefreshControl,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import { ArrowLeft, MoreVertical, Play, Heart, Search, X } from 'lucide-react-native';
import { COLORS } from '../../theme';
import { AudiusService } from '../../services/audius.service';
import { AudiusTrack } from '../../types/audius';
import { usePlayerStore, Song } from '../../store/usePlayerStore';

const TrendingSongsScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [tracks, setTracks] = useState<AudiusTrack[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);
  const { setCurrentSong, setQueue } = usePlayerStore();

  useEffect(() => {
    fetchTrendingTracks();
  }, []);

  const filteredTracks = tracks.filter((t) =>
    t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fetchTrendingTracks = async () => {
    if (!refreshing) setLoading(true);
    setError(null);
    try {
      if (AudiusService && AudiusService.getTrendingTracks) {
        const data = await AudiusService.getTrendingTracks();
        setTracks(data || []);
      }
    } catch (err) {
      console.error('Error fetching trending tracks:', err);
      setError('Failed to load trending songs. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchTrendingTracks();
  };

  const handleSongPress = (track: AudiusTrack) => {
    const song: any = {
      id: track.id,
      title: track.title,
      artist: track.user?.name || 'Unknown Artist',
      artwork: track.artwork?.['480x480'] || track.artwork?.['150x150'] || 'https://audius.co/static-resources/default-track-artwork.png',
      url: AudiusService.getStreamUrl(track.id),
      duration: track.duration,
      genre: track.genre,
      playCount: track.play_count,
    };

    setCurrentSong(song);

    // Update queue with current filtered tracks
    const queue = filteredTracks.map(t => ({
      id: t.id,
      title: t.title,
      artist: t.user?.name || 'Unknown Artist',
      artwork: t.artwork?.['480x480'] || t.artwork?.['150x150'] || 'https://audius.co/static-resources/default-track-artwork.png',
      url: AudiusService.getStreamUrl(t.id),
      duration: t.duration,
      genre: t.genre,
      playCount: t.play_count,
    }));
    setQueue(queue);

    navigation.navigate('SongDetails', { song });
  };

  const renderTrackItem = ({ item, index }: { item: AudiusTrack; index: number }) => (
    <TouchableOpacity
      style={styles.trackItem}
      activeOpacity={0.7}
      onPress={() => handleSongPress(item)}
    >
      <Text style={styles.index}>{index + 1}</Text>
      <Image
        source={{ uri: item.artwork?.['150x150'] || 'https://audius.co/static-resources/default-track-artwork.png' }}
        style={styles.artwork}
      />
      <View style={styles.info}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.artist} numberOfLines={1}>{item.user?.name || 'Unknown Artist'}</Text>
        <View style={styles.statsRow}>
          <Text style={styles.genre}>{item.genre}</Text>
          <Text style={styles.dot}>•</Text>
          <Text style={styles.plays}>{item.play_count?.toLocaleString()} plays</Text>
        </View>
      </View>
      <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <MoreVertical color={COLORS.textSecondary} size={20} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft color={COLORS.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Trending Songs</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.emptyText, { marginTop: 16 }]}>Fetching trending songs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Trending Songs</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search color={COLORS.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search songs or artists..."
            placeholderTextColor={COLORS.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery !== '' && (
            <TouchableOpacity onPress={() => setSearchQuery('')}>
              <X color={COLORS.textSecondary} size={18} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {error ? (
        <View style={styles.centerContainer}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchTrendingTracks}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredTracks}
          keyExtractor={(item) => item.id}
          renderItem={renderTrackItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={() => (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No trending songs found.</Text>
            </View>
          )}
        />
      )}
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
  searchContainer: {
    paddingHorizontal: 20,
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 48,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    marginLeft: 10,
    fontSize: 16,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  listContent: {
    paddingBottom: 100,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  index: {
    color: COLORS.textSecondary,
    fontSize: 14,
    width: 25,
    fontWeight: 'bold',
  },
  artwork: {
    width: 50,
    height: 50,
    borderRadius: 6,
    backgroundColor: COLORS.card,
  },
  info: {
    flex: 1,
    marginLeft: 16,
  },
  title: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 13,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  genre: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '600',
  },
  dot: {
    color: COLORS.textSecondary,
    marginHorizontal: 6,
    fontSize: 10,
  },
  plays: {
    color: COLORS.textSecondary,
    fontSize: 11,
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 15,
    textAlign: 'center',
  },
  errorText: {
    color: COLORS.secondary,
    fontSize: 15,
    textAlign: 'center',
    marginBottom: 16,
  },
  retryButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
  },
  retryText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
});

export default TrendingSongsScreen;
