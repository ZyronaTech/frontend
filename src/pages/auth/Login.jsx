
import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { loginUser, clearAuthError } from "../../store/authSlice";

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { isAuthenticated, loading, error } = useSelector(
        (state) => state.auth
    );

    const [mobile, setMobile] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(true);
    const [validationError, setValidationError] = useState("");

    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }

    const handleSubmit = async (e) => {
        e.preventDefault();
        setValidationError("");
        dispatch(clearAuthError());

        if (!/^[0-9]{10}$/.test(mobile)) {
            setValidationError("Enter a valid 10-digit mobile number.");
            return;
        }

        if (!password) {
            setValidationError("Please enter your password.");
            return;
        }

        const result = await dispatch(
            loginUser({ mobile, password, rememberMe })
        );

        if (loginUser.fulfilled.match(result)) {
            navigate("/", { replace: true });
        }
    };

    return (
        <div className="gov flex min-h-screen flex-col">
            <Navbar />
            <main id="main" className="mx-auto w-full max-w-md flex-1 px-4 py-8">
                <div className="card border-t-4 !border-t-gov !p-6">
                    <h1 className="text-2xl font-bold text-gov">Sign in</h1>
                    <p className="mt-1 text-sm">For citizens, field workers and administrators.</p>
                    <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
                        <label className="block font-semibold">Mobile number
                            <input className="field mt-1 font-normal" type="tel" inputMode="numeric" autoComplete="username" maxLength={10} value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, ""))} placeholder="10-digit mobile number" />
                        </label>
                        <label className="block font-semibold">Password
                            <input className="field mt-1 font-normal" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
                        </label>
                        <div className="flex justify-between text-sm">
                            <label className="flex items-center gap-2"><input type="checkbox" checked={showPassword} onChange={(e) => setShowPassword(e.target.checked)} />Show password</label>
                            <label className="flex items-center gap-2"><input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />Remember me</label>
                        </div>
                        {(validationError || error) && <p role="alert" className="rounded-lg border border-red-700 bg-red-50 p-3 text-sm text-red-700">{validationError || error}</p>}
                        <button type="submit" disabled={loading} className="btn w-full">{loading ? "Signing in..." : "Sign in"}</button>
                    </form>
                </div>
                <div className="card mt-4 text-sm">
                    <p className="font-semibold">Demo accounts (password: demo123)</p>
                    <div className="mt-2 flex flex-wrap gap-2">
                        {[["Citizen", "9000000001"], ["Admin", "9000000002"], ["Worker", "9000000003"]].map(([role, number]) => (
                            <button key={role} type="button" className="btn" onClick={() => { setMobile(number); setPassword("demo123"); }}>{role}</button>
                        ))}
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
}

export default Login;
