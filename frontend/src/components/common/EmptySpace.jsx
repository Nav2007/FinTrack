export default function EmptyState({
  title,
  description,
  button,
}) {
  return (
    <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center">
      <h2 className="text-lg font-semibold">
        {title}
      </h2>

      {description && (
        <p className="mt-2 text-gray-500">
          {description}
        </p>
      )}

      {button && (
        <div className="mt-5">
          {button}
        </div>
      )}
    </div>
  );
}