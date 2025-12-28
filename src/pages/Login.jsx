import './Login.css';
const Login = () => {
    return (
        <div className="login-container">
            <div className="login-left">
                {/* Abstract Illustration */}
                <div className="illustration-placeholder">
                    {/* You can add an <img> here later */}
                    <h2>Productivity Flow</h2>
                </div>
            </div>
            <div className="login-right">
                <div className="login-form-container">
                    <h1>Welcome back</h1>
                    <form>
                        <div className="form-group">
                            <input type="email" placeholder="Email" />
                        </div>
                        <div className="form-group">
                            <input type="password" placeholder="Password" />
                        </div>
                        <button className="btn btn-primary btn-block">Sign In</button>
                        <a href="#" className="forgot-link">Forgot Password?</a>
                    </form>
                </div>
            </div>
        </div>
    );
};
export default Login;