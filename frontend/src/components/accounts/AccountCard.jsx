import { Landmark, CreditCard } from "lucide-react";

export default function AccountCard({ account }) {
  const isGeneral = account.type === "general";

  return (
    <div
      className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm transition hover:shadow-md"
      style={{
        borderLeft: `6px solid ${account.color}`,
      }}
    >
      <div className="flex items-start justify-between">
        <div className="flex gap-3">
          <div
            className="flex h-11 w-11 items-center justify-center rounded-full"
            style={{ backgroundColor: `${account.color}20` }}
          >
            {isGeneral ? (
              <Landmark
                size={22}
                style={{ color: account.color }}
              />
            ) : (
              <CreditCard
                size={22}
                style={{ color: account.color }}
              />
            )}
          </div>

          <div>
            <h2 className="font-semibold text-lg">
              {account.name}
            </h2>

            <p className="text-sm text-gray-500">
              {isGeneral ? "General Account" : "Credit Account"}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-5">
        {isGeneral ? (
          <>
            <p className="text-sm text-gray-500">
              Current Balance
            </p>

            <h3 className="text-2xl font-bold">
              {account.currency}{" "}
              {Number(account.currentBalance).toLocaleString()}
            </h3>
          </>
        ) : (
          <>
            <div className="flex justify-between">
              <span className="text-gray-500">
                Outstanding
              </span>

              <span className="font-semibold">
                {account.currency}{" "}
                {Number(account.currentOutstanding).toLocaleString()}
              </span>
            </div>

            <div className="mt-2 flex justify-between">
              <span className="text-gray-500">
                Credit Limit
              </span>

              <span className="font-semibold">
                {account.currency}{" "}
                {Number(account.creditLimit).toLocaleString()}
              </span>
            </div>

            <div className="mt-2 flex justify-between">
              <span className="text-gray-500">
                Due Day
              </span>

              <span className="font-semibold">
                {account.dueDay}
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}