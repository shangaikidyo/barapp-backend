// screens/MonthlyLogScreen.js
import React, { useContext } from 'react';
import { View, Text, FlatList, StyleSheet, Button } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function MonthlyLogScreen({ navigation }) {
  const { monthlySales } = useContext(AppContext);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Pedidos Mensais</Text>
      {monthlySales.length === 0 ? (
        <Text>Nenhum pedido neste mês.</Text>
      ) : (
        <FlatList
          data={monthlySales}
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
        />
      )}
      <Button title="Voltar" onPress={() => navigation.goBack()} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20 },
  title: { fontSize: 22, fontWeight: 'bold', marginBottom: 15, textAlign: 'center' },
  card: { backgroundColor: '#fff', padding: 15, marginBottom: 15, borderRadius: 8, elevation: 3 },
  tableName: { fontWeight: 'bold', fontSize: 16, marginBottom: 8 },
  orderText: { fontSize: 14, marginLeft: 5 },
  total: { fontWeight: 'bold', marginTop: 8, fontSize: 15 },
});
