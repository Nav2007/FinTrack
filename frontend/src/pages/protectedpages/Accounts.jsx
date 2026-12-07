import { useEffect, useState } from "react";

import PageHeader from "../../components/common/PageHeader";
import CreateAccountButton from "../../components/accounts/CreateAccountButton";
import AccountCard from "../../components/accounts/AccountCard";

import { getAccounts } from "../../api/accountApi";

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAccounts = async () => {
    try {
      setError("");
      const response = await getAccounts();
      setAccounts(response.accounts);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load accounts. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // Load account data when the page mounts.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchAccounts();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        subtitle="Manage your accounts and balances."
        action={
          <CreateAccountButton
            onSuccess={fetchAccounts}
          />
        }
      />

      {loading ? (
        <p className="text-gray-500">Loading accounts...</p>
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">{error}<button className="ml-3 underline" onClick={fetchAccounts}>Retry</button></div>
      ) : accounts.length === 0 ? (
        <div className="rounded-xl border border-dashed p-10 text-center text-gray-500">
          No accounts found. Create your first account.
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {accounts.map((account) => (
            <AccountCard
              key={account.id}
              account={account}
            />
          ))}
        </div>
      )}
    </div>
  );
}
