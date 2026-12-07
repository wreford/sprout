from dataclasses import dataclass, replace


@dataclass(frozen=True)
class Order:
    quantity: int
    rate: int

    @property
    def cost(self):
        return self.quantity * self.rate


order = Order(quantity=40, rate=125)
more = replace(order, quantity=50)
print([order.cost, more.cost])
