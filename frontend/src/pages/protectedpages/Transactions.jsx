import { useEffect, useState } from "react";

import PageHeader from "../../components/common/PageHeader";
import Button from "../../components/common/Button";

import AddTransactionDialog from "../../components/transactions/AddTransactionDialog";
import TransactionTable from "../../components/transactions/TransactionTable";
import DeleteTransactionDialog from "../../components/transactions/DeleteTransactionDialog";
import TransactionFilters from "../../components/transactions/TransactionFilters";

import {
    getTransactions,
    deleteTransaction,
} from "../../api/transactionApi";

export default function Transactions() {
    const [transactions, setTransactions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [open, setOpen] = useState(false);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const [selectedTransaction, setSelectedTransaction] = useState(null);
    const [filters, setFilters] = useState({});

    const fetchTransactions = async () => {
        try {
            setLoading(true);

            const response = await getTransactions(filters);

            setTransactions(response.transactions);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTransactions();
    }, [filters]);

   const handleDeleteClick = (id) => {
    setSelectedTransaction(id);
    setDeleteOpen(true);
};

const handleDeleteConfirm = async () => {
    try {
        await deleteTransaction(selectedTransaction);

        setDeleteOpen(false);
        setSelectedTransaction(null);

        fetchTransactions();
    } catch (err) {
        console.error(err);
    }
};

    return (
        <div className="space-y-6">
            <PageHeader
                title="Transactions"
                subtitle="Track your income and expenses."
            />

            <div className="flex justify-end">
                <Button onClick={() => setOpen(true)}>
                    Add Transaction
                </Button>
            </div>

             <TransactionFilters onApply={setFilters}/>

            {loading ? (
                <p>Loading...</p>
            ) : (
                
                <TransactionTable
                    transactions={transactions}
                    onDelete={handleDeleteClick}
                />
            )}

            <AddTransactionDialog
                open={open}
                onClose={() => setOpen(false)}
                onSuccess={() => {
                    setOpen(false);
                    fetchTransactions();
                }}
            />
            <DeleteTransactionDialog
                    open={deleteOpen}
                    onClose={() => {
                        setDeleteOpen(false);
                        setSelectedTransaction(null);
                    }}
                    onConfirm={handleDeleteConfirm}
            />
        </div>
    );
}