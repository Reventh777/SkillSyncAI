// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import RoleSelection from './RoleSelection';
import MainJobSeeker from './MainJobSeeker';
import MainProfessional from './MainProfessional';


const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="RoleSelection"
        screenOptions={{ headerShown: false }}
      >
        <Stack.Screen name="RoleSelection" component={RoleSelection} />
        <Stack.Screen name="MainJobSeeker" component={MainJobSeeker} />
        <Stack.Screen name="MainProfessional" component={MainProfessional} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
