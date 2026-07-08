import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Play, Pause, SkipForward } from 'lucide-react-native';
import { usePlayerStore } from '../../store/usePlayerStore';
import { COLORS } from '../../theme';

const MiniPlayer = () => {
  const { currentSong, isPlaying, togglePlay, nextSong } = usePlayerStore();

  if (!currentSong) return null;

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Image source={{ uri: currentSong.artwork }} style={styles.artwork} />
        <View style={styles.textContainer}>
          <Text style={styles.title} numberOfLines={1}>{currentSong.title}</Text>
          <Text style={styles.artist} numberOfLines={1}>{currentSong.artist}</Text>
        </View>
        <View style={styles.controls}>
          <TouchableOpacity onPress={togglePlay} style={styles.controlButton}>
            {isPlaying ? (
              <Pause color={COLORS.text} size={24} fill={COLORS.text} />
            ) : (
              <Play color={COLORS.text} size={24} fill={COLORS.text} />
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.controlButton} onPress={nextSong}>
            <SkipForward color={COLORS.text} size={24} fill={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>
      <View style={styles.progressBar} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 60, // Height of TabBar
    left: 10,
    right: 10,
    height: 60,
    backgroundColor: COLORS.card,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
  },
  artwork: {
    width: 44,
    height: 44,
    borderRadius: 4,
  },
  textContainer: {
    flex: 1,
    marginLeft: 12,
  },
  title: {
    color: COLORS.text,
    fontSize: 14,
    fontWeight: '600',
  },
  artist: {
    color: COLORS.textSecondary,
    fontSize: 12,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    padding: 8,
  },
  progressBar: {
    height: 2,
    backgroundColor: COLORS.primary,
    width: '30%',
  },
});

export default MiniPlayer;
