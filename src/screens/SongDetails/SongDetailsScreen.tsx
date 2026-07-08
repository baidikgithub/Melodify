import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { ArrowLeft, MoreVertical, Play, Heart, Share2, Download } from 'lucide-react-native';
import LinearGradient from 'react-native-linear-gradient';
import { COLORS } from '../../theme';
import { usePlayerStore } from '../../store/usePlayerStore';

const SongDetailsScreen = ({ route, navigation }: any) => {
  const { song } = route.params;
  const setCurrentSong = usePlayerStore(state => state.setCurrentSong);

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary + '40', COLORS.background]}
        style={StyleSheet.absoluteFill}
      />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <ArrowLeft color={COLORS.text} size={24} />
        </TouchableOpacity>
        <TouchableOpacity>
          <MoreVertical color={COLORS.text} size={24} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Image source={{ uri: song.artwork }} style={styles.artwork} />

        <View style={styles.info}>
          <Text style={styles.title}>{song.title}</Text>
          <Text style={styles.artist}>{song.artist}</Text>
          <View style={styles.metaRow}>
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

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.playButton}
            onPress={() => setCurrentSong(song)}
          >
            <Play color={COLORS.white} size={24} fill={COLORS.white} />
            <Text style={styles.playButtonText}>Play</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconAction}>
            <Heart color={COLORS.text} size={24} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconAction}>
            <Download color={COLORS.text} size={24} />
          </TouchableOpacity>

          <TouchableOpacity style={styles.iconAction}>
            <Share2 color={COLORS.text} size={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.lyricsContainer}>
          <Text style={styles.lyricsTitle}>Lyrics</Text>
          <Text style={styles.lyricsText}>
            Lyrics integration would go here. Fetching from backend...
          </Text>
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
  },
  content: {
    alignItems: 'center',
    padding: 20,
  },
  artwork: {
    width: 300,
    height: 300,
    borderRadius: 20,
    marginBottom: 30,
  },
  info: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    color: COLORS.text,
    fontSize: 28,
    fontWeight: 'bold',
    textAlign: 'center',
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 18,
    marginTop: 8,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
  },
  genreBadge: {
    backgroundColor: COLORS.primary + '30',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    marginRight: 12,
  },
  genreText: {
    color: COLORS.primary,
    fontSize: 14,
    fontWeight: 'bold',
  },
  playCountText: {
    color: COLORS.textSecondary,
    fontSize: 14,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginBottom: 40,
  },
  playButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: 40,
    paddingVertical: 15,
    borderRadius: 30,
    alignItems: 'center',
  },
  playButtonText: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  iconAction: {
    padding: 10,
    backgroundColor: COLORS.card,
    borderRadius: 50,
  },
  lyricsContainer: {
    width: '100%',
    padding: 20,
    backgroundColor: COLORS.card,
    borderRadius: 20,
  },
  lyricsTitle: {
    color: COLORS.text,
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  lyricsText: {
    color: COLORS.textSecondary,
    fontSize: 16,
    lineHeight: 24,
  },
});

export default SongDetailsScreen;
