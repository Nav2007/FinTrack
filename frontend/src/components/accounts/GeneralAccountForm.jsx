import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import Input from "../common/Input";
import Button from "../common/Button";

import { generalAccountSchema } from "../../validations/generalAccountSchema";
import { createGeneralAccount } from "../../api/accountApi";

export default function GeneralAccountForm({ onSuccess }) {

    const {
        register,
        handleSubmit,
         setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(generalAccountSchema),
        defaultValues: {
            name: "",
            openingBalance: "",
            color: "#2563EB",
        },
    });

    const onSubmit = async (data) => {

        try {

            await createGeneralAccount(data);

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
                Create General Account
            </h2>

            <Input
                label="Account Name"
                placeholder="Enter account name"
                error={errors.name?.message}
                {...register("name")}
            />

            <Input
                type="number"
                label="Opening Balance"
                placeholder="0"
                error={errors.openingBalance?.message}
                {...register("openingBalance")}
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