import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, Image, TouchableOpacity, SafeAreaView, Alert } from 'react-native';
import { Play, Shuffle, Plus, MoreVertical, Trash2, Edit, ArrowLeft } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../theme';
import { usePlayerStore, Song } from '../../store/usePlayerStore';
import { AudiusService } from '../../services/audius.service';
import { AudiusTrack } from '../../types/audius';
import Loader from '../../components/common/Loader';

const PlaylistScreen = ({ route, navigation }: any) => {
  const { playlistId, playlist: initialPlaylist } = route.params || {};
  const { setCurrentSong, setQueue } = usePlayerStore();
  const [loading, setLoading] = useState(true);
  const [tracks, setTracks] = useState<AudiusTrack[]>([]);
  const [playlistDetails, setPlaylistDetails] = useState(initialPlaylist || {
    title: 'Playlist',
    artwork: 'https://api.audius.co/v1/playlists/trending/artwork', // Fallback
    user: 'Audius',
    trackCount: 0
  });

  useEffect(() => {
    fetchPlaylistData();
  }, [playlistId]);

  const fetchPlaylistData = async () => {
    if (!playlistId) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      if (AudiusService && AudiusService.getPlaylistDetails) {
        const data = await AudiusService.getPlaylistDetails(playlistId);
        setTracks(data.tracks || []);
        setPlaylistDetails({
          title: data.playlist_name,
          artwork: data.artwork?.['480x480'] || data.artwork?.['150x150'],
          user: data.user?.name || 'Unknown',
          trackCount: data.track_count || 0,
        });
      }
    } catch (error) {
      console.error('Error fetching playlist details:', error);
      Alert.alert('Error', 'Failed to load playlist tracks.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaySong = (track: AudiusTrack) => {
    const song: Song = {
      id: track.id,
      title: track.title,
      artist: track.user.name,
      artwork: track.artwork['480x480'] || track.artwork['150x150'],
      url: AudiusService.getStreamUrl(track.id),
      duration: track.duration,
    };

    // Set queue to all tracks in playlist
    const queue = tracks.map(t => ({
      id: t.id,
      title: t.title,
      artist: t.user.name,
      artwork: t.artwork['480x480'] || t.artwork['150x150'],
      url: AudiusService.getStreamUrl(t.id),
      duration: t.duration,
    }));

    setQueue(queue);
    setCurrentSong(song);
    navigation.navigate('SongDetails', { song });
  };

  const handlePlayAll = () => {
    if (tracks.length === 0) return;
    handlePlaySong(tracks[0]);
  };

  const renderSongItem = ({ item }: { item: AudiusTrack }) => (
    <TouchableOpacity
      style={styles.songItem}
      onPress={() => handlePlaySong(item)}
    >
      <Image source={{ uri: item.artwork['150x150'] }} style={styles.songArtwork} />
      <View style={styles.songInfo}>
        <Text style={styles.songTitle} numberOfLines={1}>{item.title}</Text>
        <Text style={styles.songArtist} numberOfLines={1}>{item.user.name}</Text>
      </View>
      <TouchableOpacity>
        <MoreVertical color={COLORS.textSecondary} size={20} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) return <Loader />;

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.secondary + '40', COLORS.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.topHeader}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id}
        renderItem={renderSongItem}
        ListHeaderComponent={() => (
          <View style={styles.header}>
            <Image source={{ uri: playlistDetails.artwork }} style={styles.artwork} />
            <Text style={styles.title}>{playlistDetails.title}</Text>
            <Text style={styles.subtitle}>
              {playlistDetails.user} • {playlistDetails.trackCount} songs
            </Text>

            <View style={styles.controls}>
              <TouchableOpacity style={styles.playButton} onPress={handlePlayAll}>
                <Play color={COLORS.white} size={24} fill={COLORS.white} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.shuffleButton}>
                <Shuffle color={COLORS.text} size={24} />
              </TouchableOpacity>
              <View style={{ flex: 1 }} />
              <TouchableOpacity style={styles.actionIcon}>
                <Edit color={COLORS.text} size={24} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.actionIcon}>
                <Trash2 color="#F87171" size={24} />
              </TouchableOpacity>
            </View>
          </View>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>No tracks found in this playlist.</Text>
          </View>
        )}
      />

      <TouchableOpacity style={styles.fab}>
        <Plus color={COLORS.white} size={30} />
      </TouchableOpacity>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topHeader: {
    padding: 10,
    zIndex: 10,
  },
  backButton: {
    padding: 10,
  },
  header: {
    alignItems: 'center',
    padding: 20,
  },
  artwork: {
    width: 200,
    height: 200,
    borderRadius: 12,
    marginBottom: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 8,
    marginBottom: 20,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: 10,
  },
  playButton: {
    backgroundColor: COLORS.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  shuffleButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.card,
    justifyContent: 'center',
    alignItems: 'center',
  },
  actionIcon: {
    padding: 10,
    marginLeft: 10,
  },
  listContent: {
    paddingBottom: 100,
  },
  songItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  songArtwork: {
    width: 48,
    height: 48,
    borderRadius: 4,
  },
  songInfo: {
    flex: 1,
    marginLeft: 16,
  },
  songTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '500',
  },
  songArtist: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 2,
  },
  fab: {
    position: 'absolute',
    bottom: 80,
    right: 20,
    backgroundColor: COLORS.primary,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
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

export default PlaylistScreen;
