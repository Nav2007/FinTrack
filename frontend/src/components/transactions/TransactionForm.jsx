import { useEffect, useState } from "react";

import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { DateTimePicker } from "@mui/x-date-pickers/DateTimePicker";
import dayjs from "dayjs";


import Input from "../common/Input";
import Select from "../common/Select";
import TextArea from "../common/TextArea";
import Button from "../common/Button";

import { transactionSchema } from "../../validations/transactionSchema";

import { getAccounts } from "../../api/accountApi";
import { getCategories } from "../../api/categoryApi";
import { createTransaction } from "../../api/transactionApi";

export default function TransactionForm({ onSuccess }) {
    const [accounts, setAccounts] = useState([]);
    const [categories, setCategories] = useState([]);

        const {
            register,
            handleSubmit,
            control,
            watch,
            setValue,
            setError,
            reset,
            formState: { errors, isSubmitting },
        } = useForm({
            resolver: zodResolver(transactionSchema),
            defaultValues: {
                accountId: "",
                transactionType: "expense",
                categoryId: "",
                amount: "",
                description: "",
                transactionDateTime: dayjs(),
            },
            })

            useEffect(() => {
            const fetchData = async () => {
                try {
                    const accountResponse = await getAccounts();
                    setAccounts(accountResponse.accounts);

                    const categoryResponse = await getCategories();
                    setCategories(categoryResponse.categories);
                } catch (err) {
                    console.error(err);
                }
            };

            fetchData();
        }, [])

        const transactionType = watch("transactionType")

        const filteredCategories = categories.filter((category) => category.type === transactionType)
        useEffect(() => {setValue("categoryId", "");}, [transactionType, setValue]);

        const handleAccountChange = (e) => {
                    const selectedId = Number(e.target.value);

                    const selectedAccount = accounts.find(
                        (account) => account.id === selectedId
                    );

                    if (!selectedAccount) return;

                    setValue("accountId", selectedAccount.id);
                }

const onSubmit = async (data) => {
    try {
        const selectedAccount = accounts.find(
            (account) => account.id === data.accountId
        );

        const payload = {
            ...data,
            accountType: selectedAccount.type,
            transactionDateTime: data.transactionDateTime.toISOString(),
        };

        console.log("Payload:", payload);

        await createTransaction(payload);

        reset();

        onSuccess?.();
    } catch (err) {
        console.log("Status:", err.response?.status);
        console.log("Response:", err.response?.data);
        console.log("Full Error:", err);

        if (err.response?.data?.field) {
            setError(err.response.data.field, {
                type: "server",
                message: err.response.data.message,
            });
        }
    }
}

        

    return (
    <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5"
    >
        <Select
            label="Account"
            {...register("accountId", {
                onChange: handleAccountChange,
            })}
            error={errors.accountId?.message}
        >
            <option value="">Select Account</option>

            {accounts.map((account) => (
                <option
                    key={`${account.type}-${account.id}`}
                    value={account.id}
                >
                    {account.type === "general" ? "💰" : "💳"}{" "}
                    {account.name}
                </option>
            ))}
        </Select>

        <Select
            label="Transaction Type"
            {...register("transactionType")}
            error={errors.transactionType?.message}
        >
            <option value="expense">Expense</option>
            <option value="income">Income</option>
        </Select>

        <Select
            label="Category"
            {...register("categoryId")}
            error={errors.categoryId?.message}
        >
            <option value="">Select Category</option>

            {filteredCategories.map((category) => (
                <option
                    key={category.id}
                    value={category.id}
                >
                    {category.name}
                </option>
            ))}
        </Select>

        <Input
            label="Amount"
            type="number"
            step="0.01"
            placeholder="Enter amount"
            {...register("amount")}
            error={errors.amount?.message}
        />

        <TextArea
            label="Description"
            rows={3}
            placeholder="Enter description (Optional)"
            {...register("description")}
            error={errors.description?.message}
        />

        <Controller
            name="transactionDateTime"
            control={control}
            render={({ field }) => (
                <DateTimePicker
                    label="Date & Time"
                    value={field.value}
                    onChange={field.onChange}
                    slotProps={{
                        textField: {
                            fullWidth: true,
                            error: !!errors.transactionDateTime,
                            helperText:
                                errors.transactionDateTime?.message,
                        },
                    }}
                />
            )}
        />

        <Button
            type="submit"
            className="w-full"
            disabled={isSubmitting}
        >
            {isSubmitting
                ? "Saving..."
                : "Add Transaction"}
        </Button>
    </form>
);
}