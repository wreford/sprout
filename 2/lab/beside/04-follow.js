class Order {
  constructor({ quantity, rate }) {
    this.quantity = quantity;
    this.rate = rate;
  }
  get cost() {
    return this.quantity * this.rate;
  }
}
const order = new Order({ quantity: 40, rate: 125 });
const more = new Order({ ...order, quantity: 50 });
console.log([order.cost, more.cost]);
