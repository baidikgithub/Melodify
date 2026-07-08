import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, Dimensions, SafeAreaView } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { Play, Pause, SkipBack, SkipForward, Heart, Shuffle, Repeat, ChevronDown } from 'lucide-react-native';
import { usePlayerStore } from '../../store/usePlayerStore';
import { COLORS } from '../../theme';

const { width } = Dimensions.get('window');

interface PlayerSong extends Song {
  genre?: string;
  playCount?: number;
}

const PlayerScreen = ({ navigation }: any) => {
  const { currentSong, isPlaying, togglePlay, nextSong, previousSong } = usePlayerStore() as any;
  const song = currentSong as PlayerSong;

  if (!song) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyText}>No song playing</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary + '50', COLORS.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ChevronDown color={COLORS.text} size={28} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Now Playing</Text>
        <View style={{ width: 28 }} />
      </View>

      <View style={styles.artworkContainer}>
        <Image source={{ uri: song.artwork }} style={styles.artwork} />
      </View>

      <View style={styles.infoContainer}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>{song.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{song.artist}</Text>
          <View style={styles.metaContainer}>
            {song.genre && (
              <View style={styles.genreBadge}>
                <Text style={styles.genreText}>{song.genre}</Text>
              </View>
            )}
            {song.playCount !== undefined && (
              <Text style={styles.playCountText}>
                {song.playCount.toLocaleString()} plays
              </Text>
            )}
          </View>
        </View>
        <TouchableOpacity>
          <Heart color={COLORS.primary} size={28} />
        </TouchableOpacity>
      </View>

      <View style={styles.progressContainer}>
        <View style={styles.progressBar}>
          <View style={[styles.progressIndicator, { width: '40%' }]} />
        </View>
        <View style={styles.timeContainer}>
          <Text style={styles.timeText}>1:42</Text>
          <Text style={styles.timeText}>
            {currentSong.duration ? `-${Math.floor(currentSong.duration / 60)}:${(currentSong.duration % 60).toString().padStart(2, '0')}` : '0:00'}
          </Text>
        </View>
      </View>

      <View style={styles.controlsContainer}>
        <TouchableOpacity>
          <Shuffle color={COLORS.textSecondary} size={24} />
        </TouchableOpacity>

        <TouchableOpacity onPress={previousSong}>
          <SkipBack color={COLORS.text} size={36} fill={COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity onPress={togglePlay} style={styles.playButton}>
          {isPlaying ? (
            <Pause color={COLORS.white} size={36} fill={COLORS.white} />
          ) : (
            <Play color={COLORS.white} size={36} fill={COLORS.white} />
          )}
        </TouchableOpacity>

        <TouchableOpacity onPress={nextSong}>
          <SkipForward color={COLORS.text} size={36} fill={COLORS.text} />
        </TouchableOpacity>

        <TouchableOpacity>
          <Repeat color={COLORS.textSecondary} size={24} />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyText: {
    color: COLORS.textSecondary,
    fontSize: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  headerTitle: {
    color: COLORS.text,
    fontSize: 16,
    fontWeight: '600',
  },
  artworkContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  artwork: {
    width: width * 0.8,
    height: width * 0.8,
    borderRadius: 20,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.5,
    shadowRadius: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    marginTop: 40,
  },
  title: {
    color: COLORS.text,
    fontSize: 24,
    fontWeight: 'bold',
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 18,
    marginTop: 4,
  },
  metaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  genreBadge: {
    backgroundColor: COLORS.primary + '30',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginRight: 10,
  },
  genreText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: 'bold',
  },
  playCountText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  progressContainer: {
    paddingHorizontal: 30,
    marginTop: 30,
  },
  progressBar: {
    height: 4,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 2,
  },
  progressIndicator: {
    height: 4,
    backgroundColor: COLORS.primary,
    borderRadius: 2,
  },
  timeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
  },
  timeText: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  controlsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 30,
    marginTop: 40,
  },
  playButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: COLORS.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default PlayerScreen;
