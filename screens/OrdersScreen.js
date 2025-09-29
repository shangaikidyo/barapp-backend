import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, Button, Alert } from 'react-native';
import axios from 'axios';
import { API_URL } from '../api'; // <-- importa API_URL

export default function OrdersScreen({ route }) {
  const [orders, setOrders] = useState([]);
  const token = route.params?.token;

  const fetchOrders = async () => {
    try {
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setOrders(res.data);
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', err.response?.data?.error || 'Não foi possível buscar pedidos');
    }
  };

  useEffect(() => { fetchOrders(); }, []);

  return (
    <View style={{ padding: 20 }}>
      <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>Pedidos:</Text>
      <FlatList
        data={orders}
        keyExtractor={item => item.id.toString()}
        renderItem={({ item }) => (
          <Text style={{ marginBottom: 5 }}>
            Pedido {item.id} - Total: €{item.total} - Status: {item.status}
          </Text>
        )}
      />
      <Button title="Atualizar" onPress={fetchOrders} />
    </View>
  );
}
