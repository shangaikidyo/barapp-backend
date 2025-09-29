// screens/TableDetailScreen.js
import React, { useEffect, useState, useContext } from 'react';
import {
  View,
  Text,
  Button,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { PRODUCTS } from '../data/products';

export default function TableDetailScreen({ route, navigation }) {
  const { tableId } = route.params;
  const {
    tables,
    removeProductFromTable,
    renameTable,
    finalizeTable,
  } = useContext(AppContext);

  // obtém mesa atual
  const table =
    tables.find((t) => t.id === tableId) || {
      id: tableId,
      name: `Mesa ${tableId}`,
      orders: [],
    };

  const [renaming, setRenaming] = useState(false);
  const [tableName, setTableName] = useState(table.name);
  const [search, setSearch] = useState('');

  useEffect(() => {
    setTableName(table.name);
  }, [table.name]);

  const totalValue = (table.orders || []).reduce(
    (sum, o) => sum + (o.price || 0) * o.quantity,
    0
  );

  const handleLongPressTable = () => setRenaming(true);
  const saveNewTableName = () => {
    renameTable(tableId, tableName.trim() || tableName);
    setRenaming(false);
  };

  const removeProduct = (productId) => {
    removeProductFromTable(tableId, productId);
  };

  const handleCategoryPress = (category) => {
    navigation.navigate('CategoryProducts', { category, tableId });
  };

  const handleFinalize = () => {
    if (!table.orders || table.orders.length === 0) {
      Alert.alert('Aviso', 'Não há produtos no pedido!');
      return;
    }
    finalizeTable(tableId);
    Alert.alert('Sucesso', 'Pedido finalizado e gravado no Admin.');
    navigation.goBack();
  };

  const categories = [
    'Café',
    'Águas c/Gás',
    'Águas s/Gás',
    'Refrigerantes',
    'Cocktails',
    'Bebidas Energéticas',
    'Cerveja',
  ];

  // pega uma imagem representativa (primeiro produto com imagem da categoria)
  const getCategoryImage = (category) => {
    const prod = PRODUCTS.find((p) => p.category === category && p.image);
    return prod ? prod.image : null;
  };

  const renderCategory = ({ item }) => {
    const img = getCategoryImage(item);
    return (
      <TouchableOpacity
        style={styles.categoryCard}
        onPress={() => handleCategoryPress(item)}
      >
        {img ? (
          <Image source={img} style={styles.categoryImg} />
        ) : (
          <View style={styles.categoryImgPlaceholder}>
            <Text style={{ color: '#fff' }}>IMG</Text>
          </View>
        )}
        <Text style={styles.categoryText}>{item}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={{ flex: 1, padding: 10 }}>
      {/* Título da mesa */}
      <TouchableOpacity
        onLongPress={handleLongPressTable}
        delayLongPress={1000}
        style={{ marginBottom: 10 }}
      >
        {renaming ? (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <TextInput
              value={tableName}
              onChangeText={setTableName}
              style={{ borderWidth: 1, flex: 1, padding: 6 }}
            />
            <View style={{ width: 8 }} />
            <Button title="OK" onPress={saveNewTableName} />
          </View>
        ) : (
          <Text style={{ fontWeight: 'bold', fontSize: 18 }}>
            {table.name} - Pendente: €{totalValue.toFixed(2)}
          </Text>
        )}
      </TouchableOpacity>

      {/* Pesquisa */}
      <TextInput
        placeholder="Pesquisar..."
        value={search}
        onChangeText={setSearch}
        style={styles.searchInput}
      />

      {/* Categorias */}
      <FlatList
        data={categories.filter((c) =>
          c.toLowerCase().includes(search.toLowerCase())
        )}
        keyExtractor={(item, idx) => `${item}-${idx}`}
        numColumns={2}
        renderItem={renderCategory}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        contentContainerStyle={{ marginVertical: 12 }}
      />

      {/* Pedido atual */}
      <Text style={styles.sectionTitle}>Pedido atual:</Text>
      {!table.orders || table.orders.length === 0 ? (
        <Text>Nenhum produto adicionado.</Text>
      ) : (
        <FlatList
          data={table.orders}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.orderRow}>
              <Text>
                {item.name} x{item.quantity} - €
                {((item.price || 0) * item.quantity).toFixed(2)}
              </Text>
              <Button
                title="Remover"
                color="#f44336"
                onPress={() => removeProduct(item.id)}
              />
            </View>
          )}
        />
      )}

      <View style={{ marginVertical: 10 }}>
        <Button
          title="Finalizar Pedido"
          color="#4CAF50"
          onPress={handleFinalize}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  searchInput: {
    borderWidth: 1,
    borderRadius: 6,
    padding: 8,
    marginBottom: 8,
  },
  categoryCard: {
    width: '48%',
    height: 120,
    backgroundColor: '#2196F3',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    padding: 8,
  },
  categoryImg: { width: 50, height: 50, marginBottom: 6, borderRadius: 6 },
  categoryImgPlaceholder: {
    width: 50,
    height: 50,
    backgroundColor: '#666',
    marginBottom: 6,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoryText: { color: 'white', fontWeight: 'bold', textAlign: 'center' },
  sectionTitle: { fontWeight: 'bold', marginBottom: 6, fontSize: 16 },
  orderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
});
