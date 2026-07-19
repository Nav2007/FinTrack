export default function Container({
  children,
}) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-6">
      {children}
    </div>
  );
}