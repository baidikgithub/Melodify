import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, SafeAreaView, FlatList, Image } from 'react-native';
import { Search as SearchIcon, Mic, X } from 'lucide-react-native';
import { COLORS } from '../../theme';
import GlassCard from '../../components/common/GlassCard';
import { AudiusService } from '../../services/audius.service';
import { AudiusTrack, AudiusUser, AudiusPlaylist } from '../../types/audius';
import { usePlayerStore, Song } from '../../store/usePlayerStore';
import Loader from '../../components/common/Loader';
import SongCard from '../../components/cards/SongCard';

const CATEGORIES = ['Pop', 'Rock', 'Hip-Hop', 'Jazz', 'Electronic', 'Classical', 'R&B', 'Country'];

const SearchScreen = ({ navigation }: any) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [tracks, setTracks] = useState<AudiusTrack[]>([]);
  const [users, setUsers] = useState<AudiusUser[]>([]);
  const [playlists, setPlaylists] = useState<AudiusPlaylist[]>([]);
  const { setCurrentSong } = usePlayerStore();

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (query) {
        handleSearch();
      } else {
        setTracks([]);
        setUsers([]);
        setPlaylists([]);
      }
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [query]);

  const handleSearch = async () => {
    setLoading(true);
    try {
      const [trackResults, userResults, playlistResults] = await Promise.all([
        AudiusService.searchTracks(query),
        AudiusService.searchArtists(query),
        AudiusService.searchPlaylists(query),
      ]);
      setTracks(trackResults);
      setUsers(userResults);
      setPlaylists(playlistResults);
    } catch (error) {
      console.error('Error searching:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSongPress = (track: AudiusTrack) => {
    const song: Song = {
      id: track.id,
      title: track.title,
      artist: track.user.name,
      artwork: track.artwork['480x480'] || track.artwork['150x150'],
      url: AudiusService.getStreamUrl(track.id),
      duration: track.duration,
    };
    setCurrentSong(song);
    navigation.navigate('SongDetails', { song });
  };

  const renderTrackItem = ({ item }: { item: AudiusTrack }) => (
    <TouchableOpacity style={styles.trackItem} onPress={() => handleSongPress(item)}>
      <Image source={{ uri: item.artwork['150x150'] }} style={styles.trackArtwork} />
      <View style={styles.trackInfo}>
        <Text style={styles.trackTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.trackArtist} numberOfLines={1}>{item.user.name}</Text>
      </View>
    </TouchableOpacity>
  );

  const renderArtistItem = ({ item }: { item: AudiusUser }) => (
    <TouchableOpacity style={styles.artistItem} onPress={() => navigation.navigate('Profile', { userId: item.id })}>
      <Image source={{ uri: item.profile_picture['150x150'] }} style={styles.artistArtwork} />
      <Text style={styles.artistName} numberOfLines={1}>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Search</Text>

        <View style={styles.searchContainer}>
          <View style={styles.searchBar}>
            <SearchIcon color={COLORS.textSecondary} size={20} />
            <TextInput
              placeholder="What do you want to listen to?"
              placeholderTextColor={COLORS.textSecondary}
              style={styles.input}
              value={query}
              onChangeText={setQuery}
            />
            {query ? (
              <TouchableOpacity onPress={() => setQuery('')}>
                <X color={COLORS.textSecondary} size={20} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity>
                <Mic color={COLORS.textSecondary} size={20} />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>

      {loading ? (
        <Loader />
      ) : query ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          {users.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Artists</Text>
              <FlatList
                data={users}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={renderArtistItem}
                contentContainerStyle={styles.artistList}
              />
            </View>
          )}

          {playlists.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Playlists</Text>
              <FlatList
                data={playlists}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <SongCard
                    title={item.playlist_name}
                    artist={item.user.name}
                    artwork={item.artwork['150x150']}
                    onPress={() => navigation.navigate('Playlist', {
                      playlistId: item.id,
                      playlist: {
                        title: item.playlist_name,
                        artwork: item.artwork['480x480'] || item.artwork['150x150']
                      }
                    })}
                  />
                )}
                contentContainerStyle={styles.artistList}
              />
            </View>
          )}

          {tracks.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Tracks</Text>
              <FlatList
                data={tracks}
                scrollEnabled={false}
                keyExtractor={(item) => item.id}
                renderItem={renderTrackItem}
                contentContainerStyle={styles.trackList}
              />
            </View>
          )}

          {tracks.length === 0 && users.length === 0 && playlists.length === 0 && !loading && (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No results found for "{query}"</Text>
            </View>
          )}
        </ScrollView>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
          <Text style={styles.sectionTitle}>Browse All</Text>
          <View style={styles.grid}>
            {CATEGORIES.map((category) => (
              <TouchableOpacity
                key={category}
                style={styles.gridItem}
                onPress={() => setQuery(category)}
              >
                <GlassCard style={styles.categoryCard}>
                  <Text style={styles.categoryText}>{category}</Text>
                </GlassCard>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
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
    padding: 20,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 20,
  },
  searchContainer: {
    marginBottom: 10,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.card,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 50,
  },
  input: {
    flex: 1,
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 10,
  },
  section: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  gridItem: {
    width: '48%',
    marginBottom: 16,
  },
  categoryCard: {
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  artistList: {
    paddingRight: 20,
  },
  artistItem: {
    alignItems: 'center',
    marginRight: 20,
    width: 80,
  },
  artistArtwork: {
    width: 80,
    height: 80,
    borderRadius: 40,
    marginBottom: 8,
  },
  artistName: {
    color: COLORS.text,
    fontSize: 12,
    textAlign: 'center',
  },
  trackList: {
    paddingBottom: 100,
  },
  trackItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  trackArtwork: {
    width: 50,
    height: 50,
    borderRadius: 4,
  },
  trackInfo: {
    marginLeft: 12,
    flex: 1,
  },
  trackTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '500',
  },
  trackArtist: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  emptyContainer: {
    marginTop: 50,
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 16,
  },
});

export default SearchScreen;
