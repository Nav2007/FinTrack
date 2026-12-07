import { useCallback, useEffect, useState } from "react";
import OverviewCards from "../../components/analytics/OverviewCards";
import MonthlyTrendChart from "../../components/analytics/MonthlyTrendChart";
import { getAnalytics } from "../../api/analyticsApi";
import ExpensePieChart from "../../components/analytics/ExpensePieChart";
import IncomePieChart from "../../components/analytics/IncomePieChart";
import ExpenseHeatmap from "../../components/analytics/ExpenseHeatmap";

export default function Analytics() {
    const [analytics, setAnalytics] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchAnalytics = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const response = await getAnalytics();
            localStorage.setItem("fintrack_currency", response.currency || "INR");
            setAnalytics(response);
        } catch (err) {
            console.error(err);
            setError("Could not load analytics. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, []);

    // Fetching on route entry is intentional; the loader sets the request state.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { fetchAnalytics(); }, [fetchAnalytics]);

    if (loading) {
        return <p>Loading analytics...</p>;
    }
    if (error || !analytics?.overview) {
        return (
            <div role="alert" className="space-y-3 rounded-xl border p-6">
                <p>{error || "Analytics data is unavailable."}</p>
                <button type="button" onClick={fetchAnalytics} className="font-medium text-blue-600 hover:underline">Retry</button>
            </div>
        );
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
        <ExpenseHeatmap data={analytics.heatmap}/>
</div>
           
        </div>
    );
}
