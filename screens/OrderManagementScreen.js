import React, { useContext } from 'react';
import { View, Text, Button, ScrollView, Alert } from 'react-native';
import { AppContext } from '../context/AppContext';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function OrderManagementScreen({ navigation }) {
  const { dailySales, weeklySales, monthlySales, closeDay } = useContext(AppContext);

  const generateHTML = (sales, title) => {
    let rows = '';
    sales.forEach(sale => {
      let ordersHtml = '';
      sale.orders.forEach(o => {
        ordersHtml += `<li>${o.quantity}x ${o.name} - €${o.price.toFixed(2)}</li>`;
      });
      const total = sale.orders.reduce((sum, o) => sum + o.price * o.quantity, 0);
      rows += `
        <h3>${sale.name} - ${new Date(sale.closedAt).toLocaleString()}</h3>
        <ul>${ordersHtml}</ul>
        <p><b>Total: €${total.toFixed(2)}</b></p>
        <hr/>
      `;
    });

    return `
      <html>
        <body>
          <h1>${title}</h1>
          ${rows || '<p>Nenhum pedido.</p>'}
        </body>
      </html>
    `;
  };

  const printSales = async (sales, title) => {
    if (!sales || sales.length === 0) {
      Alert.alert('Aviso', 'Não há pedidos para imprimir.');
      return;
    }
    try {
      const html = generateHTML(sales, title);
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (error) {
      console.log(error);
      Alert.alert('Erro', 'Falha ao gerar impressão.');
    }
  };

  const handleCloseDay = () => {
    if (dailySales.length === 0) {
      Alert.alert('Aviso', 'Não há vendas para fechar hoje.');
      return;
    }

    // Confirmação de fechar dia
    Alert.alert(
      'Fechar Dia?',
      'Tem certeza que deseja fechar o dia?',
      [
        {
          text: 'Não',
          style: 'cancel'
        },
        {
          text: 'Sim',
          onPress: () => {
            const result = closeDay();
            if (result) {
              const { total, closedAt } = result;
              Alert.alert(
                'Dia Fechado',
                `Vendas do dia: €${total.toFixed(2)}\nFechamento: ${new Date(closedAt).toLocaleString()}`,
                [
                  {
                    text: 'Não imprimir',
                    style: 'cancel'
                  },
                  {
                    text: 'Imprimir/Compartilhar',
                    onPress: () => printSales(dailySales, 'Pedidos Diários')
                  }
                ]
              );
            }
          }
        }
      ]
    );
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>Gestão de Pedidos</Text>

      {/* Diário */}
      <View style={{ marginBottom: 15 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Pedidos Diários</Text>
        <Button
          title="Visualizar"
          onPress={() => navigation.navigate('OrderLog', { sales: dailySales, title: 'Pedidos Diários' })}
        />
        <View style={{ height: 5 }} />
        <Button title="Fechar Dia" color="#4CAF50" onPress={handleCloseDay} />
      </View>

      {/* Semanal */}
      <View style={{ marginBottom: 15 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Pedidos Semanais</Text>
        <Button
          title="Visualizar"
          onPress={() => navigation.navigate('OrderLog', { sales: weeklySales, title: 'Pedidos Semanais' })}
        />
      </View>

      {/* Mensal */}
      <View style={{ marginBottom: 15 }}>
        <Text style={{ fontWeight: 'bold', marginBottom: 5 }}>Pedidos Mensais</Text>
        <Button
          title="Visualizar"
          onPress={() => navigation.navigate('OrderLog', { sales: monthlySales, title: 'Pedidos Mensais' })}
        />
      </View>
    </ScrollView>
  );
}
