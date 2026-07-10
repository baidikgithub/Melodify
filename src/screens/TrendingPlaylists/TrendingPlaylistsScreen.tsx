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
import { ArrowLeft, MoreVertical, Heart, Repeat, Calendar, Search, X } from 'lucide-react-native';
import { COLORS } from '../../theme';
import { AudiusService } from '../../services/audius.service';
import { AudiusPlaylist } from '../../types/audius';
import Loader from '../../components/common/Loader';

const FALLBACK_IMAGE = 'https://audius.co/static-resources/default-playlist-artwork.png';

const TrendingPlaylistsScreen = ({ navigation }: any) => {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [playlists, setPlaylists] = useState<AudiusPlaylist[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPlaylists();
  }, []);

  const filteredPlaylists = playlists.filter((p) =>
    p.playlist_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const fetchPlaylists = async () => {
    if (!refreshing) setLoading(true);
    setError(null);
    try {
      if (AudiusService && AudiusService.getTrendingPlaylists) {
        const data = await AudiusService.getTrendingPlaylists();
        setPlaylists(data || []);
      }
    } catch (err) {
      console.error('Error fetching trending playlists:', err);
      setError('Failed to load trending playlists. Please try again.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchPlaylists();
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    } catch (e) {
      return 'N/A';
    }
  };

  const renderPlaylistItem = ({ item }: { item: AudiusPlaylist }) => {
    const artworkUrl = item.artwork?.['480x480'] || item.artwork?.['150x150'] || FALLBACK_IMAGE;

    return (
      <TouchableOpacity
        style={styles.card}
        activeOpacity={0.8}
        onPress={() =>
          navigation.navigate('Playlist', {
            playlistId: item.id,
            playlist: {
              title: item.playlist_name,
              artwork: artworkUrl,
            },
          })
        }
      >
        <Image source={{ uri: artworkUrl }} style={styles.cardArtwork} resizeMode="cover" />
        <View style={styles.cardContent}>
          <View style={styles.cardHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.playlist_name || 'Untitled Playlist'}
              </Text>
              <Text style={styles.cardSubtitle} numberOfLines={1}>
                By {item.user?.name || 'Unknown Creator'}
              </Text>
            </View>
            <TouchableOpacity hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
              <MoreVertical color={COLORS.textSecondary} size={20} />
            </TouchableOpacity>
          </View>

          <View style={styles.statsRow}>
            <View style={styles.stat}>
              <Text style={styles.statValue}>{item.track_count || 0}</Text>
              <Text style={styles.statLabel}>Tracks</Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <View style={styles.iconStat}>
                <Heart color={COLORS.secondary} size={12} fill={COLORS.secondary} />
                <Text style={styles.statValueSmall}>{item.favorite_count || 0}</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.stat}>
              <View style={styles.iconStat}>
                <Repeat color={COLORS.primary} size={12} />
                <Text style={styles.statValueSmall}>{item.repost_count || 0}</Text>
              </View>
            </View>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.dateRow}>
              <Calendar color={COLORS.textSecondary} size={12} />
              <Text style={styles.dateText}>Updated: {formatDate(item.updated_at)}</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <ArrowLeft color={COLORS.text} size={24} />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Trending Playlists</Text>
          <View style={{ width: 24 }} />
        </View>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={[styles.emptyText, { marginTop: 16 }]}>Fetching trending playlists...</Text>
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
        <Text style={styles.headerTitle}>Trending Playlists</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Search color={COLORS.textSecondary} size={20} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search playlists or artists..."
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
          <TouchableOpacity style={styles.retryButton} onPress={fetchPlaylists}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={filteredPlaylists}
          keyExtractor={(item) => item.id}
          renderItem={renderPlaylistItem}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
          }
          ListEmptyComponent={() => (
            <View style={styles.centerContainer}>
              <Text style={styles.emptyText}>No trending playlists found at the moment.</Text>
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
    paddingHorizontal: 16,
    marginBottom: 8,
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
    padding: 16,
    paddingBottom: 100,
  },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    marginBottom: 20,
    overflow: 'hidden',
    flexDirection: 'row',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  cardArtwork: {
    width: 120,
    height: 120,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  cardContent: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  cardTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  cardSubtitle: {
    color: COLORS.textSecondary,
    fontSize: 13,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  stat: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: 'bold',
  },
  statValueSmall: {
    color: COLORS.text,
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  iconStat: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  divider: {
    width: 1,
    height: 15,
    backgroundColor: 'rgba(255,255,255,0.1)',
    marginHorizontal: 12,
  },
  cardFooter: {
    marginTop: 8,
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  dateText: {
    color: COLORS.textSecondary,
    fontSize: 11,
    marginLeft: 4,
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

export default TrendingPlaylistsScreen;
