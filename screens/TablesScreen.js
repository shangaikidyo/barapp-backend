import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert } from 'react-native';
import axios from 'axios';
import { API_URL } from '../api'; // importa API_URL

export default function TablesScreen({ route }) {
  const [tables, setTables] = useState([]);
  const token = route.params?.token;

  const fetchTables = async () => {
    try {
      const res = await axios.get(`${API_URL}/tables`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTables(res.data);
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Não foi possível buscar mesas');
    }
  };

  useEffect(() => { fetchTables(); }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ marginBottom: 10, fontWeight: 'bold' }}>Mesas:</Text>
      <FlatList
        data={tables}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={{ marginBottom: 5 }}>
            {item.name} - {item.status}
          </Text>
        )}
      />
      <Button title="Atualizar" onPress={fetchTables} />
    </View>
  );
}
