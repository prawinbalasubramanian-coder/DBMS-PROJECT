import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

const STATUS_COLORS: Record<string, string> = {
  confirmed: "bg-green-100 text-green-700",
  processing: "bg-yellow-100 text-yellow-700",
  shipped: "bg-blue-100 text-blue-700",
  delivered: "bg-purple-100 text-purple-700",
};

export function OrdersPage() {
  const orders = useQuery(api.orders.getMyOrders) ?? [];

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">📦 My Orders</h2>
      {orders.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <div className="text-6xl mb-4">📦</div>
          <p className="text-lg">No orders yet</p>
          <p className="text-sm mt-1">Start shopping to see your orders here</p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order._id} className="bg-white rounded-2xl border shadow-sm p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-xs text-gray-400 mb-1">Order ID</p>
                  <p className="font-mono text-sm text-gray-600">{order._id.slice(-8).toUpperCase()}</p>
                </div>
                <div className="text-right">
                  <span className={`text-xs font-semibold px-3 py-1 rounded-full ${STATUS_COLORS[order.status] ?? "bg-gray-100 text-gray-600"}`}>
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    {new Date(order._creationTime).toLocaleDateString()}
                  </p>
                </div>
              </div>

              <div className="space-y-2 mb-4">
                {order.items.map((item, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-2xl">{item.image}</span>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-700">{item.name}</p>
                      <p className="text-xs text-gray-400">Qty: {item.quantity} × ${item.price}</p>
                    </div>
                    <p className="text-sm font-semibold text-gray-800">
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="border-t pt-3 flex items-center justify-between">
                <div>
                  {order.shippingAddress && (
                    <p className="text-xs text-gray-400">📍 {order.shippingAddress}</p>
                  )}
                  {order.paymentMethod && (
                    <p className="text-xs text-gray-400">💳 {order.paymentMethod}</p>
                  )}
                </div>
                <div className="text-right">
                  <p className="text-xs text-gray-400">Total</p>
                  <p className="font-bold text-indigo-600 text-lg">${order.total.toFixed(2)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
