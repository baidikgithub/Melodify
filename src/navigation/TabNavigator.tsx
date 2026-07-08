import React from 'react';
import { View, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Home, Search, Library, PlayCircle, User } from 'lucide-react-native';
import HomeNavigator from './HomeNavigator';
import SearchNavigator from './SearchNavigator';
import LibraryNavigator from './LibraryNavigator';
import PlayerScreen from '../screens/Player/PlayerScreen';
import ProfileNavigator from './ProfileNavigator';
import MiniPlayer from '../components/player/MiniPlayer';
import { COLORS } from '../theme';

const Tab = createBottomTabNavigator();

const TabNavigator = () => {
  return (
    <View style={{ flex: 1 }}>
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: COLORS.card,
            borderTopWidth: 0,
            elevation: 0,
            height: 60,
            paddingBottom: 10,
          },
          tabBarActiveTintColor: COLORS.primary,
          tabBarInactiveTintColor: COLORS.textSecondary,
        }}
      >
        <Tab.Screen
          name="Home"
          component={HomeNavigator}
          options={{
            tabBarIcon: ({ color, size }) => <Home color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Search"
          component={SearchNavigator}
          options={{
            tabBarIcon: ({ color, size }) => <Search color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Player"
          component={PlayerScreen}
          options={{
            tabBarIcon: ({ color, size }) => <PlayCircle color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Library"
          component={LibraryNavigator}
          options={{
            tabBarIcon: ({ color, size }) => <Library color={color} size={size} />,
          }}
        />
        <Tab.Screen
          name="Profile"
          component={ProfileNavigator}
          options={{
            tabBarIcon: ({ color, size }) => <User color={color} size={size} />,
          }}
        />
      </Tab.Navigator>
      <MiniPlayer />
    </View>
  );
};

export default TabNavigator;

