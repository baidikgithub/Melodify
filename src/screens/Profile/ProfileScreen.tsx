import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, SafeAreaView, FlatList } from 'react-native';
import { Settings, LogOut, ChevronRight, Play, Heart, MoreVertical } from 'lucide-react-native';
import { COLORS } from '../../theme';
import { useAuthStore } from '../../store/useAuthStore';
import { AudiusService } from '../../services/audius.service';
import { AudiusUser, AudiusTrack } from '../../types/audius';
import { usePlayerStore, Song } from '../../store/usePlayerStore';
import Loader from '../../components/common/Loader';

const ProfileScreen = ({ route, navigation }: any) => {
  const userId = route.params?.userId;
  const logout = useAuthStore(state => state.logout);
  const { setCurrentSong, setQueue } = usePlayerStore();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<AudiusUser | null>(null);
  const [tracks, setTracks] = useState<AudiusTrack[]>([]);
  const [albums, setAlbums] = useState<AudiusPlaylist[]>([]);

  const isArtist = !!userId;

  useEffect(() => {
    if (isArtist) {
      fetchArtistData();
    } else {
      setLoading(false);
    }
  }, [userId]);

  const fetchArtistData = async () => {
    setLoading(true);
    try {
      const [userData, userTracks, userAlbums] = await Promise.all([
        AudiusService.getArtistDetails(userId),
        AudiusService.getArtistTracks(userId),
        AudiusService.getArtistAlbums(userId),
      ]);
      setUser(userData);
      setTracks(userTracks);
      setAlbums(userAlbums.filter(p => p.is_album));
    } catch (error) {
      console.error('Error fetching artist data:', error);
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

  if (loading) return <Loader />;

  if (isArtist && user) {
    return (
      <SafeAreaView style={styles.container}>
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Image
              source={{ uri: user.profile_picture['480x480'] || user.profile_picture['150x150'] }}
              style={styles.avatar}
            />
            <Text style={styles.username}>{user.name}</Text>
            <Text style={styles.email}>@{user.handle}</Text>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.track_count}</Text>
                <Text style={styles.statLabel}>Tracks</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.follower_count}</Text>
                <Text style={styles.statLabel}>Followers</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statValue}>{user.following_count}</Text>
                <Text style={styles.statLabel}>Following</Text>
              </View>
            </View>

            <View style={styles.artistActions}>
              <TouchableOpacity style={styles.followButton}>
                <Text style={styles.followButtonText}>Follow</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.playAllButton} onPress={() => tracks.length > 0 && handlePlaySong(tracks[0])}>
                <Play color={COLORS.white} size={20} fill={COLORS.white} />
              </TouchableOpacity>
            </View>

            {user.bio && (
              <Text style={styles.bio} numberOfLines={3}>{user.bio}</Text>
            )}
          </View>

          {albums.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Albums</Text>
              <FlatList
                data={albums}
                horizontal
                showsHorizontalScrollIndicator={false}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View style={{ marginLeft: 20 }}>
                    <Image source={{ uri: item.artwork['150x150'] }} style={styles.albumArtwork} />
                    <Text style={styles.albumTitle} numberOfLines={1}>{item.playlist_name}</Text>
                  </View>
                )}
              />
            </View>
          )}

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Popular Tracks</Text>
            {tracks.map((track) => (
              <TouchableOpacity key={track.id} style={styles.songItem} onPress={() => handlePlaySong(track)}>
                <Image source={{ uri: track.artwork['150x150'] }} style={styles.songArtwork} />
                <View style={styles.songInfo}>
                  <Text style={styles.songTitle} numberOfLines={1}>{track.title}</Text>
                  <Text style={styles.songArtist} numberOfLines={1}>{track.user.name}</Text>
                </View>
                <MoreVertical color={COLORS.textSecondary} size={20} />
              </TouchableOpacity>
            ))}
          </View>
          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>
        <View style={styles.header}>
          <Image
            source={{ uri: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user' }}
            style={styles.avatar}
          />
          <Text style={styles.username}>John Doe</Text>
          <Text style={styles.email}>john.doe@example.com</Text>

          <TouchableOpacity style={styles.editButton}>
            <Text style={styles.editButtonText}>Edit Profile</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.statsContainer}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>124</Text>
            <Text style={styles.statLabel}>Playlists</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>5.2k</Text>
            <Text style={styles.statLabel}>Followers</Text>
          </View>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>890</Text>
            <Text style={styles.statLabel}>Following</Text>
          </View>
        </View>

        <View style={styles.menuContainer}>
          <TouchableOpacity
            style={styles.menuItem}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.menuItemLeft}>
              <Settings color={COLORS.textSecondary} size={20} />
              <Text style={styles.menuItemText}>Settings</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.menuItem}
            onPress={logout}
          >
            <View style={styles.menuItemLeft}>
              <LogOut color="#F87171" size={20} />
              <Text style={[styles.menuItemText, { color: '#F87171' }]}>Logout</Text>
            </View>
            <ChevronRight color={COLORS.textSecondary} size={20} />
          </TouchableOpacity>
        </View>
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
    alignItems: 'center',
    padding: 30,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: COLORS.card,
  },
  username: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  email: {
    color: COLORS.textSecondary,
    fontSize: 14,
    marginTop: 4,
    textAlign: 'center',
  },
  editButton: {
    marginTop: 20,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.primary,
  },
  editButtonText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 20,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    width: '100%',
    marginTop: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statValue: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: 'bold',
  },
  statLabel: {
    color: COLORS.textSecondary,
    fontSize: 12,
    marginTop: 4,
  },
  menuContainer: {
    marginTop: 20,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.05)',
  },
  menuItemLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  menuItemText: {
    color: COLORS.text,
    fontSize: 16,
    marginLeft: 16,
  },
  artistActions: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 20,
    gap: 16,
  },
  followButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 12,
    borderRadius: 25,
  },
  followButtonText: {
    color: COLORS.white,
    fontWeight: 'bold',
  },
  playAllButton: {
    backgroundColor: COLORS.card,
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  section: {
    marginTop: 20,
  },
  sectionTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginLeft: 20,
    marginBottom: 16,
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
  bio: {
    color: COLORS.textSecondary,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    paddingHorizontal: 20,
    lineHeight: 20,
  },
  albumArtwork: {
    width: 120,
    height: 120,
    borderRadius: 8,
  },
  albumTitle: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    width: 120,
  },
});

export default ProfileScreen;
