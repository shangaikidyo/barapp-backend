// screens/CategoryProductsScreen.js
import React, { useState, useContext } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Image,
  TextInput,
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { PRODUCTS } from '../data/products';

export default function CategoryProductsScreen({ route }) {
  const { category, tableId } = route.params;
  const { tables, addProductToTable, removeProductFromTable } = useContext(AppContext);

  const [search, setSearch] = useState('');

  // mesa atual
  const table = tables.find(t => t.id === tableId);

  // produtos filtrados
  const filtered = PRODUCTS.filter(
    p =>
      p.category === category &&
      p.name.toLowerCase().includes(search.toLowerCase())
  );

  const getQuantity = (productId) => {
    const item = table.orders.find(o => o.id === productId);
    return item ? item.quantity : 0;
  };

  return (
    <View style={{ flex: 1, padding: 12 }}>
      {/* Barra de pesquisa */}
      <TextInput
        placeholder="Pesquisar produto..."
        value={search}
        onChangeText={setSearch}
        style={styles.searchInput}
      />

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={({ item }) => {
          const qty = getQuantity(item.id);

          return (
            <View style={styles.card}>
              {item.image && (
                <Image source={item.image} style={styles.image} resizeMode="contain" />
              )}
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.price}>€{item.price.toFixed(2)}</Text>

              {/* quantidade se já tiver sido adicionado */}
              {qty > 0 && (
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => removeProductFromTable(tableId, item.id)}
                  >
                    <Text style={styles.qtyButtonText}>-</Text>
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{qty}x</Text>
                  <TouchableOpacity
                    style={styles.qtyButton}
                    onPress={() => addProductToTable(tableId, item)}
                  >
                    <Text style={styles.qtyButtonText}>+</Text>
                  </TouchableOpacity>
                </View>
              )}

              {/* botão adicionar quando qty = 0 */}
              {qty === 0 && (
                <TouchableOpacity
                  style={styles.addButton}
                  onPress={() => addProductToTable(tableId, item)}
                >
                  <Text style={styles.addButtonText}>Adicionar</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    padding: 8,
    marginBottom: 12,
  },
  card: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
    alignItems: 'center',
    elevation: 2, // sombra Android
  },
  image: { width: 60, height: 60, marginBottom: 8 },
  name: { fontWeight: 'bold', fontSize: 14, textAlign: 'center' },
  price: { color: '#444', marginBottom: 6 },
  qtyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  qtyButton: {
    backgroundColor: '#2196F3',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  qtyButtonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  qtyText: { marginHorizontal: 10, fontSize: 16, fontWeight: 'bold' },
  addButton: {
    marginTop: 6,
    backgroundColor: '#4CAF50',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  addButtonText: { color: 'white', fontWeight: 'bold' },
});
