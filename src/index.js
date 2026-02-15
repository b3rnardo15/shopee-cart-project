import createItem from "./models/item.js";
import * as cartService from "./services/cart.js";
import readline from "readline";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const question = (q) => new Promise((res) => rl.question(q, (ans) => res(ans)));

const cart = [];

function formatCurrency(v) {
    return v.toFixed(2);
}

function cartSummary(userCart) {
    const items = userCart.reduce((s, it) => s + it.quantity, 0);
    const total = userCart.reduce((s, it) => s + it.subtotal(), 0);
    return { items, total };
}

function printCartWithIndices(userCart) {
    if (userCart.length === 0) {
        console.log("\nCarrinho vazio.");
        return;
    }
    console.log("\nItens no carrinho:");
    userCart.forEach((item, i) => {
        console.log(`${i + 1}. ${item.name} - R$ ${formatCurrency(item.price)} | ${item.quantity}x | Subtotal: ${formatCurrency(item.subtotal())}`);
    });
}

async function showMenu() {
    console.log("\n=== Shopee Cart - Menu ===");
    const summary = cartSummary(cart);
    console.log(`Itens no carrinho: ${summary.items} | Total: R$ ${formatCurrency(summary.total)}`);
    console.log("1. Adicionar produto ao carrinho");
    console.log("2. Remover produto do carrinho");
    console.log("3. Alterar quantidade de um produto");
    console.log("4. Ver carrinho detalhado");
    console.log("5. Finalizar compra");
    console.log("0. Sair");
}

async function handleAdd() {
    const name = (await question("Nome do produto: ")).trim();
    if (!name) {
        console.log("Nome inválido.");
        return;
    }
    const priceInput = (await question("Preço (ex: 19.90): ")).trim().replace(",", ".");
    const price = parseFloat(priceInput);
    if (Number.isNaN(price) || price <= 0) {
        console.log("Preço inválido.");
        return;
    }
    const qtyInput = (await question("Quantidade: ")).trim();
    const quantity = parseInt(qtyInput, 10);
    if (Number.isNaN(quantity) || quantity <= 0) {
        console.log("Quantidade inválida.");
        return;
    }
    const item = await createItem(name, price, quantity);
    await cartService.addItem(cart, item);
    console.log(`Produto '${name}' adicionado (${quantity}x).`);
}

async function handleRemove() {
    if (cart.length === 0) {
        console.log("Carrinho vazio.");
        return;
    }
    printCartWithIndices(cart);
    const idxInput = (await question("Escolha o número do item para remover: ")).trim();
    const idx = parseInt(idxInput, 10) - 1;
    if (Number.isNaN(idx) || idx < 0 || idx >= cart.length) {
        console.log("Índice inválido.");
        return;
    }
    const mode = (await question("Remover (1) uma unidade ou (2) deletar totalmente? [1/2]: ")).trim();
    if (mode === "1") {
        await cartService.removeItem(cart, cart[idx]);
        console.log("Removida uma unidade.");
        return;
    }
    await cartService.deleteItem(cart, cart[idx].name);
    console.log("Produto deletado do carrinho.");
}

async function handleChangeQuantity() {
    if (cart.length === 0) {
        console.log("Carrinho vazio.");
        return;
    }
    printCartWithIndices(cart);
    const idxInput = (await question("Escolha o número do item para alterar quantidade: ")).trim();
    const idx = parseInt(idxInput, 10) - 1;
    if (Number.isNaN(idx) || idx < 0 || idx >= cart.length) {
        console.log("Índice inválido.");
        return;
    }
    const qtyInput = (await question("Nova quantidade (0 para deletar): ")).trim();
    const newQty = parseInt(qtyInput, 10);
    if (Number.isNaN(newQty) || newQty < 0) {
        console.log("Quantidade inválida.");
        return;
    }
    await cartService.updateQuantity(cart, cart[idx].name, newQty);
    console.log("Quantidade atualizada.");
}

async function main() {
    console.log("Bem-vindo ao seu carrinho Shopee!");

    while (true) {
        await showMenu();
        const choice = (await question("Escolha uma opção: ")).trim();
        switch (choice) {
            case "1":
                await handleAdd();
                break;
            case "2":
                await handleRemove();
                break;
            case "3":
                await handleChangeQuantity();
                break;
            case "4":
                printCartWithIndices(cart);
                break;
            case "5":
                await cartService.calculateTotal(cart);
                cart.length = 0;
                console.log("Compra finalizada. Carrinho limpo.");
                break;
            case "0":
                console.log("Saindo...");
                rl.close();
                return;
            default:
                console.log("Opção inválida. Tente novamente.");
        }
    }
}

main();
