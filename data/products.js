// data/products.js
export const PRODUCTS = [
  // Café (duas subcategorias com imagens locais)
  { id: 1, name: "Café Expresso",        category: "Café", subcategory: "Café Expresso",  price: 1.50, image: require('../assets/images/cafe.jpg') },
  { id: 2, name: "Café Americano",       category: "Café", subcategory: "Café Americano", price: 1.80, image: require('../assets/images/pingo.png') },

  // Outras amostras (sem imagem local)
  { id: 3, name: "Água c/Gás 500ml",     category: "Águas c/Gás", subcategory: "500ml", price: 1.00 },
  { id: 4, name: "Cerveja 330ml",        category: "Cerveja", subcategory: "Lata 330ml", price: 2.50 },
  { id: 5, name: "Refrigerante Cola 330",category: "Refrigerantes", subcategory: "Cola", price: 1.50 },
  // adiciona aqui mais produtos conforme precisares
];
