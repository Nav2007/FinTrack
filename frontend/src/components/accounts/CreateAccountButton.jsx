import { useState } from "react";
import { Plus } from "lucide-react";
import Dialog from "@mui/material/Dialog";

import Button from "../common/Button";
import GeneralAccountForm from "./GeneralAccountForm";
import CreditAccountForm from "./CreditAccountForm";

export default function CreateAccountButton({ onSuccess }) {
  const [open, setOpen] = useState(false);
  const [accountType, setAccountType] = useState("");

  const handleClose = () => {
    setOpen(false);
    setAccountType("");
  };

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="flex items-center gap-2"
      >
        <Plus size={18} />
        Create Account
      </Button>

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth="sm"
      >
        <div className="p-6">
          {!accountType ? (
            <>
              <h2 className="mb-6 text-2xl font-semibold">
                Choose Account Type
              </h2>

              <div className="flex gap-4">
                <Button
                  variant="outline"
                  className="flex-1 py-5"
                  onClick={() => setAccountType("general")}
                >
                  General Account
                </Button>

                <Button
                  variant="outline"
                  className="flex-1 py-5"
                  onClick={() => setAccountType("credit")}
                >
                  Credit Account
                </Button>
              </div>
            </>
          ) : accountType === "general" ? (
            <GeneralAccountForm
              onSuccess={() => {
                handleClose();
                onSuccess();
              }}
            />
          ) : (
            <CreditAccountForm
              onSuccess={() => {
                handleClose();
                onSuccess();
              }}
            />
          )}
        </div>
      </Dialog>
    </>
  );
}