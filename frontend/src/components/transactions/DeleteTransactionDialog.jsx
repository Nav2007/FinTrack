import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogContentText,
    DialogActions,
} from "@mui/material";

import Button from "../common/Button";

export default function DeleteTransactionDialog({
    open,
    onClose,
    onConfirm,
    loading = false,
}) {
    return (
        <Dialog
            open={open}
            onClose={loading ? undefined : onClose}
            maxWidth="xs"
            fullWidth
        >
            <DialogTitle>
                Delete Transaction
            </DialogTitle>

            <DialogContent>
                <DialogContentText>
                    Are you sure you want to delete this transaction?
                    <br />
                    <br />
                    This action cannot be undone.
                </DialogContentText>
            </DialogContent>

            <DialogActions className="px-6 pb-5">
                <Button
                    variant="secondary"
                    onClick={onClose}
                    disabled={loading}
                >
                    Cancel
                </Button>

                <Button
                    className="bg-red-600 hover:bg-red-700"
                    onClick={onConfirm}
                    disabled={loading}
                >
                    {loading ? "Deleting..." : "Delete"}
                </Button>
            </DialogActions>
        </Dialog>
    );
}