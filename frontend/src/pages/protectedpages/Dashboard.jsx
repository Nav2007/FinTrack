import { useCallback, useEffect, useState } from "react";

import Card from "../../components/common/Card";
import PageHeader from "../../components/common/PageHeader";
import { Wallet, Landmark, ArrowDownLeft, ArrowUpRight } from "lucide-react";

import { getDashboard } from "../../api/dashboardApi";

export default function Dashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getDashboard();
      setDashboardData(response);
    } catch (err) {
      console.error(err);
      setError("Could not load your dashboard. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetching on route entry is intentional; the loader sets the request state.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { fetchDashboard(); }, [fetchDashboard]);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <p className="text-gray-500">Loading dashboard...</p>
      </div>
    );
  }

  if (error || !dashboardData) {
    return (
      <div role="alert" className="space-y-3 rounded-xl border p-6">
        <p>{error || "Dashboard data is unavailable."}</p>
        <button type="button" onClick={fetchDashboard} className="font-medium text-blue-600 hover:underline">Retry</button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={`Good Evening, ${dashboardData.userFirstName} 👋`}
        subtitle="Here's a quick overview of your finances."
      />

      {/* Remaining Funds */}

      <Card className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-gray-500">
              Remaining Funds
            </p>

            <h2 className="mt-2 text-4xl font-bold text-blue-600">
              ₹ {Number(dashboardData.remainingFunds).toLocaleString()}
            </h2>

            {Number(dashboardData.remainingFunds) === 0 && (
              <p className="mt-2 text-sm text-gray-500">
                Add an account or record transactions to see your balance.
              </p>
            )}
          </div>

          <Wallet
            size={50}
            className="text-blue-600"
          />
        </div>
      </Card>

      {/* Two Cards */}

      <div className="grid gap-6 lg:grid-cols-2">

        {/* Recent Transactions */}

        <Card className="p-5">
          <h2 className="mb-4 text-xl font-semibold">
            Recent Transactions
          </h2>

          {dashboardData.recentTransactions.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-gray-500">
                No transactions yet.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboardData.recentTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  className="flex items-center justify-between border-b pb-3 last:border-none"
                >
                  <div>
                    <h3 className="font-medium">
                      {transaction.description}
                    </h3>

                    <p className="text-sm text-gray-500">
                      {transaction.category_name} • {transaction.account_name}
                    </p>
                  </div>

                  <div
                    className={`flex items-center gap-1 font-semibold ${
                      transaction.transaction_type === "income"
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {transaction.transaction_type === "income" ? (
                      <ArrowUpRight size={18} />
                    ) : (
                      <ArrowDownLeft size={18} />
                    )}

                    ₹ {Number(transaction.amount).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Top Categories */}

        <Card className="p-5">
          <h2 className="mb-4 text-xl font-semibold">
            Top Spending Categories
          </h2>

          {dashboardData.topCategories.length === 0 ? (
            <div className="flex h-48 items-center justify-center">
              <p className="text-gray-500">
                No spending data available.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {dashboardData.topCategories.map((category) => (
                <div
                  key={category.id}
                  className="flex items-center justify-between"
                >
                  <span>{category.name}</span>

                  <span className="font-semibold text-red-600">
                    ₹ {Number(category.totalSpent).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </Card>

      </div>

      {/* Highest Spending Account */}

      <Card className="p-5">
        <div className="flex items-center gap-4">
          <div className="rounded-full bg-blue-100 p-3">
            <Landmark className="text-blue-600" />
          </div>

          {dashboardData.mostSpendingAccount ? (
            <>
              <div>
                <h2 className="text-lg font-semibold">
                  Highest Spending Account
                </h2>

                <p className="text-gray-500">
                  {dashboardData.mostSpendingAccount.account_name}
                </p>
              </div>

              <div className="ml-auto text-right">
                <p className="text-sm text-gray-500">
                  Total Spent
                </p>

                <h2 className="text-2xl font-bold text-red-600">
                  ₹{" "}
                  {Number(
                    dashboardData.mostSpendingAccount.totalSpent
                  ).toLocaleString()}
                </h2>
              </div>
            </>
          ) : (
            <div>
              <h2 className="text-lg font-semibold">
                Highest Spending Account
              </h2>

              <p className="mt-1 text-gray-500">
                No expenses recorded yet.
              </p>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
}
