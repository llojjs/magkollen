import { Tabs } from 'expo-router';
import React from 'react';

import { HapticTab } from '@/components/haptic-tab';
import MaterialIcons from '@expo/vector-icons/MaterialIcons';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function TabLayout() {
  const colorScheme = useColorScheme();

  return (
      <Tabs
        screenOptions={{
          headerShown: false,
          // Use default tab button to ensure visibility across platforms
          tabBarStyle: {
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: '#FFFFFF',
            borderTopColor: '#E5DED5',
            height: 70,
            paddingTop: 8,
            paddingBottom: 8,
          },
          tabBarActiveTintColor: '#80A98A',
          tabBarInactiveTintColor: '#7A8E87',
          tabBarLabelStyle: { fontSize: 12 },
          tabBarShowLabel: true,
        }}>
        <Tabs.Screen
          name="index"
          options={{
            title: 'Hem',
            tabBarIcon: ({ color }) => <MaterialIcons name="home" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="add-bowel-entry"
          options={{
            title: 'Lägg till',
            tabBarIcon: ({ color }) => <MaterialIcons name="add-circle" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="daily-info"
          options={{
            title: 'Daglig',
            tabBarIcon: ({ color }) => <MaterialIcons name="eco" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="history"
          options={{
            title: 'Historik',
            tabBarIcon: ({ color }) => <MaterialIcons name="history" size={24} color={color} />,
          }}
        />
        <Tabs.Screen
          name="insights"
          options={{
            title: 'Analys',
            tabBarIcon: ({ color }) => <MaterialIcons name="show-chart" size={24} color={color} />,
          }}
        />
      </Tabs>
  );
}
