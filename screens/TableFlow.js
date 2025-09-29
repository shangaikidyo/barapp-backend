import React, { useState } from 'react';
import { View, Text, Button, FlatList, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { TabView, SceneMap } from 'react-native-tab-view';
import { PRODUCTS } from '../data/products';

export default function TableFlow({ route, navigation }) {
  const { table, setTables, addToAdmin } = route.params;
  const [orders, setOrders] = useState(table.orders || []);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [searchText, setSearchText] = useState('');

  // Tela resumo da mesa
  const SummaryRoute = () => (
    <View style={{ flex: 1, padding: 10 }}>
      <Text style={{ fontWeight: 'bold', fontSize: 18 }}>{table.name}</Text>
      <Text>Total pendente: ${orders.reduce((sum,o)=>sum+(o.price||0)*o.quantity,0).toFixed(2)}</Text>

      <Text style={{ marginTop: 10, fontWeight: 'bold' }}>Pedido atual:</Text>
      <FlatList
        data={orders}
        keyExtractor={item=>item.id.toString()}
        renderItem={({item})=>(
          <View style={{flexDirection:'row', justifyContent:'space-between'}}>
            <Text>{item.name} x{item.quantity}</Text>
            <Button title="Remover" color="#f44336" onPress={()=>{
              setOrders(orders.map(o=>o.id===item.id?{...o, quantity:o.quantity-1}:o).filter(o=>o.quantity>0));
            }} />
          </View>
        )}
      />

      <Button title="Finalizar Pedido" color="#4CAF50" onPress={()=>{
        const finalizedOrder = orders.map(o=>({...o, paid:true}));
        addToAdmin({tableId: table.id, tableName: table.name, orders: finalizedOrder});
        setTables(prev => prev.filter(t=>t.id!==table.id));
        navigation.goBack();
      }} />
    </View>
  );

  // Tela produtos da categoria
  const ProductsRoute = () => {
    const filteredProducts = selectedCategory
      ? PRODUCTS.filter(p=>p.category===selectedCategory && p.name.toLowerCase().includes(searchText.toLowerCase()))
      : [];
    return (
      <View style={{ flex: 1, padding: 10 }}>
        <TextInput
          value={searchText}
          onChangeText={setSearchText}
          placeholder="Pesquisar produto..."
          style={{borderWidth:1, padding:5, marginBottom:10}}
        />

        <FlatList
          data={filteredProducts}
          keyExtractor={item=>item.id.toString()}
          renderItem={({item})=>(
            <TouchableOpacity style={{padding:10, borderWidth:1, marginBottom:5}} onPress={()=>{
              const exists = orders.find(o=>o.id===item.id);
              if(exists){
                setOrders(orders.map(o=>o.id===item.id?{...o, quantity:o.quantity+1}:o));
              }else{
                setOrders([...orders,{...item, quantity:1, paid:false}]);
              }
            }}>
              <Text>{item.name} {orders.find(o=>o.id===item.id)?.quantity||''}</Text>
            </TouchableOpacity>
          )}
        />

        <Button title="Voltar para Resumo" onPress={()=>setIndex(0)} />
      </View>
    );
  };

  const [index, setIndex] = useState(0);
  const [routes] = useState([
    { key: 'summary', title: 'Resumo' },
    { key: 'products', title: 'Produtos' },
  ]);

  const renderScene = SceneMap({
    summary: SummaryRoute,
    products: ProductsRoute,
  });

  return (
    <TabView
      navigationState={{ index, routes }}
      renderScene={renderScene}
      onIndexChange={setIndex}
      swipeEnabled={true} // habilita swipe horizontal
    />
  );
}
