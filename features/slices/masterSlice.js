import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  clinicTypes: [],
  locations: [],
  providerTypes: [],
  specialities: [],
  services: [],
  resourceTypes: [],
  providers: [],
  resources: [],
  subServices: [],
  serviceResourceMapping: [],
  specialityTiming: [],
  providerAvailability: [],
};

export const masterSlice = createSlice({
  name: "masters",
  initialState,
  reducers: {
    setMasterData: (state, action) => {
      const { key, data } = action.payload;
      state[key] = data;
    },
    addMasterItem: (state, action) => {
      const { key, item } = action.payload;
      // give it an id
      const newItem = {
        id: state[key].length
          ? Math.max(...state[key].map((i) => i.id)) + 1
          : 1,
        ...item,
      };
      state[key].unshift(newItem);
      // state[key].unshift(item);
    },
    updateMasterItem: (state, action) => {
      const { key, item } = action.payload;
      state[key] = state[key].map((i) => (i.id === item.id ? item : i));
    },
    deleteMasterItem: (state, action) => {
      const { key, id } = action.payload;
      state[key] = state[key].filter((i) => i.id !== id);
    },
  },
});

export const {
  setMasterData,
  addMasterItem,
  updateMasterItem,
  deleteMasterItem,
} = masterSlice.actions;

export default masterSlice.reducer;
