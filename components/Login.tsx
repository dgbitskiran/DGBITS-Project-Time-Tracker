import React, { useState } from 'react';
import Icon from './Icon';
import { ICONS } from '../constants';

interface LoginProps {
  onLogin: (email: string, password: string) => boolean;
  onSwitchToSignup: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin, onSwitchToSignup }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const success = onLogin(email, password);
    if (!success) {
      setError('Invalid email or password. Please try again.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-sm">
        <div className="flex justify-center items-center gap-3 mb-8">
            <div className="p-3 bg-indigo-500 rounded-xl">
                <Icon path={ICONS.ROCKET} className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-center">DGBITS PROJECT TIME TRACKER</h1>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          <h2 className="text-2xl font-bold text-center text-white mb-2">Welcome Back</h2>
          <p className="text-center text-gray-400 mb-6">Sign in to continue</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                required
              />
            </div>

            {error && <p className="text-sm text-red-400">{error}</p>}
            
            <div>
                <button type="submit" className="w-full px-4 py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold text-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75">
                    Sign In
                </button>
            </div>
          </form>
        </div>

        <div className="text-center mt-6">
            <p className="text-sm text-gray-400">
                Don't have an account?{' '}
                <button onClick={onSwitchToSignup} className="font-semibold text-indigo-400 hover:text-indigo-300 focus:outline-none focus:underline">
                    Sign Up
                </button>
            </p>
        </div>

        <div className="text-center mt-6 p-4 bg-gray-800/50 rounded-lg border border-gray-700">
            <p className="text-sm text-gray-400">Demo logins (Admin: Alice / Member: Bob):</p>
            <p className="text-sm text-gray-300 font-mono"><span className="font-semibold text-indigo-400">admin@example.com</span></p>
            <p className="text-sm text-gray-300 font-mono"><span className="font-semibold text-indigo-400">bob@example.com</span></p>
            <p className="text-sm text-gray-300 font-mono">Password: <span className="font-semibold text-indigo-400">password</span></p>
        </div>
      </div>
    </div>
  );
};

export default Login;
