// App.js
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

// Context (estado global)
import { AppProvider } from './context/AppContext';

// Screens
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import TablesOptionScreen from './screens/TablesOptionScreen';
import TableDetailScreen from './screens/TableDetailScreen';
import CategoryProductsScreen from './screens/CategoryProductsScreen';
import SubcategoryProductsScreen from './screens/SubcategoryProductsScreen';
import ProductsScreen from './screens/ProductsScreen';
import CocktailsScreen from './screens/CocktailsScreen';
import InventoryScreen from './screens/InventoryScreen';
import OrdersScreen from './screens/OrdersScreen';
import AdminScreen from './screens/AdminScreen';
import StatisticsScreen from './screens/StatisticsScreen';
import SuppliersScreen from './screens/SuppliersScreen';
import DailyLogScreen from './screens/DailyLogScreen';
import WeeklyLogScreen from './screens/WeeklyLogScreen';
import MonthlyLogScreen from './screens/MonthlyLogScreen';
import OrderManagementScreen from './screens/OrderManagementScreen'; // Gestão de Pedidos
import OrderLogScreen from './screens/OrderLogScreen'; // Visualização de Pedidos

const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <AppProvider>
      <NavigationContainer>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerBackTitleVisible: false,
            animation: 'default',
          }}
        >
          {/* Autenticação */}
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Register"
            component={RegisterScreen}
            options={{ title: 'Registar' }}
          />

          {/* App principal */}
          <Stack.Screen
            name="Home"
            component={HomeScreen}
            options={{ title: 'Menu Principal' }}
          />
          <Stack.Screen
            name="TablesOption"
            component={TablesOptionScreen}
            options={{ title: 'Mesas' }}
          />
          <Stack.Screen
            name="TableDetail"
            component={TableDetailScreen}
            options={{ title: 'Detalhes da Mesa' }}
          />

          {/* Produtos */}
          <Stack.Screen
            name="CategoryProducts"
            component={CategoryProductsScreen}
            options={{ title: 'Produtos da Categoria' }}
          />
          <Stack.Screen
            name="SubcategoryProducts"
            component={SubcategoryProductsScreen}
            options={{ title: 'Produtos da Subcategoria' }}
          />
          <Stack.Screen
            name="Products"
            component={ProductsScreen}
            options={{ title: 'Produtos' }}
          />
          <Stack.Screen
            name="Cocktails"
            component={CocktailsScreen}
            options={{ title: 'Cocktails' }}
          />
          <Stack.Screen
            name="Inventory"
            component={InventoryScreen}
            options={{ title: 'Inventário' }}
          />
          <Stack.Screen
            name="Orders"
            component={OrdersScreen}
            options={{ title: 'Pedidos' }}
          />
          <Stack.Screen
            name="Suppliers"
            component={SuppliersScreen}
            options={{ title: 'Fornecedores' }}
          />

          {/* Admin */}
          <Stack.Screen
            name="Admin"
            component={AdminScreen}
            options={{ title: 'Administrador' }}
          />
          <Stack.Screen
            name="Statistics"
            component={StatisticsScreen}
            options={{ title: 'Estatísticas' }}
          />

          {/* Logs */}
          <Stack.Screen
            name="DailyLog"
            component={DailyLogScreen}
            options={{ title: 'Pedidos Finalizados (Diário)' }}
          />
          <Stack.Screen
            name="WeeklyLog"
            component={WeeklyLogScreen}
            options={{ title: 'Pedidos Finalizados (Semanal)' }}
          />
          <Stack.Screen
            name="MonthlyLog"
            component={MonthlyLogScreen}
            options={{ title: 'Pedidos Finalizados (Mensal)' }}
          />

          {/* Gestão de Pedidos */}
          <Stack.Screen
            name="OrderManagement"
            component={OrderManagementScreen}
            options={{ title: 'Gestão de Pedidos' }}
          />
          <Stack.Screen
            name="OrderLog"
            component={OrderLogScreen}
            options={{ title: 'Visualização de Pedidos' }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </AppProvider>
  );
}
