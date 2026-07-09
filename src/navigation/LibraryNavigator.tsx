import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import LibraryScreen from '../screens/Library/LibraryScreen';
import ArtistsScreen from '../screens/Library/ArtistsScreen';
import PlaylistScreen from '../screens/Playlist/PlaylistScreen';
import SongDetailsScreen from '../screens/SongDetails/SongDetailsScreen';
import TrendingPlaylistsScreen from '../screens/TrendingPlaylists/TrendingPlaylistsScreen';
import TrendingSongsScreen from '../screens/TrendingSongs/TrendingSongsScreen';

const Stack = createNativeStackNavigator();

const LibraryNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="LibraryMain" component={LibraryScreen} />
      <Stack.Screen name="Artists" component={ArtistsScreen} />
      <Stack.Screen name="Playlist" component={PlaylistScreen} />
      <Stack.Screen name="SongDetails" component={SongDetailsScreen} />
      <Stack.Screen name="TrendingPlaylists" component={TrendingPlaylistsScreen} />
      <Stack.Screen name="TrendingSongs" component={TrendingSongsScreen} />
    </Stack.Navigator>
  );
};

export default LibraryNavigator;
