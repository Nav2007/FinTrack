import { useEffect, useState } from "react";

import { getAccounts } from "../../api/accountApi";

import Input from "../common/Input";
import Select from "../common/Select";
import Button from "../common/Button";

export default function TransactionFilters({ onApply }) {

    const [accounts, setAccounts] = useState([]);

    const [filters, setFilters] = useState({
        account: "",
        minAmt: "",
        maxAmt: "",
        startDate: "",
        endDate: "",
    })


    useEffect(() => {

        const fetchAccounts = async () => {

            try {

                const response = await getAccounts();
                setAccounts(response.accounts);

            } catch (err) {
                console.error(err);
            }

        };

        fetchAccounts();

    }, []);


const handleChange = (e) => {
    setFilters((prev) => ({
        ...prev,
        [e.target.name]: e.target.value,
    }));
};

const handleApply = () => {

    const payload = {};

    if (filters.minAmt !== "") payload.minAmt = filters.minAmt;
    if (filters.maxAmt !== "") payload.maxAmt = filters.maxAmt;
    if (filters.startDate !== "") payload.startDate = filters.startDate;
    if (filters.endDate !== "") payload.endDate = filters.endDate;

    if (filters.account) {

        const [accountType, accountId] = filters.account.split("-");

        payload.accountType = accountType;
        payload.accountId = Number(accountId);

    }

    onApply(payload);

};

const handleReset = () => {

    const emptyFilters = {
        account: "",
        minAmt: "",
        maxAmt: "",
        startDate: "",
        endDate: "",
    };

    setFilters(emptyFilters);
    onApply({});

};

return (
    <div className="rounded-lg border bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">

            <Select
                label="Account"
                name="account"
                value={filters.account}
                onChange={handleChange}
            >
                <option value="">All Accounts</option>

                {accounts.map((account) => (
                    <option
                        key={`${account.type}-${account.id}`}
                        value={`${account.type}-${account.id}`}
                    >
                        {account.name}
                    </option>
                ))}
            </Select>

            <Input
                label="Minimum Amount"
                type="number"
                name="minAmt"
                value={filters.minAmt}
                onChange={handleChange}
            />

            <Input
                label="Maximum Amount"
                type="number"
                name="maxAmt"
                value={filters.maxAmt}
                onChange={handleChange}
            />

            <Input
                label="Start Date"
                type="date"
                name="startDate"
                value={filters.startDate}
                onChange={handleChange}
            />

            <Input
                label="End Date"
                type="date"
                name="endDate"
                value={filters.endDate}
                onChange={handleChange}
            />

        </div>

        <div className="mt-5 flex justify-end gap-3">

            <Button
                variant="secondary"
                onClick={handleReset}
            >
                Reset
            </Button>

            <Button
                onClick={handleApply}
            >
                Apply Filters
            </Button>

        </div>

    </div>
);

}
