import dayjs from "dayjs";
import CalendarHeatmap from "react-calendar-heatmap";
import "react-calendar-heatmap/dist/styles.css";

export default function ExpenseHeatmap({ data }) {
    const startDate = dayjs().subtract(364, "day").toDate();
    const endDate = new Date();

    const values = data.map((item) => ({
        date: dayjs(item.date).format("YYYY-MM-DD"),
        count: item.amount,
    }));

    const maxExpense = Math.max(
        ...values.map((item) => item.count),
        1
    );

    const getClassForValue = (value) => {
        if (!value || value.count === 0) return "heat-empty";

        const intensity = value.count / maxExpense;

        if (intensity < 0.25) return "heat-1";
        if (intensity < 0.5) return "heat-2";
        if (intensity < 0.75) return "heat-3";

        return "heat-4";
    };

    return (
        <div className="rounded-xl border bg-white dark:bg-neutral-900 shadow-sm p-6">
            <h2 className="mb-6 text-xl font-semibold">
                Expense Heatmap
            </h2>

            <div className="overflow-x-auto">
                <div className="min-w-[980px]">
                    <CalendarHeatmap
                        startDate={startDate}
                        endDate={endDate}
                        values={values}
                        classForValue={getClassForValue}
                        showWeekdayLabels
                        titleForValue={(value) => {
                            if (!value || !value.date) {
                                return "No expense";
                            }

                            return `${dayjs(value.date).format(
                                "DD MMM YYYY"
                            )}\n₹${value.count}`;
                        }}
                    />
                </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 text-sm text-gray-500 dark:text-gray-400">
                <span>Less</span>

                <div className="h-4 w-4 rounded heat-empty"></div>
                <div className="h-4 w-4 rounded heat-1"></div>
                <div className="h-4 w-4 rounded heat-2"></div>
                <div className="h-4 w-4 rounded heat-3"></div>
                <div className="h-4 w-4 rounded heat-4"></div>

                <span>More</span>
            </div>
        </div>
    );
}