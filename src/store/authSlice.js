
import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";

// Demo accounts, password demo123
const ACCOUNTS = {
    "9000000001": { id: "USR001", name: "Demo Citizen", role: "citizen" },
    "9000000002": { id: 2, name: "Admin", role: "admin" },
    "9000000003": { id: 3, name: "Ramesh Jadhav", role: "serviceman" },
};
export const HOME = { citizen: "/dashboard", admin: "/admin", serviceman: "/tasks" };

// Restore saved login when the application starts
const getSavedUser = () => {
    try {
        const savedUser =
            localStorage.getItem("fixproof_user") ||
            sessionStorage.getItem("fixproof_user");

        return savedUser ? JSON.parse(savedUser) : null;
    } catch {
        localStorage.removeItem("fixproof_user");
        sessionStorage.removeItem("fixproof_user");
        return null;
    }
};

// Frontend-only demo login
export const loginUser = createAsyncThunk(
    "auth/loginUser",
    async ({ mobile, password, rememberMe }, { rejectWithValue }) => {
        await new Promise((resolve) => setTimeout(resolve, 700));

        if (!mobile || !password) {
            return rejectWithValue("Please enter mobile number and password.");
        }

        if (!ACCOUNTS[mobile] || password !== "demo123") {
            return rejectWithValue("Invalid mobile number or password.");
        }

        const user = { ...ACCOUNTS[mobile], mobile };

        // Clear previous session
        localStorage.removeItem("fixproof_user");
        sessionStorage.removeItem("fixproof_user");

        // Remember me controls persistence duration
        const storage = rememberMe ? localStorage : sessionStorage;
        storage.setItem("fixproof_user", JSON.stringify(user));

        return user;
    }
);

const authSlice = createSlice({
    name: "auth",
    initialState: {
        user: getSavedUser(),
        isAuthenticated: Boolean(getSavedUser()),
        loading: false,
        error: null,
    },
    reducers: {
        logout: (state) => {
            state.user = null;
            state.isAuthenticated = false;
            state.error = null;

            localStorage.removeItem("fixproof_user");
            sessionStorage.removeItem("fixproof_user");
        },
        clearAuthError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(loginUser.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(loginUser.fulfilled, (state, action) => {
                state.loading = false;
                state.user = action.payload;
                state.isAuthenticated = true;
                state.error = null;
            })
            .addCase(loginUser.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload || "Login failed. Please try again.";
            });
    },
});

export const { logout, clearAuthError } = authSlice.actions;
export default authSlice.reducer;
