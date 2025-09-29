import React from 'react';
import { View, Text, Button } from 'react-native';

export default function InventoryScreen({ navigation }) {
  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
      <Text>Cocktails Screen</Text>
      <Button title="Voltar ao Menu" onPress={() => navigation.navigate('Home')} />
    </View>
  );
}
