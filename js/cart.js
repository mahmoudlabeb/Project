import { UI } from './ui.js';

export class Cart {
    #items; 

    constructor() {
        this.#items = []; 
    }

    addItem(product) {
        const existingItem = this.#items.find(item => item.id === product.id);
        if (existingItem) {
            existingItem.qty += 1;
        } else {
            this.#items.push({ ...product, qty: 1 });
        }
        UI.showToast(`${product.name} added to cart!`);
        this.#updateBadge();
    }

    updateQuantity(id, change) {
        const item = this.#items.find(item => item.id === id);
        if (item) {
            item.qty += change;
            if (item.qty <= 0) {
                this.#items = this.#items.filter(i => i.id !== id);
            }
        }
        this.#updateBadge();
    }

    getTotal() {
        return this.#items.reduce((total, item) => total + (item.price * item.qty), 0).toFixed(2);
    }

    clearCart() {
        this.#items = [];
        this.#updateBadge();
    }

    getItems() {
        return this.#items; 
    }

    #updateBadge() { 
        const totalItems = this.#items.reduce((sum, item) => sum + item.qty, 0);
        document.getElementById('cart-badge').innerText = totalItems;
    }
}