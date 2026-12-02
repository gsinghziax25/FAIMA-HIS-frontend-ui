import { createSlice, nanoid } from "@reduxjs/toolkit";

const initialState = {
    users: [],
};

const userSlice = createSlice({
    name: "users",
    initialState,
    reducers: {
        addUser: {
            reducer(state, action) {
                state.users.push(action.payload);
            },
            prepare(user) {
                return {
                    payload: {
                        id: nanoid(),
                        active: true,
                        ...user,
                    },
                };
            },
        },

        updateUser(state, action) {
            const index = state.users.findIndex(
                (u) => u.id === action.payload.id
            );
            if (index !== -1) {
                state.users[index] = {
                    ...state.users[index],
                    ...action.payload,
                };
            }
        },

        deleteUser(state, action) {
            state.users = state.users.filter(
                (u) => u.id !== action.payload
            );
        },

        toggleUserStatus(state, action) {
            const user = state.users.find(
                (u) => u.id === action.payload
            );
            if (user) {
                user.active = !user.active;
            }
        },
    },
});

export const {
    addUser,
    updateUser,
    deleteUser,
    toggleUserStatus,
} = userSlice.actions;

export default userSlice.reducer;
