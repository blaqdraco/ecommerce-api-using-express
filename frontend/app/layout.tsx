export const metadata = {
  title: 'E-commerce Demo',
  description: 'Frontend for Express E-commerce API',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif', margin: 0 }}>
        <header style={{ padding: '12px 16px', background: '#111', color: '#fff' }}>
          <a href="/" style={{ color: '#fff', textDecoration: 'none', fontWeight: 700 }}>E-commerce</a>
          <nav style={{ float: 'right' }}>
            <a href="/products" style={{ color: '#fff', marginRight: 16 }}>Products</a>
            <a href="/cart" style={{ color: '#fff', marginRight: 16 }}>Cart</a>
            <a href="/auth" style={{ color: '#fff' }}>Auth</a>
          </nav>
        </header>
        <main style={{ padding: 16 }}>{children}</main>
      </body>
    </html>
  );
}
