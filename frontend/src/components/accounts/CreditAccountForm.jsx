import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../common/Input";
import Button from "../common/Button";

import { creditAccountSchema } from "../../validations/creditAccountSchema";
import { createCreditAccount } from "../../api/accountApi";

export default function CreditAccountForm({ onSuccess }) {
    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(creditAccountSchema),
        defaultValues: {
            name: "",
            creditLimit: "",
            currentOutstanding: "",
            dueDay: "",
            color: "#DC2626",
        },
    });

    const onSubmit = async (data) => {
        try {
            await createCreditAccount(data);

            onSuccess();
        } catch (err) {
            console.log(err);
        }
    };

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-5"
        >
            <h2 className="text-2xl font-semibold">
                Create Credit Account
            </h2>

            <Input
                label="Account Name"
                placeholder="Enter account name"
                error={errors.name?.message}
                {...register("name")}
            />

            <Input
                type="number"
                label="Credit Limit"
                placeholder="100000"
                error={errors.creditLimit?.message}
                {...register("creditLimit")}
            />

            <Input
                type="number"
                label="Current Outstanding"
                placeholder="0"
                error={errors.currentOutstanding?.message}
                {...register("currentOutstanding")}
            />

            <Input
                type="number"
                label="Due Day"
                placeholder="15"
                min={1}
                max={31}
                error={errors.dueDay?.message}
                {...register("dueDay")}
            />

            <div>
                <label className="mb-2 block text-sm font-medium">
                    Color
                </label>

                <input
                    type="color"
                    className="h-11 w-20 cursor-pointer rounded"
                    {...register("color")}
                />
            </div>

            <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full"
            >
                Create Account
            </Button>
        </form>
    );
}