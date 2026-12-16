// Login page - login or create an account
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function Login() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    try {
      if (isRegister) {
        await register(name, email, password);
      }
      // log in after registering too
      await login(email, password);
      navigate("/menu");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div>
      <h1>{isRegister ? "Create Account" : "Login"}</h1>

      <form onSubmit={handleSubmit}>
        {/* name box only shows when registering */}
        {isRegister && (
          <div>
            <input
              type="text"
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        )}
        <div>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div>
          <input
            type="password"
            placeholder="Password (6+ characters)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        {error && <p className="error">{error}</p>}

        <button type="submit">{isRegister ? "Register" : "Login"}</button>
      </form>

      <button type="button" onClick={() => setIsRegister(!isRegister)}>
        {isRegister ? "I already have an account" : "Create a new account"}
      </button>
    </div>
  );
}

export default Login;
//===============Done==========================