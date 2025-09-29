// SuppliersScreen.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, FlatList } from 'react-native';

export default function SuppliersScreen({ selectProduct }) {
  const products = [
    { id: 1, name: 'Cerveja' },
    { id: 2, name: 'Refrigerante' },
    { id: 3, name: 'Cocktail' },
    // ... demais produtos
  ];

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => selectProduct(item)}>
      <Text>{item.name}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <FlatList
        data={products}
        renderItem={renderItem}
        keyExtractor={item => item.id.toString()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { maxHeight: 300 },
  productCard: {
    padding: 10,
    marginVertical: 5,
    backgroundColor: '#eee',
    borderRadius: 5,
  },
});
