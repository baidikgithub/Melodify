import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, SafeAreaView, RefreshControl, TouchableOpacity } from 'react-native';
import { Bell } from 'lucide-react-native';
import { COLORS } from '../../theme';
import SongCard from '../../components/cards/SongCard';
import ArtistCard from '../../components/cards/ArtistCard';
import { usePlayerStore, Song } from '../../store/usePlayerStore';
import Loader from '../../components/common/Loader';
import { AudiusService } from '../../services/audius.service';
import { AudiusTrack, AudiusPlaylist, AudiusUser } from '../../types/audius';

const HomeScreen = ({ navigation }: any) => {
  const { setCurrentSong, setQueue } = usePlayerStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trendingTracks, setTrendingTracks] = useState<AudiusTrack[]>([]);
  const [trendingPlaylists, setTrendingPlaylists] = useState<AudiusPlaylist[]>([]);
  const [trendingArtists, setTrendingArtists] = useState<AudiusUser[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!refreshing) setLoading(true);
    try {
      const [tracks, playlists, artists] = await Promise.all([
        AudiusService.getTrendingTracks(),
        AudiusService.getTrendingPlaylists(),
        AudiusService.getTrendingArtists(),
      ]);
      setTrendingTracks(tracks);
      setTrendingPlaylists(playlists);
      setTrendingArtists(artists);
    } catch (error) {
      console.error('Error loading Home data:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleSongPress = (track: AudiusTrack) => {
    const song: any = {
      id: track.id,
      title: track.title,
      artist: track.user.name,
      artwork: track.artwork['480x480'] || track.artwork['150x150'],
      url: AudiusService.getStreamUrl(track.id),
      duration: track.duration,
      genre: track.genre,
      playCount: track.play_count,
    };
    setCurrentSong(song);

    // Also update queue with current trending tracks
    const queue = trendingTracks.map(t => ({
      id: t.id,
      title: t.title,
      artist: t.user.name,
      artwork: t.artwork['480x480'] || t.artwork['150x150'],
      url: AudiusService.getStreamUrl(t.id),
      duration: t.duration,
      genre: t.genre,
      playCount: t.play_count,
    }));
    setQueue(queue);

    navigation.navigate('SongDetails', { song });
  };

  const handlePlaylistPress = (playlist: AudiusPlaylist) => {
    navigation.navigate('Playlist', {
      playlistId: playlist.id,
      playlist: {
        title: playlist.playlist_name,
        artwork: playlist.artwork['480x480'] || playlist.artwork['150x150']
      }
    });
  };

  if (loading && !refreshing) {
    return <Loader />;
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.primary} />
        }
      >
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.greeting}>Good Morning</Text>
              <Text style={styles.subtitle}>Discover something new</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
              <Bell color={COLORS.text} size={28} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trending Tracks</Text>
          <FlatList
            data={trendingTracks}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <SongCard
                title={item.title}
                artist={item.user.name}
                artwork={item.artwork['150x150']}
                onPress={() => handleSongPress(item)}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Trending Playlists</Text>
          <FlatList
            data={trendingPlaylists}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <SongCard
                title={item.playlist_name}
                artist={item.user.name}
                artwork={item.artwork['150x150']}
                onPress={() => handlePlaylistPress(item)}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Featured Artists</Text>
          <FlatList
            data={trendingArtists}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ArtistCard
                name={item.name}
                image={item.profile_picture['150x150']}
                onPress={() => navigation.navigate('Profile', { userId: item.id })}
              />
            )}
            contentContainerStyle={styles.listContent}
          />
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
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
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  greeting: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 20,
    marginBottom: 16,
  },
  listContent: {
    paddingLeft: 20,
  },
});

export default HomeScreen;
