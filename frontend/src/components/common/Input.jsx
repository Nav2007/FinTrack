import { forwardRef } from "react";
import clsx from "clsx";

const Input = forwardRef(function Input(
  { label, error, className = "", ...props },
  ref
) {
  return (
    <div className="w-full">
      {label && (
        <label className="mb-1 block text-sm font-medium text-gray-700">
          {label}
        </label>
      )}

      <input
        ref={ref}
        {...props}
        className={clsx(
          "w-full rounded-lg border border-gray-300 px-3 py-2",
          "focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200",
          error && "border-red-500 focus:border-red-500 focus:ring-red-200",
          className
        )}
      />

      {error && (
        <p className="mt-1 text-sm text-red-500">
          {error}
        </p>
      )}
    </div>
  );
});

export default Input;