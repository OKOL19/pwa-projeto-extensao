const { createApp } = Vue;
createApp({
  data() {
    return {
      contador: 0,
      menuAberto: false,

      produtos: [
        { id: 1, nome: "Arcondicionado", preco: 1900.0 },
        { id: 2, nome: "Geladeira", preco: 1200.0 },
        { id: 3, nome: "Freezer", preco: 2200.0 },
      ],
      carrinho: [],
    };
  },

  methods: {
    adicionarCarrinho(p) {
      this.carrinho.push(p);
    },
    removerCarrinho(idx) {
      this.carrinho.splice(idx, 1);
    },
  },
}).mount("#app");
