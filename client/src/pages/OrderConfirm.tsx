import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { api } from "../lib/api";
import { CheckCircle, Package, MapPin, Clock } from "lucide-react";

const STATUS_STEPS = ["pending", "confirmed", "shipped", "delivered"];

export default function OrderConfirm() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useQuery({ queryKey: ["order", id], queryFn: () => api.get(`/orders/${id}`) });

  if (isLoading) return <div className="max-w-2xl mx-auto px-4 py-12 text-center text-slate-400">Loading order...</div>;
  if (!order) return <div className="text-center py-20 text-slate-400">Order not found</div>;

  const stepIdx = STATUS_STEPS.indexOf(order.status);

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      {/* Success Header */}
      <div className="text-center mb-10">
        <div className="w-20 h-20 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={40} className="text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">Order Placed Successfully!</h1>
        <p className="text-slate-500 mt-2">Order #{order.id} · {new Date(order.createdAt).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}</p>
        {order.trackingNumber && <p className="text-sm text-violet-600 mt-1 font-medium">Tracking: {order.trackingNumber}</p>}
      </div>

      {/* Status Tracker */}
      <div className="card p-6 mb-6">
        <h2 className="font-bold mb-5 flex items-center gap-2"><Clock size={18} className="text-violet-500" /> Order Status</h2>
        <div className="flex items-center justify-between relative">
          <div className="absolute top-4 left-0 right-0 h-0.5 bg-slate-200 dark:bg-slate-700 z-0" />
          <div className="absolute top-4 left-0 h-0.5 bg-violet-500 z-0 transition-all" style={{ width: `${(stepIdx / (STATUS_STEPS.length - 1)) * 100}%` }} />
          {STATUS_STEPS.map((step, i) => (
            <div key={step} className="flex flex-col items-center gap-2 relative z-10">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2 transition ${i <= stepIdx ? "bg-violet-600 border-violet-600 text-white" : "bg-white dark:bg-slate-900 border-slate-300 text-slate-400"}`}>
                {i <= stepIdx ? "✓" : i + 1}
              </div>
              <span className="text-xs font-medium capitalize text-center hidden sm:block">{step}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Items */}
      <div className="card p-5 mb-6">
        <h2 className="font-bold mb-4 flex items-center gap-2"><Package size={18} className="text-violet-500" /> Order Items</h2>
        <div className="space-y-3">
          {order.items?.map((item: any) => {
            const img = Array.isArray(item.images) ? item.images[0] : item.images;
            return (
              <div key={item.id} className="flex gap-3 items-center">
                <img src={img || "https://images.unsplash.com/photo-1560343090-f0409e92791a?w=100"} alt={item.name} className="w-14 h-14 rounded-lg object-cover" />
                <div className="flex-1">
                  <p className="font-medium text-sm line-clamp-1">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                </div>
                <p className="font-semibold text-sm">₹{(parseFloat(item.price) * item.quantity).toLocaleString()}</p>
              </div>
            );
          })}
        </div>
        <div className="border-t border-slate-200 dark:border-slate-700 mt-4 pt-3 flex justify-between font-bold">
          <span>Total Paid</span>
          <span className="text-violet-600">₹{parseFloat(order.totalAmount).toLocaleString()}</span>
        </div>
      </div>

      {/* Delivery Address */}
      {order.address && (
        <div className="card p-5 mb-8">
          <h2 className="font-bold mb-3 flex items-center gap-2"><MapPin size={18} className="text-violet-500" /> Delivery To</h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {order.address.street}, {order.address.city}, {order.address.state} - {order.address.zip}
          </p>
        </div>
      )}

      <div className="flex gap-4">
        <Link href="/account/orders" className="flex-1 btn-primary text-center py-3">View My Orders</Link>
        <Link href="/products" className="flex-1 btn-outline text-center py-3">Continue Shopping</Link>
      </div>
    </div>
  );
}
