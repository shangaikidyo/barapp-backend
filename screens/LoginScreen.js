// screens/LoginScreen.js
import React, { useState, useContext } from 'react';
import { View, TextInput, Button, Text, Alert, Keyboard, ActivityIndicator } from 'react-native';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../api';
import { AppContext } from '../context/AppContext';

export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { setToken } = useContext(AppContext);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Erro', 'Preencha email e password.');
      return;
    }

    try {
      Keyboard.dismiss();
      setLoading(true);
      const res = await axios.post(`${API_URL}/login`, { email, password });
      const token = res?.data?.token;

      if (!token) {
        Alert.alert('Erro', 'Token não recebido do servidor.');
        setLoading(false);
        return;
      }

      setToken(token);
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      await AsyncStorage.setItem('@barapp_token', token);

      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (err) {
      console.log('Login error:', err);
      const serverMessage = err.response?.data?.error || err.response?.data?.message;
      Alert.alert('Erro', serverMessage || err.message || 'Falha na autenticação');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={{ padding: 20, flex: 1, justifyContent: 'center' }}>
      <Text style={{ fontSize: 18, marginBottom: 8 }}>Iniciar sessão</Text>

      <Text>Email:</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        keyboardType="email-address"
        placeholder="teu@email.com"
        style={{ marginBottom: 12, borderWidth: 1, padding: 8, borderRadius: 6 }}
      />

      <Text>Password:</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="password"
        style={{ marginBottom: 12, borderWidth: 1, padding: 8, borderRadius: 6 }}
      />

      {loading ? (
        <ActivityIndicator size="large" style={{ marginVertical: 10 }} />
      ) : (
        <>
          <Button title="Login" onPress={handleLogin} />
          <View style={{ height: 10 }} />
          <Button title="Registar" onPress={() => navigation.navigate('Register')} />
        </>
      )}
    </View>
  );
}
