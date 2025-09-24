'use client';
import { useState } from 'react';

export default function CartPage() {
  const [token, setToken] = useState('');
  const [cart, setCart] = useState<any>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [productId, setProductId] = useState('');
  const [quantity, setQuantity] = useState('1');

  async function api(path: string, init?: RequestInit) {
    const res = await fetch(`/api${path}`, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
        ...(init?.headers || {}),
      },
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Request failed');
    return data;
  }

  const loadCart = async () => {
    try {
      setMessage(null);
      const data = await api('/cart');
      setCart(data);
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  const addItem = async () => {
    try {
      setMessage(null);
      await api('/cart/items', {
        method: 'POST',
        body: JSON.stringify({ product_id: Number(productId), quantity: Number(quantity) }),
      });
      await loadCart();
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  const checkout = async () => {
    try {
      setMessage(null);
      const order = await api('/orders', { method: 'POST' });
      setMessage(`Order ${order.order.id} created`);
      await loadCart();
    } catch (e: any) {
      setMessage(e.message);
    }
  };

  return (
    <div>
      <h1>Cart</h1>
      <div style={{ display: 'grid', gap: 8, maxWidth: 400 }}>
        <input placeholder="Paste token from Auth page" value={token} onChange={e => setToken(e.target.value)} />
        <div style={{ display: 'flex', gap: 8 }}>
          <button onClick={loadCart}>Load Cart</button>
          <button onClick={checkout}>Checkout</button>
        </div>
        <div>
          <h3>Add item</h3>
          <input placeholder="Product ID" value={productId} onChange={e => setProductId(e.target.value)} />
          <input placeholder="Qty" value={quantity} onChange={e => setQuantity(e.target.value)} />
          <button onClick={addItem}>Add to cart</button>
        </div>
        {message && <p>{message}</p>}
      </div>
      {cart && (
        <div>
          <h3>Items</h3>
          <ul>
            {cart.items.map((i: any) => (
              <li key={i.id}>
                {i.name} x {i.quantity} — ${(i.price_cents / 100).toFixed(2)}
              </li>
            ))}
          </ul>
          <p>Total: ${(cart.total_cents / 100).toFixed(2)}</p>
        </div>
      )}
    </div>
  );
}
