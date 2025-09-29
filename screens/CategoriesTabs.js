// screens/CategoriesTabs.js
import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import CategoryProductsScreen from './CategoryProductsScreen';

const Tab = createMaterialTopTabNavigator();

export default function CategoriesTabs({ tableId }) {
  const categories = [
    "Café", "Águas c/Gás", "Águas s/Gás", "Refrigerantes",
    "Cocktails", "Bebidas Energéticas", "Cerveja"
  ];

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarScrollEnabled: true,
        tabBarLabelStyle: { fontSize: 12 },
        tabBarItemStyle: { width: 120 },
        // personaliza aqui o estilo do indicador da tab se quiseres
      }}
    >
      {categories.map((category) => (
        <Tab.Screen
          key={category}
          name={category}
          // usamos render prop para passar props serializáveis (category + tableId)
        >
          {(props) => (
            <CategoryProductsScreen
              {...props}
              category={category}
              tableId={tableId}
            />
          )}
        </Tab.Screen>
      ))}
    </Tab.Navigator>
  );
}
