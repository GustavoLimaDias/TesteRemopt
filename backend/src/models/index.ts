import { OrderItem } from './order-item.model';
import { Order } from './order.model';
import { Product } from './product.model';

Order.hasMany(OrderItem, { as: 'items', foreignKey: 'orderId' });
OrderItem.belongsTo(Order, { as: 'order', foreignKey: 'orderId' });
OrderItem.belongsTo(Product, { as: 'product', foreignKey: 'productId' });

export { Order, OrderItem, Product };
