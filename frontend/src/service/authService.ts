import api from "../config/api";

export interface authData {
  name?: string;
  email: string;
  password: string;
}

const login = async (data: authData) => {
  const response = await api.post("/auth/login", data);
  return response;
};

const register = async (data: authData) => {
  const response = await api.post("/auth/register", data);
  return response;
};

export default { login, register };
