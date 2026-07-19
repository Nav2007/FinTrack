import { Routes, Route } from "react-router-dom";

import Layout from "../components/layout/Layout";
import ProtectedRoute from "../components/layout/ProtectedRoute";

import Dashboard from "../pages/protectedpages/Dashboard";
import Accounts from "../pages/protectedpages/Accounts";
import Transactions from "../pages/protectedpages/Transactions";
import Analytics from "../pages/protectedpages/Analytics";
import Profile from "../pages/protectedpages/Profile";

import Login from "../pages/Login";
import Register from "../pages/Register";

function AppRoutes() {
    return (
        <Routes>

            {/* Public Routes */}

            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected Routes */}

            <Route element={<ProtectedRoute />}>

                <Route element={<Layout />}>

                    <Route index element={<Dashboard />} />

                    <Route path="accounts" element={<Accounts />} />

                    <Route path="transactions" element={<Transactions />} />

                    <Route path="analytics" element={<Analytics />} />

                    <Route path="profile" element={<Profile />} />

                </Route>

            </Route>

        </Routes>
    );
}

export default AppRoutes;