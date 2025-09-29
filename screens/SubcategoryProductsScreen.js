// screens/SubcategoryProductsScreen.js
import React, { useContext, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  Image, Modal, Button, Alert
} from 'react-native';
import { AppContext } from '../context/AppContext';
import { PRODUCTS } from '../data/products';

export default function SubcategoryProductsScreen({ route }) {
  const { category, subcategory, tableId } = route.params || {};
  const { addProductToTable } = useContext(AppContext);

  const [modalVisible, setModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const [qty, setQty] = useState(1);

  const filtered = PRODUCTS.filter(p => {
    if (subcategory) return p.subcategory === subcategory;
    if (category) return p.category === category;
    return true;
  });

  const openConfirm = (product) => {
    setSelected(product);
    setQty(1);
    setModalVisible(true);
  };

  const changeQty = (delta) => {
    setQty(prev => Math.max(1, prev + delta));
  };

  const confirmAdd = () => {
    if (!tableId) {
      Alert.alert('Erro', 'Mesa não identificada.');
      return;
    }

    // Chama a função do contexto. O contexto aceita product.quantity opcional.
    addProductToTable(tableId, {
      id: selected.id,
      name: selected.name,
      price: selected.price || 0,
      quantity: qty
    });

    setModalVisible(false);
    Alert.alert('Adicionado', `${selected.name} x${qty} adicionado(a) à Mesa ${tableId}.`);
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} onPress={() => openConfirm(item)}>
      {item.image ? (
        <Image source={item.image} style={styles.img} />
      ) : (
        <View style={styles.imgPlaceholder}><Text>IMG</Text></View>
      )}
      <Text numberOfLines={1} style={styles.name}>{item.name}</Text>
      <Text style={styles.price}>€{(item.price || 0).toFixed(2)}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={{ flex: 1, padding: 10 }}>
      <Text style={styles.header}>{subcategory ? subcategory : (category || 'Produtos')}</Text>

      <FlatList
        data={filtered}
        keyExtractor={i => i.id.toString()}
        numColumns={2}
        columnWrapperStyle={{ justifyContent: 'space-between' }}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 20 }}
      />

      {/* Modal de confirmação com + / - */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 8 }}>
              Adicionar à mesa?
            </Text>
            <Text style={{ marginBottom: 12 }}>{selected?.name}</Text>
            <Text style={{ marginBottom: 8 }}>Preço: €{(selected?.price || 0).toFixed(2)}</Text>

            <View style={styles.qtyRow}>
              <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(-1)}>
                <Text style={styles.qtySign}>−</Text>
              </TouchableOpacity>

              <View style={styles.qtyDisplay}>
                <Text style={{ fontSize: 18 }}>{qty}</Text>
              </View>

              <TouchableOpacity style={styles.qtyBtn} onPress={() => changeQty(1)}>
                <Text style={styles.qtySign}>+</Text>
              </TouchableOpacity>
            </View>

            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 16 }}>
              <Button title="Cancelar" color="#999" onPress={() => setModalVisible(false)} />
              <Button title="Confirmar" onPress={confirmAdd} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  header: { fontSize: 18, fontWeight: 'bold', marginBottom: 8 },
  card: {
    flex: 1,
    aspectRatio: 1,
    margin: 6,
    borderWidth: 1,
    borderRadius: 8,
    padding: 8,
    alignItems: 'center',
    justifyContent: 'flex-start',
    backgroundColor: '#fff'
  },
  img: { width: 72, height: 72, borderRadius: 6, marginBottom: 8 },
  imgPlaceholder: { width: 72, height: 72, backgroundColor: '#ddd', borderRadius: 6, marginBottom: 8, alignItems: 'center', justifyContent: 'center' },
  name: { fontWeight: '600', textAlign: 'center' },
  price: { color: '#333', marginTop: 4 },

  modalOverlay: { flex: 1, backgroundColor: '#00000066', justifyContent: 'center', alignItems: 'center' },
  modalBox: { width: '85%', backgroundColor: 'white', padding: 18, borderRadius: 10 },
  qtyRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  qtyBtn: { width: 44, height: 44, borderRadius: 8, backgroundColor: '#eee', alignItems: 'center', justifyContent: 'center' },
  qtySign: { fontSize: 28, fontWeight: '600' },
  qtyDisplay: { marginHorizontal: 12, minWidth: 60, alignItems: 'center', justifyContent: 'center' },
});
