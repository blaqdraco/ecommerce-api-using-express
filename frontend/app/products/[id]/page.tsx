import Link from 'next/link';

async function getProduct(id: string) {
  const res = await fetch(`${process.env.API_BASE_URL || 'http://localhost:4000'}/api/products/${id}`, { cache: 'no-store' });
  if (!res.ok) return null;
  return res.json();
}

export default async function ProductDetail({ params }: { params: { id: string } }) {
  const product = await getProduct(params.id);
  if (!product) return <p>Not found</p>;
  return (
    <div>
      <h1>{product.name}</h1>
      <p>{product.description}</p>
      <p>Price: ${(product.price_cents / 100).toFixed(2)}</p>
      <p>Stock: {product.stock}</p>
      <Link href="/products">Back</Link>
    </div>
  );
}
