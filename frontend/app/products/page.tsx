import useSWR from 'swr';
import Link from 'next/link';

const fetcher = (url: string) => fetch(url).then(res => res.json());

export default function ProductsPage() {
  const { data, error, isLoading } = useSWR('/api/products', fetcher);

  if (isLoading) return <p>Loading…</p>;
  if (error) return <p>Error loading products</p>;

  return (
    <div>
      <h1>Products</h1>
      <ul>
        {data?.map((p: any) => (
          <li key={p.id}>
            <strong>{p.name}</strong> — ${(p.price_cents / 100).toFixed(2)} (stock: {p.stock})
            {' '}
            <Link href={`/products/${p.id}`}>View</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
