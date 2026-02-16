import React, { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';

const ChangePassword: React.FC = () => {
  const { changePassword } = useAuth();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    setError(null);

    const result = await changePassword('', password);

    setLoading(false);

    if (!result.success) {
      setError(result.error || 'Failed to change password');
      return;
    }

    setSuccess(true);
  };

  return (
    <div className="max-w-md bg-white rounded-xl border p-6">
      <h2 className="text-lg font-bold mb-4">Change Password</h2>

      {success ? (
        <p className="text-green-600">Password updated successfully</p>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <p className="text-sm text-red-600">{error}</p>}

          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />

          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-green-600 text-white py-2 rounded-lg"
          >
            {loading ? 'Updating…' : 'Update Password'}
          </button>
        </form>
      )}
    </div>
  );
};

export default ChangePassword;
