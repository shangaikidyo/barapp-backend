import React from 'react';
import { View, Text, Button, ScrollView } from 'react-native';

export default function AdminScreen({ navigation }) {
  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>Administrador</Text>

      <View style={{ marginTop: 20 }}>
        <Button
          title="Gestão de Pedidos"
          onPress={() => navigation.navigate('OrderManagement')}
        />
      </View>

      <View style={{ marginTop: 20 }}>
        <Button
          title="Estatísticas"
          onPress={() => navigation.navigate('Statistics')}
        />
      </View>
    </ScrollView>
  );
}
