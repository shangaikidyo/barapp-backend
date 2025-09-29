// screens/HomeScreen.js
import React, { useContext } from 'react';
import { View, Button, ScrollView, StyleSheet } from 'react-native';
import { AppContext } from '../context/AppContext';

export default function HomeScreen({ navigation }) {
  const { token } = useContext(AppContext);

  // token está disponível via contexto, não precisamos de passar por params
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Button title="Mesas" onPress={() => navigation.navigate('TablesOption')} />
      <View style={{ height: 8 }} />
      <Button title="Produtos" onPress={() => navigation.navigate('Products')} />
      <View style={{ height: 8 }} />
      <Button title="Cocktails" onPress={() => navigation.navigate('Cocktails')} />
      <View style={{ height: 8 }} />
      <Button title="Inventário" onPress={() => navigation.navigate('Inventory')} />
      <View style={{ height: 8 }} />
      <Button title="Pedidos" onPress={() => navigation.navigate('Orders')} />
      <View style={{ height: 8 }} />
      <Button title="Estatísticas" onPress={() => navigation.navigate('Statistics')} />
      <View style={{ height: 8 }} />
      <Button title="Fornecedores" onPress={() => navigation.navigate('Suppliers')} />
      <View style={{ height: 8 }} />
      <Button title="Administrador" onPress={() => navigation.navigate('Admin')} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, gap: 10 },
});
