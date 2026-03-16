import 'react-native-gesture-handler';
import 'react-native-reanimated';
import React, { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createDrawerNavigator } from '@react-navigation/drawer';
import * as SecureStore from 'expo-secure-store';
import { LogOut, Brain, CheckSquare, MessageCircle, History, Zap } from 'lucide-react-native';

// Import Screens & Components
import Auth from './components/Auth';
import NeuralNotes from './components/NeuralNotes';
import TodoScreen from './screens/TodoScreen';
import SmartieChat from './screens/SmartieChat';
import QuizComponent from './components/QuizComponent';
import HistoryScreen from './screens/HistoryScreen';
import PYQPredictor from './screens/PYQPredictor';

const Drawer = createDrawerNavigator();

export default function App() {
  const [token, setToken] = useState(null);
  const [result, setResult] = useState(''); // Shared analysis result
  const [activeTitle, setActiveTitle] = useState('Study Buddy');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkToken = async () => {
      const savedToken = await SecureStore.getItemAsync('userToken');
      if (savedToken) setToken(savedToken);
    };
    checkToken();
  }, []);

  const handleLogout = async () => {
    await SecureStore.deleteItemAsync('userToken');
    setToken(null);
    setResult('');
    setActiveTitle('Study Buddy');
  };

  if (!token) {
    return (
      <View style={styles.root}>
        <Auth onLoginSuccess={(t) => setToken(t)} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Drawer.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: '#0a0a0a', borderBottomWidth: 1, borderBottomColor: '#222' },
          headerTintColor: '#00f2ff',
          drawerStyle: { backgroundColor: '#111', width: 260 },
          drawerActiveTintColor: '#00f2ff',
          drawerInactiveTintColor: '#aaa',
          headerRight: () => (
            <TouchableOpacity style={{ marginRight: 15 }} onPress={handleLogout}>
              <LogOut color="#ff4d4d" size={20} />
            </TouchableOpacity>
          ),
        }}
      >
        {/* 1. MAIN UPLOADER */}
        <Drawer.Screen 
          name="Neural Notes" 
          options={{ drawerIcon: ({color}) => <Brain color={color} size={20}/> }}
        >
          {() => (
            <NeuralNotes 
              result={result}
              setResult={setResult}
              loading={loading}
              setLoading={setLoading}
              setActiveTitle={setActiveTitle}
            />
          )}
        </Drawer.Screen>

        {/* 2. INTERACTIVE FEATURES (Unlocked after upload) */}
        {result ? (
          <>
            <Drawer.Screen 
              name="Interactive Quiz" 
              options={{ drawerIcon: ({color}) => <Zap color={color} size={20}/> }}
            >
              {() => <QuizComponent quizString={result} />}
            </Drawer.Screen>
            
            <Drawer.Screen 
              name="Smartie Chat" 
              options={{ drawerIcon: ({color}) => <MessageCircle color={color} size={20}/> }}
            >
              {() => <SmartieChat summary={result.split('|||')[0]} />}
            </Drawer.Screen>
          </>
        ) : null}

        {/* 3. PRODUCTIVITY TOOLS */}
        <Drawer.Screen 
          name="To-Do List" 
          component={TodoScreen}
          options={{ drawerIcon: ({color}) => <CheckSquare color={color} size={20}/> }}
        />

        <Drawer.Screen 
          name="PYQ Predictor" 
          component={PYQPredictor}
          options={{ drawerIcon: ({color}) => <Zap color="#FFD700" size={20}/> }}
        />

        {/* 4. USER HISTORY */}
        <Drawer.Screen 
          name="Session History" 
          options={{ drawerIcon: ({color}) => <History color={color} size={20}/> }}
        >
          {() => (
            <HistoryScreen 
              onSelectSession={(sessionData) => {
                setResult(sessionData.summary);
                setActiveTitle(sessionData.fileName);
                Alert.alert("Loaded", `Switched to: ${sessionData.fileName}`);
              }} 
            />
          )}
        </Drawer.Screen>

      </Drawer.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0a0a0a' },
});