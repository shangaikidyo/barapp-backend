// screens/ProductsScreen.js
import React, { useEffect, useState, useContext } from 'react';
import { View, Text, FlatList, Image, Button, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
import { API_URL } from '../api';
import { AppContext } from '../context/AppContext';
import { PRODUCTS as LOCAL_PRODUCTS } from '../data/products';

export default function ProductsScreen() {
  const { token } = useContext(AppContext);
  const [products, setProducts] = useState([]);

  const mapImages = (list) => {
    return list.map(p => {
      // procura correspondência por name para associar imagem local (se existir)
      const local = LOCAL_PRODUCTS.find(lp => lp.name === p.name || lp.id === p.id);
      return local && local.image ? { ...p, image: local.image } : p;
    });
  };

  const fetchProducts = async () => {
    try {
      const res = await axios.get(`${API_URL}/products`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {}
      });
      setProducts(mapImages(res.data));
    } catch (err) {
      // fallback para lista local
      Alert.alert('Aviso', 'Não foi possível buscar produtos do servidor. Usando lista local.');
      setProducts(LOCAL_PRODUCTS);
    }
  };

  useEffect(() => { fetchProducts(); }, [token]);

  return (
    <View style={{ padding: 20, flex: 1 }}>
      <Text style={{ fontWeight: 'bold', marginBottom: 10 }}>Produtos:</Text>
      <FlatList
        data={products}
        keyExtractor={i => i.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.row}>
            {item.image && <Image source={item.image} style={styles.thumb} />}
            <Text>{item.name} - €{item.price}</Text>
          </View>
        )}
      />
      <View style={{ marginTop: 12 }}>
        <Button title="Atualizar" onPress={fetchProducts} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  thumb: { width: 48, height: 48, marginRight: 10, borderRadius: 6 }
});
