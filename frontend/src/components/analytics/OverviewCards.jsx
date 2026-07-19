import {
    TrendingUp,
    TrendingDown,
    Wallet,
    Calendar,
    PiggyBank,
} from "lucide-react";

const cards = [
    {
        key: "totalIncome",
        title: "Total Income",
        icon: TrendingUp,
        color: "text-green-600",
    },
    {
        key: "totalExpense",
        title: "Total Expense",
        icon: TrendingDown,
        color: "text-red-600",
    },
    {
        key: "netSavings",
        title: "Net Savings",
        icon: PiggyBank,
        color: "text-blue-600",
    },
    {
        key: "savingsRate",
        title: "Savings Rate",
        icon: Wallet,
        color: "text-purple-600",
        suffix: "%",
    },
    {
        key: "averageDailyExpense",
        title: "Daily Avg Expense",
        icon: Calendar,
        color: "text-orange-600",
    },
];

export default function OverviewCards({ overview }) {
    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-5">
            {cards.map((card) => {
                const Icon = card.icon;

                return (
                    <div
                        key={card.key}
                        className="rounded-xl border bg-white p-5 shadow-sm"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-gray-500">
                                {card.title}
                            </p>

                            <Icon
                                className={`${card.color}`}
                                size={22}
                            />
                        </div>

                        <h2 className="mt-4 text-2xl font-bold">
                            ₹{overview[card.key]}
                            {card.suffix ?? ""}
                        </h2>
                    </div>
                );
            })}
        </div>
    );
}