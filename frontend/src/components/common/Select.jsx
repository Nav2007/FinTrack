import { forwardRef } from "react";

const Select = forwardRef(function Select(
  {
    label,
    options = [],
    error,
    className = "",
    children,
    ...props
  },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <select
        ref={ref}
        {...props}
        className={`w-full rounded-lg border px-3 py-2
        ${
          error
            ? "border-red-500 focus:ring-red-200 focus:border-red-500"
            : "border-gray-300 focus:ring-indigo-200 focus:border-indigo-500"
        }
        focus:outline-none focus:ring-2 ${className}`}
      >
        {children
          ? children
          : options.map((option) => (
              <option
                key={option.value}
                value={option.value}
              >
                {option.label}
              </option>
            ))}
      </select>

      {error && (
        <p className="mt-1 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
});

export default Select;