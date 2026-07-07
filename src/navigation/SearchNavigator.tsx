import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SearchScreen from '../screens/Search/SearchScreen';
import SongDetailsScreen from '../screens/SongDetails/SongDetailsScreen';

const Stack = createNativeStackNavigator();

const SearchNavigator = () => {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SearchMain" component={SearchScreen} />
      <Stack.Screen name="SongDetails" component={SongDetailsScreen} />
    </Stack.Navigator>
  );
};

export default SearchNavigator;
