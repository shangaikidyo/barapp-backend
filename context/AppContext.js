import React, { createContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

export const AppContext = createContext();

export function AppProvider({ children }) {
  const [token, setTokenState] = useState(null);
  const [tables, setTables] = useState(
    Array.from({ length: 10 }, (_, i) => ({ id: i + 1, name: `Mesa ${i + 1}`, orders: [] }))
  );

  const [adminSales, setAdminSales] = useState([]);
  const [dailySales, setDailySales] = useState([]);
  const [weeklySales, setWeeklySales] = useState([]);
  const [monthlySales, setMonthlySales] = useState([]);
  const [lastCloseDate, setLastCloseDate] = useState(null);

  // Inventário e Promoções
  const [products, setProducts] = useState([]); // {id, name, category, stock, minStock, cost}
  const [promotions, setPromotions] = useState([]); // {id, name, startDate, endDate, discount}

  useEffect(() => {
    (async () => {
      try {
        const t = await AsyncStorage.getItem('@barapp_token');
        if (t) {
          setTokenState(t);
          axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
        }
      } catch (e) {
        console.warn('Erro a carregar token:', e.message);
      }
      autoClose();
    })();
  }, []);

  const setToken = async (t) => {
    try {
      setTokenState(t);
      if (t) {
        await AsyncStorage.setItem('@barapp_token', t);
        axios.defaults.headers.common['Authorization'] = `Bearer ${t}`;
      } else {
        await AsyncStorage.removeItem('@barapp_token');
        delete axios.defaults.headers.common['Authorization'];
      }
    } catch (e) {
      console.warn('Erro ao guardar token:', e.message);
    }
  };

  function addProductToTable(tableId, product) {
    const quantity = product.quantity && product.quantity > 0 ? product.quantity : 1;
    setTables(prev => prev.map(t => {
      if (t.id !== tableId) return t;
      const existing = t.orders.find(o => o.id === product.id);
      if (existing) {
        return { ...t, orders: t.orders.map(o => o.id === product.id ? { ...o, quantity: o.quantity + quantity } : o) };
      } else {
        return { ...t, orders: [...t.orders, { id: product.id, name: product.name, price: product.price || 0, quantity, promoId: product.promoId || null }] };
      }
    }));
  }

  function removeProductFromTable(tableId, productId) {
    setTables(prev => prev.map(t => {
      if (t.id !== tableId) return t;
      return {
        ...t,
        orders: t.orders.map(o => o.id === productId ? { ...o, quantity: Math.max(0, o.quantity - 1) } : o)
                        .filter(o => o.quantity > 0),
      };
    }));
  }

  function renameTable(tableId, newName) {
    setTables(prev => prev.map(t => t.id === tableId ? { ...t, name: newName } : t));
  }

  function finalizeTable(tableId) {
    setTables(prev => {
      const table = prev.find(t => t.id === tableId);
      if (table && table.orders && table.orders.length) {
        const closedTable = { ...table, closedAt: new Date().toISOString() };
        setAdminSales(s => [...s, closedTable]);
        setDailySales(s => [...s, closedTable]);
      }
      return prev.map(t => t.id === tableId ? { ...t, orders: [] } : t);
    });
  }

  function closeDay() {
    if (dailySales.length === 0) return null;
    const now = new Date();
    const total = dailySales.reduce(
      (sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0),
      0
    );
    setWeeklySales(prev => [...prev, ...dailySales]);
    setMonthlySales(prev => [...prev, ...dailySales]);
    setDailySales([]);
    return { total, closedAt: now.toISOString() };
  }

  function autoClose() {
    const now = new Date();
    const today = now.toISOString().split('T')[0];
    if (lastCloseDate === today) return;
    if (dailySales.length > 0) closeDay();
    if (now.getDay() === 0 && weeklySales.length > 0) setWeeklySales([]);
    const lastDayOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    if (now.getDate() === lastDayOfMonth && monthlySales.length > 0) setMonthlySales([]);
    setLastCloseDate(today);
  }

  const calculateTotal = (sales) => sales.reduce((sum, sale) => sum + sale.orders.reduce((s, o) => s + o.price * o.quantity, 0), 0);

  const getStatistics = () => {
    const now = new Date();
    const year = now.getFullYear();
    const daily = dailySales;
    const weekly = weeklySales;
    const monthly = monthlySales;
    const annual = adminSales.filter(sale => new Date(sale.closedAt).getFullYear() === year);

    const totalDaily = calculateTotal(daily);
    const totalWeekly = calculateTotal(weekly);
    const totalMonthly = calculateTotal(monthly);
    const totalAnnual = calculateTotal(annual);

    const profitRate = 0.2;

    // INVENTÁRIO
    const inventory = products.map(p => {
      const soldToday = dailySales.reduce((sum, sale) => {
        return sum + sale.orders.filter(o => o.id === p.id).reduce((s,o)=>s+o.quantity,0);
      },0);
      return { ...p, usedToday: soldToday, alert: p.stock - soldToday <= p.minStock };
    });

    // MARGENS
    const margins = products.map(p => {
      const soldOrders = dailySales.flatMap(sale => sale.orders.filter(o => o.id === p.id));
      const revenue = soldOrders.reduce((sum,o)=>sum + o.price*o.quantity,0);
      const quantity = soldOrders.reduce((sum,o)=>sum+o.quantity,0);
      const cost = p.cost * quantity;
      const margin = revenue - cost;
      const marginPercent = revenue ? (margin/revenue)*100 : 0;
      return { ...p, revenue, cost, margin, marginPercent };
    });

    // PROMOÇÕES
    const promoStats = promotions.map(promo => {
      const used = dailySales.flatMap(sale => sale.orders.filter(o => o.promoId === promo.id));
      const revenueLost = used.reduce((sum,o)=>sum + (o.price * o.quantity * (promo.discount/100)),0);
      return { ...promo, usedCount: used.length, revenueLost };
    });

    return {
      daily: { total: totalDaily, profit: totalDaily * profitRate },
      weekly: { total: totalWeekly, profit: totalWeekly * profitRate },
      monthly: { total: totalMonthly, profit: totalMonthly * profitRate },
      annual: { total: totalAnnual, profit: totalAnnual * profitRate },
      inventory,
      margins,
      promotions: promoStats
    };
  };

  return (
    <AppContext.Provider value={{
      token,
      setToken,
      tables,
      setTables,
      addProductToTable,
      removeProductFromTable,
      renameTable,
      finalizeTable,
      adminSales,
      dailySales,
      weeklySales,
      monthlySales,
      closeDay,
      autoClose,
      getStatistics,
      products,
      setProducts,
      promotions,
      setPromotions
    }}>
      {children}
    </AppContext.Provider>
  );
}
