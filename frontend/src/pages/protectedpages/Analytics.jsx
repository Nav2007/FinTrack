import { useEffect, useState } from "react";
import OverviewCards from "../../components/analytics/OverviewCards";
import MonthlyTrendChart from "../../components/analytics/MonthlyTrendChart";
import { getAnalytics } from "../../api/analyticsApi";
import ExpensePieChart from "../../components/analytics/ExpensePieChart";
import IncomePieChart from "../../components/analytics/IncomePieChart";
// import ExpenseHeatmap from "../../components/analytics/ExpenseHeatmap";

export default function Analytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const response = await getAnalytics();
                setAnalytics(response);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchAnalytics();
    }, []);

    if (loading) {
        return <p>Loading analytics...</p>;
    }
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-6">
                Analytics
            </h1>

           <OverviewCards overview={analytics.overview} />
           <MonthlyTrendChart data={analytics.monthlyTrend}/>
           <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExpensePieChart data={analytics.expenseByCategory}/>
        <IncomePieChart data={analytics.incomeByCategory}/>
        {/* <ExpenseHeatmap data={analytics.heatmap}/> */}
</div>
           
        </div>
    );
}