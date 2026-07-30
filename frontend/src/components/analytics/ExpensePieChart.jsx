import Chart from "react-apexcharts";

export default function ExpensePieChart({ data }) {
    const options = {
        chart: {
            toolbar: {
                show: false,
            },
        },

        labels: data.map((item) => item.category),

        legend: {
            position: "bottom",
        },

        dataLabels: {
            enabled: true,
        },

        tooltip: {
            y: {
                formatter: (value) => `₹${value}`,
            },
        },
    };

    const series = data.map((item) => item.amount);

    return (
        <div className="bg-white rounded-xl border shadow-sm p-6">
            <h2 className="text-lg font-semibold mb-4">
                Expense Breakdown
            </h2>

            <Chart
                options={options}
                series={series}
                type="donut"
                height={350}
            />
        </div>
    );
}