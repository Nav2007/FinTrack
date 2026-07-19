import { useEffect, useState } from "react";

import PageHeader from "../../components/common/PageHeader";
import CreateAccountButton from "../../components/accounts/CreateAccountButton";
import AccountCard from "../../components/accounts/AccountCard";

import { getAccounts } from "../../api/accountApi";

export default function Accounts() {
  const [accounts, setAccounts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchAccounts = async () => {
    try {
      const response = await getAccounts();
      setAccounts(response.accounts);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAccounts();
  }, []);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accounts"
        subtitle="Manage your general and credit accounts."
        action={
          <CreateAccountButton
            onSuccess={fetchAccounts}
          />
        }
      />

      {loading ? (
        <p className="text-gray-500">Loading accounts...</p>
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