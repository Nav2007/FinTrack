import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";

import { loginSchema } from "../validations/loginSchema"
import { loginUser } from "../api/authApi";

import Input from "../components/common/Input";
import Button from "../components/common/Button";
import { useState } from "react";

export default function Login() {
    const navigate = useNavigate();
    const [formError,setFormError]=useState("");

    const {
        register,
        handleSubmit,
        setError,
        formState: { errors, isSubmitting },
    } = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            username: "",
            password: "",
        },
    });

    const onSubmit = async (data) => {
        try {
            setFormError("");
            const response = await loginUser(data);

            localStorage.setItem("token", response.token);
            localStorage.setItem("fintrack_currency", response.currency || "INR");

            navigate("/");
        } catch (err) {
            const response = err.response?.data;

            if (response?.field) {
                setError(response.field, {
                    type: "server",
                    message: response.message,
                });

                return;
            }

            setFormError(response?.message || "Could not sign in. Check your connection and try again.");
        }
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-100 px-4">
            <div className="w-full max-w-md rounded-xl bg-white p-8 shadow-lg">
                <div className="mb-8 text-center">
                    <h1 className="text-3xl font-bold text-gray-900">
                        Welcome Back
                    </h1>

                    <p className="mt-2 text-sm text-gray-500">
                        Sign in to continue to FinTrack.
                    </p>
                </div>

                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="space-y-4"
                >
                    {formError && <p role="alert" className="text-sm text-red-600">{formError}</p>}
                    <Input
                        label="Username"
                        autoComplete="username"
                        {...register("username")}
                        error={errors.username?.message}
                    />

                    <Input
                        type="password"
                        label="Password"
                        autoComplete="current-password"
                        {...register("password")}
                        error={errors.password?.message}
                    />

                    <Button
                        type="submit"
                        className="w-full"
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Signing In..." : "Sign In"}
                    </Button>
                </form>

                <p className="mt-6 text-center text-sm text-gray-600">
                    Don't have an account?{" "}
                    <button
                        type="button"
                        onClick={() => navigate("/register")}
                        className="font-medium text-indigo-600 hover:underline"
                    >
                        Register
                    </button>
                </p>
            </div>
        </div>
    );
}
