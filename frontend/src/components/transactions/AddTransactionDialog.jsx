import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";

import TransactionForm from "./TransactionForm";

export default function AddTransactionDialog({
    open,
    onClose,
    onSuccess,
}) {
    return (
        <Dialog
            open={open}
            onClose={onClose}
            fullWidth
            maxWidth="sm"
        >
            <DialogTitle>
                Add Transaction
            </DialogTitle>

            <DialogContent>
                <TransactionForm
                    onSuccess={() => {
                        onSuccess?.();
                        onClose();
                    }}
                />
            </DialogContent>
        </Dialog>
    );
}