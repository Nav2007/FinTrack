import API from "./axios";

export const getTransactions = async (filters = {}) => {
    const response = await API.get("/transactions", {
        params: filters,
    });

    return response.data;
};

export const createTransaction = async (transactionData) => {
    const response = await API.post(
        "/transactions",
        transactionData
    );

    return response.data;
};

export const deleteTransaction = async (transactionId) => {
    const response = await API.delete(
        `/transactions/${transactionId}`
    );

    return response.data;
};