import { useCallback, useEffect, useState } from "react";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";
import AddTransactionDialog from "../../components/transactions/AddTransactionDialog";
import TransactionTable from "../../components/transactions/TransactionTable";
import DeleteTransactionDialog from "../../components/transactions/DeleteTransactionDialog";
import TransactionFilters from "../../components/transactions/TransactionFilters";
import { getTransactions, deleteTransaction } from "../../api/transactionApi";

const PAGE_SIZE = 20;

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [nextCursor, setNextCursor] = useState(null);
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [filters, setFilters] = useState({});

    const fetchTransactions = useCallback(async ({ cursor, append = false } = {}) => {
        if (append) setLoadingMore(true);
        else setLoading(true);
        setError("");
        try {
            const response = await getTransactions({ ...filters, limit: PAGE_SIZE, ...(cursor ? { cursor } : {}) });
            setTransactions(current => append ? [...current, ...response.transactions] : response.transactions);
            setNextCursor(response.nextCursor || null);
        } catch (err) {
            console.error(err);
            setError("Could not load transactions. Check your connection and try again.");
        } finally {
            setLoading(false);
            setLoadingMore(false);
        }
    }, [filters]);

    // Fetching on route entry or filter change is intentional.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    useEffect(() => { fetchTransactions(); }, [fetchTransactions]);

    const handleDeleteConfirm = async () => {
        try {
            await deleteTransaction(selectedTransaction);
            setDeleteOpen(false);
            setSelectedTransaction(null);
            fetchTransactions();
        } catch (err) {
            console.error(err);
            setError("Could not delete this transaction. Please try again.");
        }
    };

    return (
        <div className="space-y-6">
            <PageHeader title="Transactions" subtitle="Track your income and expenses." />
            <div className="flex justify-end">
                <Button onClick={() => setOpen(true)}>Add Transaction</Button>
            </div>
            <TransactionFilters onApply={setFilters} />

            {error && (
                <div role="alert" className="flex items-center justify-between rounded-lg border border-red-200 p-4 text-red-700">
                    <span>{error}</span>
                    <button type="button" onClick={() => fetchTransactions()} className="font-medium underline">Retry</button>
                </div>
            )}
            {loading ? <p>Loading...</p> : (
                <>
                    <TransactionTable transactions={transactions} onDelete={(id) => { setSelectedTransaction(id); setDeleteOpen(true); }} />
                    {transactions.length === 0 && <p className="py-8 text-center text-gray-500">No transactions match these filters.</p>}
                    {nextCursor && (
                        <div className="flex justify-center">
                            <Button disabled={loadingMore} onClick={() => fetchTransactions({ cursor: nextCursor, append: true })}>
                                {loadingMore ? "Loading..." : "Load more"}
                            </Button>
                        </div>
                    )}
                </>
            )}

            <AddTransactionDialog
                open={open}
                onClose={() => setOpen(false)}
                onSuccess={() => { setOpen(false); fetchTransactions(); }}
            />
            <DeleteTransactionDialog
                open={deleteOpen}
                onClose={() => { setDeleteOpen(false); setSelectedTransaction(null); }}
                onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}
