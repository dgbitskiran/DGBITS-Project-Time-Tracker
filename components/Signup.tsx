import React, { useState } from 'react';
import Icon from './Icon';
import { ICONS } from '../constants';

interface SignupProps {
  onSignup: (firstName: string, lastName: string, email: string, phone: string, password: string) => boolean;
  onSwitchToLogin: () => void;
}

const Signup: React.FC<SignupProps> = ({ onSignup, onSwitchToLogin }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    const success = onSignup(firstName, lastName, email, phone, password);
    if (!success) {
      setError('An account with this email already exists.');
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen p-4">
      <div className="w-full max-w-md">
        <div className="flex justify-center items-center gap-3 mb-8">
            <div className="p-3 bg-indigo-500 rounded-xl">
                <Icon path={ICONS.ROCKET} className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white text-center">DGBITS PROJECT TIME TRACKER</h1>
        </div>

        <div className="bg-gray-800 rounded-xl shadow-lg p-8 border border-gray-700">
          <h2 className="text-2xl font-bold text-center text-white mb-2">Create Account</h2>
          <p className="text-center text-gray-400 mb-6">Get started with your new account</p>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label htmlFor="firstName" className="block text-sm font-medium text-gray-300 mb-1">First Name</label>
                    <input
                        id="firstName" type="text" value={firstName} onChange={(e) => setFirstName(e.target.value)}
                        className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required
                    />
                </div>
                 <div>
                    <label htmlFor="lastName" className="block text-sm font-medium text-gray-300 mb-1">Last Name</label>
                    <input
                        id="lastName" type="text" value={lastName} onChange={(e) => setLastName(e.target.value)}
                        className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required
                    />
                </div>
            </div>
            <div>
              <label htmlFor="email-signup" className="block text-sm font-medium text-gray-300 mb-1">Email Address</label>
              <input
                id="email-signup" type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium text-gray-300 mb-1">Phone Number</label>
              <input
                id="phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
              />
            </div>
            <div>
              <label htmlFor="password-signup" className="block text-sm font-medium text-gray-300 mb-1">Password</label>
              <input
                id="password-signup" type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required
              />
            </div>
            <div>
              <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-300 mb-1">Confirm Password</label>
              <input
                id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full bg-gray-700 text-white rounded-md px-4 py-2 border border-gray-600 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none" required
              />
            </div>

            {error && <p className="text-sm text-red-400 text-center">{error}</p>}
            
            <div>
                <button type="submit" className="w-full px-4 py-2.5 mt-2 bg-indigo-600 hover:bg-indigo-700 rounded-md text-white font-semibold text-lg transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-opacity-75">
                    Sign Up
                </button>
            </div>
          </form>
        </div>
        <div className="text-center mt-6">
            <p className="text-sm text-gray-400">
                Already have an account?{' '}
                <button onClick={onSwitchToLogin} className="font-semibold text-indigo-400 hover:text-indigo-300 focus:outline-none focus:underline">
                    Sign In
                </button>
            </p>
        </div>
      </div>
    </div>
  );
};

export default Signup;