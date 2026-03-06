import React from 'react';
import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../contexts/AuthContext';

export default function TabsLayout() {
  const { user } = useAuth();
  const canOwn = user?.role === 'owner' || user?.role === 'both';
  const canHire = user?.role === 'hirer' || user?.role === 'both';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
          height: 88,
          paddingBottom: 32,
          paddingTop: 8,
        },
      }}
    >
      {canHire && (
        <Tabs.Screen
          name="search"
          options={{
            title: 'Search',
            tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} />,
          }}
        />
      )}
      {canHire && (
        <Tabs.Screen
          name="bookings"
          options={{
            title: 'My Bookings',
            tabBarIcon: ({ color, size }) => <Ionicons name="calendar" size={size} color={color} />,
          }}
        />
      )}
      {canOwn && (
        <Tabs.Screen
          name="listings"
          options={{
            title: 'My Listings',
            tabBarIcon: ({ color, size }) => <Ionicons name="list" size={size} color={color} />,
          }}
        />
      )}
      {canOwn && (
        <Tabs.Screen
          name="rentals"
          options={{
            title: 'Rentals',
            tabBarIcon: ({ color, size }) => <Ionicons name="briefcase" size={size} color={color} />,
          }}
        />
      )}
      <Tabs.Screen
        name="profile"
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="listing-detail"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="create-listing"
        options={{
          href: null,
        }}
      />
      <Tabs.Screen
        name="edit-listing"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}
