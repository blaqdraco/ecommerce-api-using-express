export default function HomePage() {
  return (
    <div>
      <h1>Welcome</h1>
      <p>Demo frontend for the Express E-commerce API.</p>
      <ul>
        <li><a href="/products">Browse products</a></li>
        <li><a href="/auth">Register / Login</a></li>
        <li><a href="/cart">View cart</a></li>
      </ul>
    </div>
  );
}
