// screens/DailyLogScreen.js
import React, { useContext } from 'react';
import { View, Text, FlatList, StyleSheet, Button } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function DailyLogScreen({ navigation }) {
  const { adminSales } = useContext(AppContext);

  if (!adminSales || adminSales.length === 0) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Pedidos Finalizados (Diário)</Text>
        <Text style={{ marginTop: 20 }}>Nenhum pedido finalizado hoje.</Text>
        <Button title="Voltar" onPress={() => navigation.goBack()} />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos Finalizados (Diário)</Text>

      <FlatList
        data={adminSales}
        keyExtractor={(item, idx) => `${item.id}-${idx}-${item.closedAt}`}
        renderItem={({ item }) => {
          const total = item.orders.reduce(
            (sum, o) => sum + (o.price || 0) * (o.quantity || 0),
            0
          );

          return (
            <View style={styles.card}>
              <Text style={styles.tableName}>
                {item.name} - {new Date(item.closedAt).toLocaleString()}
              </Text>

              <FlatList
                data={item.orders}
                keyExtractor={(order, idx) => `${order.id}-${idx}`}
                renderItem={({ item: order }) => (
                  <Text style={styles.orderText}>
                    {order.quantity}x {order.name} - €{order.price.toFixed(2)}
                  </Text>
                )}
              />

              <Text style={styles.total}>Total: €{total.toFixed(2)}</Text>
            </View>
          );
        }}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      <Button title="Voltar" onPress={() => navigation.goBack()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#F7F7F7' },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 15,
    textAlign: 'center',
  },
  card: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  tableName: { fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  orderText: { fontSize: 14, marginLeft: 5 },
  total: { fontWeight: 'bold', marginTop: 10, fontSize: 15 },
});
