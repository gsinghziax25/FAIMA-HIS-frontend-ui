// import { createSlice } from "@reduxjs/toolkit";
// import { geoLocationApi } from "../api/geoLocation";

// const initialState = {
//   countries: [],
//   states: [],
//   cities: [],

//   selectedCountry: "",
//   selectedState: "",
// };

// const geoLocationSlice = createSlice({
//   name: "geoLocation",

//   initialState,

//   reducers: {

//     setCountry: (state, action) => {

//       state.selectedCountry = action.payload;

//       state.states = [];
//       state.cities = [];
//       state.selectedState = "";

//     },

//     setState: (state, action) => {

//       state.selectedState = action.payload;

//       state.cities = [];

//     },

//   },

//   extraReducers: (builder) => {

//     // store countries globally
//     builder.addMatcher(
//       geoLocationApi.endpoints.getCountries.matchFulfilled,
//       (state, action) => {

//         state.countries = action.payload;

//       }
//     );

//     builder.addMatcher(
//       geoLocationApi.endpoints.getStates.matchFulfilled,
//       (state, action) => {

//         state.states = action.payload;

//       }
//     );

//     builder.addMatcher(
//       geoLocationApi.endpoints.getCities.matchFulfilled,
//       (state, action) => {

//         state.cities = action.payload;

//       }
//     );

//   },

// });

// export const {
//   setCountry,
//   setState,
// } = geoLocationSlice.actions;

// export default geoLocationSlice.reducer;


import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  selectedCountry: "",
  selectedState: "",
};

const geoLocationSlice = createSlice({
  name: "geoLocation",
  initialState,
  reducers: {
    setCountry: (state, action) => {
      state.selectedCountry = action.payload;
      state.selectedState = "";
    },
    setState: (state, action) => {
      state.selectedState = action.payload;
    },
  },
});

export const { setCountry, setState } = geoLocationSlice.actions;
export default geoLocationSlice.reducer;