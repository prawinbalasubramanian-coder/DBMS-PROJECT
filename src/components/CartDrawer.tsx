import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const cartItems = useQuery(api.cart.getCart) ?? [];
  const updateQuantity = useMutation(api.cart.updateQuantity);
  const removeFromCart = useMutation(api.cart.removeFromCart);
  const placeOrder = useMutation(api.orders.placeOrder);

  const [checkingOut, setCheckingOut] = useState(false);
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState("Credit Card");

  const total = cartItems.reduce((s, i) => s + (i.product?.price ?? 0) * i.quantity, 0);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await placeOrder({ shippingAddress: address, paymentMethod: payment });
      toast.success("Order placed successfully! 🎉");
      setCheckingOut(false);
      setAddress("");
      onClose();
    } catch (err: any) {
      toast.error(err.message ?? "Failed to place order");
    }
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-50" onClick={onClose} />
      )}
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-md bg-white z-50 shadow-2xl transform transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="text-xl font-bold text-gray-800">🛒 Your Cart</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            {cartItems.length === 0 ? (
              <div className="text-center py-16 text-gray-400">
                <div className="text-5xl mb-4">🛒</div>
                <p>Your cart is empty</p>
              </div>
            ) : checkingOut ? (
              <form onSubmit={handleCheckout} className="space-y-4">
                <h3 className="font-bold text-gray-800 text-lg">Checkout</h3>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Shipping Address</label>
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    required
                    rows={3}
                    placeholder="123 Main St, City, State, ZIP"
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Payment Method</label>
                  <select
                    value={payment}
                    onChange={(e) => setPayment(e.target.value)}
                    className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-300"
                  >
                    <option>Credit Card</option>
                    <option>Debit Card</option>
                    <option>PayPal</option>
                    <option>Apple Pay</option>
                  </select>
                </div>
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="font-semibold mb-2 text-sm">Order Summary</h4>
                  {cartItems.map((item) => (
                    <div key={item._id} className="flex justify-between text-sm text-gray-600 mb-1">
                      <span>{item.product?.name} × {item.quantity}</span>
                      <span>${((item.product?.price ?? 0) * item.quantity).toFixed(2)}</span>
                    </div>
                  ))}
                  <div className="border-t mt-2 pt-2 flex justify-between font-bold">
                    <span>Total</span>
                    <span>${total.toFixed(2)}</span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
                  >
                    Place Order
                  </button>
                  <button
                    type="button"
                    onClick={() => setCheckingOut(false)}
                    className="border px-4 py-3 rounded-xl hover:bg-gray-50"
                  >
                    Back
                  </button>
                </div>
              </form>
            ) : (
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div key={item._id} className="flex items-center gap-3 bg-gray-50 rounded-xl p-3">
                    <div className="text-3xl">{item.product?.images[0]}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-gray-800 truncate">{item.product?.name}</p>
                      <p className="text-indigo-600 font-bold text-sm">${item.product?.price}</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => updateQuantity({ cartItemId: item._id, quantity: item.quantity - 1 })}
                        className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm font-bold flex items-center justify-center"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity({ cartItemId: item._id, quantity: item.quantity + 1 })}
                        className="w-6 h-6 rounded-full bg-gray-200 hover:bg-gray-300 text-sm font-bold flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart({ cartItemId: item._id })}
                      className="text-red-400 hover:text-red-600 text-lg"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {cartItems.length > 0 && !checkingOut && (
            <div className="p-4 border-t">
              <div className="flex justify-between font-bold text-lg mb-4">
                <span>Total</span>
                <span className="text-indigo-600">${total.toFixed(2)}</span>
              </div>
              <button
                onClick={() => setCheckingOut(true)}
                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-semibold hover:bg-indigo-700 transition"
              >
                Proceed to Checkout
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
