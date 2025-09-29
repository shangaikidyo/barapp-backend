import React, { useState } from 'react';
import { View, TextInput, Button, Text, Alert } from 'react-native';
import axios from 'axios';
import { API_URL } from '../api'; // importa API_URL

export default function RegisterScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleRegister = async () => {
    try {
      const res = await axios.post(`${API_URL}/register`, { name, email, password });
      Alert.alert('Sucesso', 'Usuário registrado!');
      navigation.navigate('Login', { token: res.data.token });
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', err.response?.data?.error || 'Falha no registro');
    }
  };

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ marginBottom: 5 }}>Nome:</Text>
      <TextInput
        value={name}
        onChangeText={setName}
        placeholder="Digite seu nome"
        style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}
      />

      <Text style={{ marginBottom: 5 }}>Email:</Text>
      <TextInput
        value={email}
        onChangeText={setEmail}
        autoCapitalize="none"
        placeholder="Digite seu email"
        style={{ marginBottom: 10, borderWidth: 1, padding: 8, borderRadius: 5 }}
      />

      <Text style={{ marginBottom: 5 }}>Senha:</Text>
      <TextInput
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        placeholder="Digite sua senha"
        style={{ marginBottom: 20, borderWidth: 1, padding: 8, borderRadius: 5 }}
      />

      <Button title="Registrar" onPress={handleRegister} />
    </View>
  );
}
