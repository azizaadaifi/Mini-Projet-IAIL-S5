
import { Tabs } from 'expo-router';
import { Text } from 'react-native';

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarActiveTintColor: '#8E6D9F',
        tabBarInactiveTintColor: '#A99AAF',

        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E9DFED',
          borderTopWidth: 1,
          height: 68,
          paddingTop: 7,
          paddingBottom: 7,
          elevation: 8,
        },

        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: '600',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Accueil',
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 22 }}>⌂</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Historique',
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 21 }}>▤</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="stats"
        options={{
          title: 'Stats',
          tabBarIcon: ({ color }) => (
            <Text style={{ color, fontSize: 21 }}>▥</Text>
          ),
        }}
      />

      <Tabs.Screen
        name="formulaire"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
  name="detail"
  options={{
    href: null,
  }}
/>
    </Tabs>
  );
}
