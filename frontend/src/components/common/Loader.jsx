export default function Loader({
  size = 8,
}) {
  return (
    <div className="flex justify-center items-center">
      <div
        style={{
          width: `${size * 4}px`,
          height: `${size * 4}px`,
        }}
        className="animate-spin rounded-full border-4 border-gray-300 border-t-indigo-600"
      />
    </div>
  );
}