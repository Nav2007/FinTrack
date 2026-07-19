import API from "./axios";

export const getAccounts = async () => {
  const response = await API.get("/accounts");
  return response.data;
};

export const createGeneralAccount = async (data) => {
  const response = await API.post("/accounts/general", data);
  return response.data;
};

export const createCreditAccount = async (data) => {
  const response = await API.post("/accounts/credit", data);
  return response.data;
};