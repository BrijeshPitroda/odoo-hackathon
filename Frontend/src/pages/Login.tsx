import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LogIn, AlertTriangle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Login.module.css';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState('Dispatcher');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError(true);
      return;
    }
    setLoading(true);
    setError(false);
    try {
      await login(email, password, rememberMe);
      navigate('/');
    } catch {
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.loginContainer}>
      {/* Left Panel */}
      <div className={styles.leftPanel}>
        <div>
          <div className={styles.logo}>
            <div className={styles.logoIcon}>
              <div className={styles.gridSquare}></div>
              <div className={styles.gridSquare}></div>
              <div className={styles.gridSquare}></div>
              <div className={styles.gridSquare}></div>
            </div>
            <div>
              <h1 className={styles.logoText}>TransitOps</h1>
              <p className={styles.logoSub}>SMART TRANSPORT OPERATIONS PLATFORM</p>
            </div>
          </div>
        </div>

        <div className={styles.features}>
          <h2>One login, four roles:</h2>
          <ul>
            <li><span className={styles.dot}></span> Fleet Manager</li>
            <li><span className={styles.dot}></span> Dispatcher</li>
            <li><span className={styles.dot}></span> Safety Officer</li>
            <li><span className={styles.dot}></span> Financial Analyst</li>
          </ul>
        </div>

        <div className={styles.truckIllustration}>
           {/* Abstract truck illustration placeholder */}
           <svg width="200" height="200" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className={styles.truckSvg}>
            <rect x="1" y="3" width="15" height="13"></rect>
            <polygon points="16 8 20 8 23 11 23 16 16 16 16 8"></polygon>
            <circle cx="5.5" cy="18.5" r="2.5"></circle>
            <circle cx="18.5" cy="18.5" r="2.5"></circle>
          </svg>
        </div>
        
        <div className={styles.footer}>
          TransitOps © 2024 • RBAC ENAI
        </div>
      </div>

      {/* Right Panel */}
      <div className={styles.rightPanel}>
        <div className={styles.loginFormContainer}>
          {error && (
            <div className={styles.errorBanner}>
              <AlertTriangle className={styles.errorIcon} size={20} />
              <div>
                <strong>ERROR STATE</strong>
                <p>Invalid credentials. Account locked after 5 failed attempts.</p>
              </div>
            </div>
          )}

          <h2 className={styles.formTitle}>Sign in to your account</h2>
          <p className={styles.formSubtitle}>Enter your credentials to continue</p>

          <form onSubmit={handleLogin} className={styles.form}>
            <div className={styles.formGroup}>
              <label>EMAIL ADDRESS</label>
              <input 
                type="email" 
                placeholder="name@transitops.com" 
                value={email}
                onChange={(e) => { setEmail(e.target.value); setError(false); }}
              />
            </div>

            <div className={styles.formGroup}>
              <label>PASSWORD</label>
              <div className={styles.passwordInput}>
                <input 
                  type={showPassword ? "text" : "password"} 
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setError(false); }}
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
                </button>
              </div>
            </div>

            <div className={styles.formGroup}>
              <label>OPERATING ROLE</label>
              <select value={role} onChange={(e) => setRole(e.target.value)}>
                <option value="Fleet Manager">Fleet Manager</option>
                <option value="Dispatcher">Dispatcher</option>
                <option value="Safety Officer">Safety Officer</option>
                <option value="Financial Analyst">Financial Analyst</option>
              </select>
            </div>

            <div className={styles.formActions}>
              <label className={styles.checkboxLabel}>
                <input type="checkbox" checked={rememberMe} onChange={(e) => setRememberMe(e.target.checked)} />
                <span>Remember me</span>
              </label>
              <a href="#" className={styles.forgotPassword}>Forgot password?</a>
            </div>

            <button type="submit" className={styles.submitBtn} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'} <LogIn size={20} />
            </button>
          </form>

          <div className={styles.roleAccessInfo}>
            <h4>ACCESS IS SCOPED BY ROLE AFTER LOGIN:</h4>
            <div className={styles.roleGrid}>
              <div>
                <strong>Fleet Manager</strong>
                <p>Fleet, Maintenance</p>
              </div>
              <div>
                <strong>Dispatcher</strong>
                <p>Dashboard, Trips</p>
              </div>
              <div>
                <strong>Safety Officer</strong>
                <p>Drivers, Compliance</p>
              </div>
              <div>
                <strong>Financial Analyst</strong>
                <p>Fuel & Expenses, Analytics</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
