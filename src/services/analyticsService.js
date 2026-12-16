
import api from "./api";

export const getFootfall = async (params) => {
  const response = await api.post("/analytics/footfall", params);
  return response.data;
};

export const getDwell = async (params) => {
  const response = await api.post("/analytics/dwell", params);
  return response.data;
};

export const getOccupancy = async (params) => {
  const response = await api.post("/analytics/occupancy", params);
  return response.data;
};

export const getDemographics = async (params) => {
  const response = await api.post("/analytics/demographics", params);
  return response.data;
};

export const getEntryExit = async (params) => {
  const response = await api.post("/analytics/entry-exit", params);
  return response.data;
};
