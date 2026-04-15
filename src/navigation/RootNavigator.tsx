import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import TabNavigator from './TabNavigator';
import DestinationDetailsScreen from '../screens/DestinationDetailsScreen';
import { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="Main" component={TabNavigator} />
      <Stack.Screen name="DestinationDetails" component={DestinationDetailsScreen} />
    </Stack.Navigator>
  );
}
