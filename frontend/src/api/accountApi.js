import API from "./axios";

export const getAccounts = async () => {
  const response = await API.get("/accounts");
  return response.data;
};

export const createAccount = async (data) => {
  const response = await API.post("/accounts", data);
  return response.data;
};
