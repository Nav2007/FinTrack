import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { registerSchema } from "../validations/registerSchema";
import { registerUser } from "../api/authApi";

import Input from "../components/common/Input";
import Select from "../components/common/Select";
import Button from "../components/common/Button";

export default function Register() {

    const navigate = useNavigate();

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(registerSchema),

        defaultValues: {
            firstName: "",
            lastName: "",
            username: "",
            email: "",
            password: "",
            confirmPassword:"",
            currency: "INR",
        },
    });

    const onSubmit = async (data) => {
    try {
        await registerUser(data);

        navigate("/login");

    } catch (err) {

        const response = err.response?.data;

        if (response?.field) {
            setError(response.field, {
                type: "server",
                message: response.message,
            });

            return;
        }

        console.error(err);
    }
};

return (
    <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
        <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">

            <div className="mb-8 text-center">
                <h1 className="text-3xl font-bold text-gray-900">
                    Create Account
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Join FinTrack and start managing your finances.
                </p>
            </div>

            <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
            >

                <Input
                    label="First Name"
                    autoComplete="given-name"
                    {...register("firstName")}
                    error={errors.firstName?.message}
                />

                <Input
                    label="Last Name (Optional)"
                    autoComplete="family-name"
                    {...register("lastName")}
                    error={errors.lastName?.message}
                />

                <Input
                    label="Username"
                    autoComplete="username"
                    {...register("username")}
                    error={errors.username?.message}
                />

                <Input
                    type="email"
                    label="Email"
                    autoComplete="email"
                    {...register("email")}
                    error={errors.email?.message}
                />

                <Input
                    type="password"
                    label="Password"
                    autoComplete="new-password"
                    {...register("password")}
                    error={errors.password?.message}
                />

                <Input
                    type="password"
                    label="Confirm Password"
                    autoComplete="new-password"
                    {...register("confirmPassword")}
                    error={errors.confirmPassword?.message}
                />

                <Select
                    label="Currency"
                    options={[
                        {
                            value: "INR",
                            label: "Indian Rupee (₹)",
                        },
                        {
                            value: "USD",
                            label: "US Dollar ($)",
                        },
                        {
                            value: "EUR",
                            label: "Euro (€)",
                        },
                        {
                            value: "GBP",
                            label: "British Pound (£)",
                        },
                    ]}
                    {...register("currency")}
                    error={errors.currency?.message}
                />

                <Button
                    type="submit"
                    className="w-full"
                    disabled={isSubmitting}
                >
                    {isSubmitting
                        ? "Creating Account..."
                        : "Create Account"}
                </Button>

            </form>

            <p className="mt-6 text-center text-sm text-gray-600">
                Already have an account?{" "}
                <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="font-medium text-indigo-600 hover:underline"
                >
                    Sign In
                </button>
            </p>

        </div>
    </div>
)}