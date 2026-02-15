// Servico responsavel por gerenciar as acoes do carrinho de compras

// Adiciona um item ao carrinho
async function addItem(userCart, item) {
    const index = userCart.findIndex((p) => p.name === item.name);
    if (index !== -1) {
        userCart[index].quantity += item.quantity;
        return;
    }
    userCart.push(item);
}

// Deleta um item do carrinho pelo indice
async function deleteItem(userCart, name) {
    const index = userCart.findIndex((item) => item.name === name);
    if (index !== -1) {
        userCart.splice(index, 1);
    }
}

// Remove uma unidade de um item ou deleta se for a ultima
async function removeItem(userCart, item) {
    const indexFound = userCart.findIndex((p) => p.name === item.name);

    if (indexFound === -1) {
        return;
    }

    if (userCart[indexFound].quantity > 1) {
        userCart[indexFound].quantity -= 1;
        return;
    }

    if (userCart[indexFound].quantity === 1) {
        userCart.splice(indexFound, 1);
    }
}

// Calcula o valor total do carrinho
async function calculateTotal(userCart) {
    const result = userCart.reduce((total, item) => total + item.subtotal(), 0);
    console.log("\nShopee Cart TOTAL:");
    console.log(`Total: ${result.toFixed(2)}`);
}

// Exibe os itens do carrinho
async function displayCart(userCart) {
    console.log("\nShopee cart list:");
    userCart.forEach((item, index) => {
        console.log(`${index + 1}. ${item.name} - R$ ${item.price} | ${item.quantity}x | Subtotal: ${item.subtotal()}`);
    });
}

// Atualiza a quantidade de um item pelo nome
async function updateQuantity(userCart, name, newQuantity) {
    const index = userCart.findIndex((p) => p.name === name);
    if (index === -1) return;
    if (newQuantity <= 0) {
        userCart.splice(index, 1);
        return;
    }
    userCart[index].quantity = newQuantity;
}

export {
    addItem,
    calculateTotal,
    deleteItem,
    removeItem,
    displayCart,
    updateQuantity
};
