// screens/TablesOptionScreen.js
import React, { useContext } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function TablesOptionScreen({ navigation }) {
  const { tables } = useContext(AppContext);

  const openTable = (tableId) => {
    navigation.navigate('TableDetail', { tableId });
  };

  const renderItem = ({ item }) => {
    const hasOrders = Array.isArray(item.orders) && item.orders.length > 0;
    return (
      <TouchableOpacity
        style={[styles.tableCard, { backgroundColor: hasOrders ? '#4CAF50' : '#E0E0E0' }]}
        onPress={() => openTable(item.id)}
        onLongPress={() => {
          // opcional: mais ações long press
        }}
      >
        <Text style={styles.tableName}>{item.name}</Text>

        {hasOrders && (
          <View style={{ marginTop: 8, width: '100%' }}>
            {item.orders.map((o, idx) => (
              <Text key={`${o.id}-${idx}`} style={{ fontSize: 12 }}>
                {o.name} x{o.quantity}
              </Text>
            ))}
          </View>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <FlatList
      data={tables}
      keyExtractor={item => item.id.toString()}
      numColumns={2}
      contentContainerStyle={styles.container}
      renderItem={renderItem}
    />
  );
}

const styles = StyleSheet.create({
  container: { padding: 10, justifyContent: 'center' },
  tableCard: {
    flex: 1,
    margin: 10,
    padding: 15,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 120,
  },
  tableName: { fontSize: 16, fontWeight: 'bold', marginBottom: 5 },
});
