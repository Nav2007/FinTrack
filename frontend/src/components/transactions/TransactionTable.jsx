import Button from "../common/Button";

export default function TransactionTable({
    transactions,
    onDelete,
}) {
    if (transactions.length === 0) {
        return (
            <div className="rounded-lg border bg-white py-16 text-center shadow-sm">
                <h3 className="text-lg font-semibold text-gray-700">
                    No transactions yet
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                    Start by adding your first income or expense.
                </p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden rounded-lg border bg-white shadow-sm">
            <table className="min-w-full">
                <thead className="bg-slate-100 text-slate-700">
                    <tr>
                        <th className="px-5 py-3 text-left font-semibold">
                            Date
                        </th>

                        <th className="px-5 py-3 text-left font-semibold">
                            Type
                        </th>

                        <th className="px-5 py-3 text-left font-semibold">
                            Category
                        </th>

                        <th className="px-5 py-3 text-left font-semibold">
                            Account
                        </th>

                        <th className="px-5 py-3 text-left font-semibold">
                            Description
                        </th>

                        <th className="px-5 py-3 text-right font-semibold">
                            Amount
                        </th>

                        <th className="px-5 py-3 text-center font-semibold">
                            Actions
                        </th>
                    </tr>
                </thead>

                <tbody>
                    {transactions.map((transaction) => (
                        <tr
                            key={transaction.id}
                            className="border-t odd:bg-white even:bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                            <td className="px-5 py-4 whitespace-nowrap">
                                {new Date(
                                    transaction.transactionDateTime
                                ).toLocaleString("en-IN", {
                                    day: "2-digit",
                                    month: "short",
                                    year: "numeric",
                                    hour: "2-digit",
                                    minute: "2-digit",
                                })}
                            </td>

                            <td className="px-5 py-4">
                                <span
                                    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                        transaction.transactionType ===
                                        "income"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                    }`}
                                >
                                    {transaction.transactionType}
                                </span>
                            </td>

                            <td className="px-5 py-4">
                                {transaction.categoryName}
                            </td>

                            <td className="px-5 py-4">
                                {transaction.accountName}
                            </td>

                            <td className="px-5 py-4 max-w-xs truncate">
                                {transaction.description || "-"}
                            </td>

                            <td
                                className={`px-5 py-4 text-right font-semibold ${
                                    transaction.transactionType ===
                                    "income"
                                        ? "text-green-600"
                                        : "text-red-600"
                                }`}
                            >
                                {transaction.transactionType === "income"
                                    ? "+"
                                    : "-"}{" "}
                                ₹
                                {Number(
                                    transaction.amount
                                ).toLocaleString("en-IN", {
                                    minimumFractionDigits: 2,
                                })}
                            </td>

                            <td className="px-5 py-4 text-center">
                                <Button
                                    onClick={() =>
                                        onDelete(transaction.id)
                                    }
                                    className="bg-red-600 hover:bg-red-700"
                                >
                                    Delete
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}