import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import api from '../services/api';
import * as SecureStore from 'expo-secure-store';

const Auth = ({ onLoginSuccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });

  const handleAuth = async () => {
    const endpoint = isLogin ? '/auth/login' : '/auth/register';
    try {
      const res = await api.post(endpoint, formData);
      if (isLogin) {
        await SecureStore.setItemAsync('userToken', res.data.token);
        onLoginSuccess(res.data.token);
      } else {
        Alert.alert("Success", "Account Created! Smartie is ready.");
        setIsLogin(true);
      }
    } catch (err) {
      Alert.alert("Auth Error", "Check your credentials or server connection.");
    }
  };

  return (
    <View style={styles.authCard}>
      <Text style={styles.logo}>STUDY BUDDY</Text>
      <Text style={styles.subtitle}>{isLogin ? "Locked in? Let's work." : "Join the squad."}</Text>
      
      {!isLogin && (
        <TextInput 
          style={styles.input} placeholder="YOUR NAME" placeholderTextColor="#555"
          onChangeText={t => setFormData({...formData, name: t})} 
        />
      )}
      <TextInput 
        style={styles.input} placeholder="EMAIL ADDRESS" placeholderTextColor="#555"
        keyboardType="email-address" autoCapitalize="none"
        onChangeText={t => setFormData({...formData, email: t})} 
      />
      <TextInput 
        style={styles.input} placeholder="SECRET PASSWORD" placeholderTextColor="#555"
        secureTextEntry onChangeText={t => setFormData({...formData, password: t})} 
      />
      
      <TouchableOpacity style={styles.btnNeon} onPress={handleAuth}>
        <Text style={styles.btnText}>{isLogin ? "Let's Go!" : "Sign Up"}</Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
        <Text style={styles.toggleText}>
          {isLogin ? "New here? [SIGN_UP]" : "Back to [LOG_IN]"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  authCard: { padding: 30, width: '100%', alignItems: 'center', justifyContent: 'center', flex: 1 },
  logo: { color: '#00f2ff', fontSize: 32, fontWeight: 'bold', letterSpacing: 3, marginBottom: 5 },
  subtitle: { color: '#aaa', marginBottom: 40 },
  input: { 
    width: '100%', height: 55, backgroundColor: '#111', borderRadius: 12, 
    paddingHorizontal: 15, color: '#fff', marginBottom: 15, borderWidth: 1, borderColor: '#333' 
  },
  btnNeon: { 
    backgroundColor: '#00f2ff', width: '100%', height: 55, 
    borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginTop: 10,
    shadowColor: '#00f2ff', shadowOpacity: 0.5, shadowRadius: 10, elevation: 5
  },
  btnText: { color: '#000', fontWeight: 'bold', fontSize: 18 },
  toggleText: { color: '#00f2ff', marginTop: 25, fontSize: 14 },
});

export default Auth;