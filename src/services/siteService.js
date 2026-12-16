
import api from "./api";

export const getSites = async () => {
  const response = await api.get("/sites");
  return response.data;
};
