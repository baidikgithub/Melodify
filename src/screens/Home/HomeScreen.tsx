import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, FlatList, SafeAreaView, RefreshControl, TouchableOpacity } from 'react-native';
import { Bell, Music } from 'lucide-react-native';
import { COLORS } from '../../theme';
import SongCard from '../../components/cards/SongCard';
import ArtistCard from '../../components/cards/ArtistCard';
import { usePlayerStore } from '../../store/usePlayerStore';
import { useArtistStore } from '../../store/useArtistStore';
import Loader from '../../components/common/Loader';
import { AudiusService } from '../../services/audius.service';
import { AudiusTrack, AudiusPlaylist } from '../../types/audius';
import { MusicBrainzArtist } from '../../types/musicbrainz';
import { ChevronRight } from 'lucide-react-native';

const HomeScreen = ({ navigation }: any) => {
  const { setCurrentSong, setQueue } = usePlayerStore();
  const { artists, fetchArtists } = useArtistStore();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [trendingTracks, setTrendingTracks] = useState<AudiusTrack[]>([]);
  const [trendingPlaylists, setTrendingPlaylists] = useState<AudiusPlaylist[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    if (!refreshing) setLoading(true);
    try {
      const results = await Promise.allSettled([
        AudiusService.getTrendingTracks(),
        AudiusService.getTrendingPlaylists(),
        fetchArtists(true),
      ]);

      const [tracksRes, playlistsRes, artistsRes] = results;

      if (tracksRes.status === 'fulfilled') {
        setTrendingTracks(tracksRes.value || []);
      } else {
        console.error('Error loading trending tracks:', tracksRes.reason);
      }

      if (playlistsRes.status === 'fulfilled') {
        setTrendingPlaylists(playlistsRes.value || []);
      } else {
        console.error('Error loading trending playlists:', playlistsRes.reason);
      }

      if (artistsRes.status === 'rejected') {
        console.error('Error loading top artists:', artistsRes.reason);
      }

    } catch (error) {
      console.error('Critical error loading Home data:', error);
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
              <View style={styles.brandContainer}>
                <Music color={COLORS.primary} size={32} style={styles.logo} />
                <Text style={styles.greeting}>Melodify</Text>
              </View>
              <Text style={styles.subtitle}>Discover something new</Text>
            </View>
            <TouchableOpacity onPress={() => navigation.navigate('Notifications')}>
              <Bell color={COLORS.text} size={28} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Songs</Text>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate('Library', { screen: 'TrendingSongs' })}
            >
              <Text style={styles.moreText}>More</Text>
              <ChevronRight color={COLORS.primary} size={16} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={trendingTracks.slice(0, 5)}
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
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Trending Playlists</Text>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate('Library', { screen: 'TrendingPlaylists' })}
            >
              <Text style={styles.moreText}>More</Text>
              <ChevronRight color={COLORS.primary} size={16} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={trendingPlaylists.slice(0, 5)}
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
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Top Artists</Text>
            <TouchableOpacity
              style={styles.moreButton}
              onPress={() => navigation.navigate('Library', { screen: 'Artists' })}
            >
              <Text style={styles.moreText}>More</Text>
              <ChevronRight color={COLORS.primary} size={16} />
            </TouchableOpacity>
          </View>
          <FlatList
            data={artists.slice(0, 5)}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ArtistCard
                name={item.name}
                type={item.type}
                country={item.country}
                disambiguation={item.disambiguation}
                onPress={() => {}}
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
  brandContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    marginRight: 10,
  },
  subtitle: {
    color: COLORS.textSecondary,
    fontSize: 16,
    marginTop: 4,
  },
  section: {
    marginTop: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
  },
  moreButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moreText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
    marginRight: 4,
  },
  listContent: {
    paddingLeft: 20,
  },
});

export default HomeScreen;
