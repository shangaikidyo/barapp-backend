import React, { useState } from 'react';
import { View, Text, FlatList, StyleSheet, TouchableOpacity, Button } from 'react-native';
import { PRODUCTS } from '../data/products';

export default function CategoryProducts({ route, navigation }) {
  const { category, orders, setOrders } = route.params;

  // Filtra produtos dessa categoria
  const products = PRODUCTS.filter(p => p.category === category);

  const addProduct = (product) => {
    const existing = orders.find(o => o.id === product.id);
    if (existing) {
      setOrders(orders.map(o => o.id === product.id ? { ...o, quantity: o.quantity + 1 } : o));
    } else {
      setOrders([...orders, { ...product, quantity: 1, paid: false }]);
    }
  };

  const renderProduct = ({ item }) => (
    <TouchableOpacity style={styles.productCard} onPress={() => addProduct(item)}>
      <Text style={{ textAlign: 'center' }}>
        {item.name} {orders.find(o => o.id === item.id)?.quantity || ''}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Button title="Voltar" onPress={() => navigation.goBack()} />
      <Text style={{ fontWeight: 'bold', marginVertical: 10 }}>{category}</Text>
      <FlatList
        data={products}
        keyExtractor={item => item.id.toString()}
        renderItem={renderProduct}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  productCard: {
    flex: 1,
    aspectRatio: 1,
    margin: 5,
    borderWidth: 1,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 5,
  },
});
