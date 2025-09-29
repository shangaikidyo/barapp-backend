import React, { useContext, useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, Dimensions, TouchableOpacity, Button } from 'react-native';
import { AppContext } from '../context/AppContext';
import { LineChart, BarChart } from 'react-native-chart-kit';
import { captureRef } from 'react-native-view-shot';
import * as Sharing from 'expo-sharing';
import * as Print from 'expo-print';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function StatisticsScreen() {
  const { adminSales, getStatistics } = useContext(AppContext);
  const scrollRef = useRef();

  const [filterStart, setFilterStart] = useState(new Date());
  const [filterEnd, setFilterEnd] = useState(new Date());
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);

  const [filteredSales, setFilteredSales] = useState([]);
  const [dailyTotal, setDailyTotal] = useState(0);
  const [dailyCount, setDailyCount] = useState(0);
  const [ticketAverage, setTicketAverage] = useState(0);
  const [topProducts, setTopProducts] = useState([]);
  const [hourlyRevenue, setHourlyRevenue] = useState(Array(24).fill(0));
  const [tableData, setTableData] = useState([]);
  const [weeklyRevenue, setWeeklyRevenue] = useState([]);
  const [weeklyLabels, setWeeklyLabels] = useState([]);
  const [percentChangeWeek, setPercentChangeWeek] = useState(0);
  const [percentChangeMonth, setPercentChangeMonth] = useState(0);

  const [inventory, setInventory] = useState([]);
  const [margins, setMargins] = useState([]);
  const [promotions, setPromotions] = useState([]);

  const formatCurrency = (value) =>
    new Intl.NumberFormat('pt-PT', { style: 'currency', currency: 'EUR' }).format(value);

  const getMesa = (sale) => sale.tableName || sale.table || '-';
  const getOperador = (sale) => sale.operator || '-';

  // Filtra vendas pelo intervalo selecionado
  useEffect(() => {
    const start = new Date(filterStart);
    start.setHours(0, 0, 0, 0);
    const end = new Date(filterEnd);
    end.setHours(23, 59, 59, 999);

    const filtered = adminSales.filter(sale => {
      const saleDate = new Date(sale.closedAt);
      return saleDate >= start && saleDate <= end;
    });

    setFilteredSales(filtered);

    // KPIs
    const total = filtered.reduce(
      (sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0),
      0
    );
    setDailyTotal(total);
    setDailyCount(filtered.length);
    setTicketAverage(filtered.length ? total / filtered.length : 0);

    // Top produtos
    const productMap = {};
    filtered.forEach(sale => {
      sale.orders.forEach(o => {
        productMap[o.name] = (productMap[o.name] || 0) + o.quantity;
      });
    });
    const top3 = Object.entries(productMap)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name, qty]) => ({ name, qty }));
    setTopProducts(top3);

    // Receita por hora
    const revenueByHour = Array(24).fill(0);
    filtered.forEach(sale => {
      const hour = new Date(sale.closedAt).getHours();
      const saleTotal = sale.orders.reduce((s, o) => s + o.price * o.quantity, 0);
      revenueByHour[hour] += saleTotal;
    });
    setHourlyRevenue(revenueByHour);

    // Tabela detalhada
    const table = filtered.map(sale => {
      const saleTotal = sale.orders.reduce((s, o) => s + o.price * o.quantity, 0);
      return {
        mesa: getMesa(sale),
        total: saleTotal,
        items: sale.orders.map(o => `${o.name} (${o.quantity})`).join(', '),
        operador: getOperador(sale),
        hora: new Date(sale.closedAt).toLocaleTimeString()
      };
    });
    setTableData(table);

    // Receita últimos 7 dias
    const today = new Date();
    const last7Days = [];
    const labels7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(today);
      d.setDate(today.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      labels7Days.push(d.getDate().toString());
      const dayTotal = adminSales
        .filter(sale => sale.closedAt.startsWith(dateStr))
        .reduce((sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0), 0);
      last7Days.push(dayTotal);
    }
    setWeeklyRevenue(last7Days);
    setWeeklyLabels(labels7Days);

    // Percentual de variação semana/mês
    const lastWeekTotal = adminSales
      .filter(sale => {
        const saleDate = new Date(sale.closedAt);
        const diffDays = (today - saleDate) / (1000 * 3600 * 24);
        return diffDays >= 7 && diffDays < 14;
      })
      .reduce((sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0), 0);
    setPercentChangeWeek(lastWeekTotal ? ((total - lastWeekTotal) / lastWeekTotal) * 100 : 100);

    const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const firstDayPrevMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const lastDayPrevMonth = new Date(today.getFullYear(), today.getMonth(), 0);

    const monthTotal = adminSales
      .filter(sale => new Date(sale.closedAt) >= firstDayOfMonth)
      .reduce((sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0), 0);

    const prevMonthTotal = adminSales
      .filter(sale => new Date(sale.closedAt) >= firstDayPrevMonth && new Date(sale.closedAt) <= lastDayPrevMonth)
      .reduce((sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0), 0);

    setPercentChangeMonth(prevMonthTotal ? ((monthTotal - prevMonthTotal) / prevMonthTotal) * 100 : 100);

    // Inventário, margens, promoções
    const stats = getStatistics();
    setInventory(stats.inventory || []);
    setMargins(stats.margins || []);
    setPromotions(stats.promotions || []);

  }, [adminSales, filterStart, filterEnd]);

  const totalTable = tableData.reduce((sum, row) => sum + row.total, 0);

  const generatePDF = async () => {
    try {
      const uri = await captureRef(scrollRef, { format: 'png', quality: 0.9 });

      const html = `
        <html>
          <body>
            <h1>Dashboard Estatísticas</h1>
            <h2>KPIs</h2>
            <p>Receita: ${formatCurrency(dailyTotal)}</p>
            <p>Contas Fechadas: ${dailyCount}</p>
            <p>Ticket Médio: ${formatCurrency(ticketAverage)}</p>
            <p>Variação Semana: ${percentChangeWeek.toFixed(1)}%</p>
            <p>Variação Mês: ${percentChangeMonth.toFixed(1)}%</p>

            <h2>Top Produtos</h2>
            <ul>${topProducts.map(p => `<li>${p.name}: ${p.qty}</li>`).join('')}</ul>

            <h2>Vendas Detalhadas</h2>
            <table border="1" style="border-collapse: collapse; width: 100%;">
              <tr><th>Mesa</th><th>Itens</th><th>Total</th><th>Operador</th><th>Hora</th></tr>
              ${tableData.map(r => `<tr><td>${r.mesa}</td><td>${r.items}</td><td>${formatCurrency(r.total)}</td><td>${r.operador}</td><td>${r.hora}</td></tr>`).join('')}
              <tr><td colspan="2"><b>TOTAL</b></td><td colspan="3">${formatCurrency(totalTable)}</td></tr>
            </table>

            <h2>Inventário</h2>
            <ul>${inventory.map(p => `<li>${p.name} - Stock restante: ${p.stock - p.usedToday} ${p.alert ? '(⚠️ baixo)' : ''}</li>`).join('')}</ul>

            <h2>Margens</h2>
            <ul>${margins.map(p => `<li>${p.name} - Margem: ${formatCurrency(p.margin)} (${p.marginPercent.toFixed(1)}%)</li>`).join('')}</ul>

            <h2>Promoções</h2>
            <ul>${promotions.map(p => `<li>${p.name} - Usadas: ${p.usedCount}, Receita perdida: ${formatCurrency(p.revenueLost)}</li>`).join('')}</ul>

            <h2>Gráficos</h2>
            <img src="${uri}" width="600"/>
          </body>
        </html>
      `;

      const { uri: pdfUri } = await Print.printToFileAsync({ html });
      await Sharing.shareAsync(pdfUri);

    } catch (error) {
      console.log('Erro ao gerar PDF:', error);
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scrollRef} contentContainerStyle={styles.container}>
        <Text style={styles.title}>Dashboard Estatísticas</Text>

        {/* Filtros de datas */}
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginVertical: 10 }}>
          <Button title={`Início: ${filterStart.toLocaleDateString()}`} onPress={() => setShowStartPicker(true)} />
          <Button title={`Fim: ${filterEnd.toLocaleDateString()}`} onPress={() => setShowEndPicker(true)} />
        </View>
        {showStartPicker && (
          <DateTimePicker value={filterStart} mode="date" display="default" onChange={(e, date) => { setShowStartPicker(false); if (date) setFilterStart(date); }} />
        )}
        {showEndPicker && (
          <DateTimePicker value={filterEnd} mode="date" display="default" onChange={(e, date) => { setShowEndPicker(false); if (date) setFilterEnd(date); }} />
        )}

        {/* KPIs */}
        <View style={styles.kpiContainer}>
          <View style={styles.kpiCard}><Text style={styles.kpiLabel}>Receita</Text><Text style={styles.kpiValue}>{formatCurrency(dailyTotal)}</Text></View>
          <View style={styles.kpiCard}><Text style={styles.kpiLabel}>Contas Fechadas</Text><Text style={styles.kpiValue}>{dailyCount}</Text></View>
          <View style={styles.kpiCard}><Text style={styles.kpiLabel}>Ticket Médio</Text><Text style={styles.kpiValue}>{formatCurrency(ticketAverage)}</Text></View>
        </View>

        {/* Top produtos */}
        <View style={{ marginTop: 15 }}>
          <Text style={styles.subtitle}>Top Produtos</Text>
          {topProducts.map((p, i) => <Text key={i} style={styles.topProductText}>{p.name}: {p.qty}</Text>)}
        </View>

        {/* Gráficos */}
        <View style={{ marginTop: 20 }}>
          <Text style={styles.subtitle}>Receita por Hora</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <LineChart
              data={{ labels: Array.from({ length: 24 }, (_, i) => i.toString()), datasets: [{ data: hourlyRevenue }] }}
              width={Dimensions.get('window').width * 1.5} height={240} yAxisLabel="€"
              chartConfig={{ backgroundColor: "#fff", backgroundGradientFrom: "#fff", backgroundGradientTo: "#fff", decimalPlaces: 2, color: (opacity = 1) => `rgba(34,128,176,${opacity})`, labelColor: () => "#000" }}
              style={{ marginVertical: 8, borderRadius: 16 }}
            />
          </ScrollView>
        </View>

        {/* Tabela de vendas */}
        <View style={{ marginTop: 20 }}>
          <Text style={styles.subtitle}>Vendas Detalhadas</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator>
            <View>
              <View style={styles.tableHeaderRow}>
                <Text style={[styles.tableHeader, { width: 60 }]}>Mesa</Text>
                <Text style={[styles.tableHeader, { width: 200 }]}>Itens</Text>
                <Text style={[styles.tableHeader, { width: 100 }]}>Total</Text>
                <Text style={[styles.tableHeader, { width: 120 }]}>Operador</Text>
                <Text style={[styles.tableHeader, { width: 80 }]}>Hora</Text>
              </View>
              {tableData.map((row, i) => (
                <View key={i} style={[styles.tableRow, i % 2 === 0 && styles.tableRowAlt]}>
                  <Text style={[styles.tableCell, { width: 60 }]}>{row.mesa}</Text>
                  <Text style={[styles.tableCell, { width: 200 }]}>{row.items}</Text>
                  <Text style={[styles.tableCell, { width: 100 }]}>{formatCurrency(row.total)}</Text>
                  <Text style={[styles.tableCell, { width: 120 }]}>{row.operador}</Text>
                  <Text style={[styles.tableCell, { width: 80 }]}>{row.hora}</Text>
                </View>
              ))}
              <View style={styles.tableFooterRow}>
                <Text style={[styles.tableFooter, { width: 260 }]}>TOTAL</Text>
                <Text style={[styles.tableFooter, { width: 100 }]}>{formatCurrency(totalTable)}</Text>
              </View>
            </View>
          </ScrollView>
        </View>
      </ScrollView>

      <TouchableOpacity style={styles.exportButton} onPress={generatePDF}>
        <Text style={styles.exportButtonText}>Gerar PDF</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 50 },
  title: { fontSize: 26, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  kpiContainer: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  kpiCard: { flexBasis: '30%', backgroundColor: '#f2f2f2', padding: 15, margin: 5, borderRadius: 12, alignItems: 'center' },
  kpiLabel: { fontSize: 14, color: '#555' },
  kpiValue: { fontSize: 20, fontWeight: 'bold', marginTop: 5, color: '#1E90FF' },
  subtitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  topProductText: { fontSize: 16, marginVertical: 2 },
  exportButton: { backgroundColor: '#1E90FF', padding: 12, borderRadius: 8, margin: 20, alignItems: 'center' },
  exportButtonText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  tableHeaderRow: { flexDirection: 'row', backgroundColor: '#007ACC', paddingVertical: 8 },
  tableHeader: { fontWeight: 'bold', textAlign: 'center', paddingHorizontal: 5, color: '#fff' },
  tableRow: { flexDirection: 'row', paddingVertical: 6 },
  tableRowAlt: { backgroundColor: '#f1f1f1' },
  tableCell: { textAlign: 'center', paddingHorizontal: 5, fontSize: 14 },
  tableFooterRow: { flexDirection: 'row', backgroundColor: '#007ACC', paddingVertical: 8 },
  tableFooter: { fontWeight: 'bold', textAlign: 'center', paddingHorizontal: 5, color: '#fff' },
});
