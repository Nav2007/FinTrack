import Chart from "react-apexcharts";

export default function MonthlyTrendChart({ data }) {
    const options = {
        chart: {
            toolbar: {
                show: false,
            },
            zoom: {
                enabled: false,
            },
        },

        stroke: {
            curve: "smooth",
            width: 3,
        },

        dataLabels: {
            enabled: false,
        },

        xaxis: {
            categories: data.map((item) => item.month),
        },

        yaxis: {
            labels: {
                formatter: (value) => `₹${value}`,
            },
        },

        tooltip: {
            y: {
                formatter: (value) => `₹${value}`,
            },
        },

        legend: {
            position: "top",
        },
    };

    const series = [
        {
            name: "Income",
            data: data.map((item) => item.income),
        },
        {
            name: "Expense",
            data: data.map((item) => item.expense),
        },
    ];

    return (
        <div className="bg-white rounded-xl shadow-sm border p-6">
            <h2 className="text-lg font-semibold mb-4">
                Monthly Trend
            </h2>

            <Chart
                options={options}
                series={series}
                type="area"
                height={350}
            />
        </div>
    );
}