// screens/OrderLogScreen.js
import React from 'react';
import { ScrollView, View, Text, Button, Alert } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

export default function OrderLogScreen({ route }) {
  const { sales, title } = route.params;

  const generateHTML = () => {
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

  const sharePDF = async () => {
    if (!sales || sales.length === 0) {
      Alert.alert('Aviso', 'Não há pedidos para gerar PDF.');
      return;
    }
    try {
      const html = generateHTML();
      const { uri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(uri);
    } catch (error) {
      Alert.alert('Erro', 'Falha ao gerar PDF.');
      console.log(error);
    }
  };

  return (
    <ScrollView contentContainerStyle={{ flexGrow: 1, padding: 20 }}>
      <Text style={{ fontSize: 20, fontWeight: 'bold', marginBottom: 20 }}>{title}</Text>

      {sales.length === 0 ? (
        <Text>Nenhum pedido.</Text>
      ) : (
        sales.map(sale => (
          <View key={sale.id || sale.name + sale.closedAt} style={{ marginBottom: 15 }}>
            <Text style={{ fontWeight: 'bold' }}>{sale.name} - {new Date(sale.closedAt).toLocaleString()}</Text>
            {sale.orders.map(o => (
              <Text key={o.id || o.name}>{o.quantity}x {o.name} - €{o.price.toFixed(2)}</Text>
            ))}
            <Text style={{ fontWeight: 'bold' }}>
              Total: €{sale.orders.reduce((sum, o) => sum + o.price * o.quantity, 0).toFixed(2)}
            </Text>
          </View>
        ))
      )}

      <View style={{ marginTop: 20 }}>
        <Button title="Partilhar / Imprimir" onPress={sharePDF} />
      </View>
    </ScrollView>
  );
}
