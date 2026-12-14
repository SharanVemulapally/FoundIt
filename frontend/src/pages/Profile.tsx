import React, { useState } from 'react';
import { Bell, Eye, EyeOff, KeyRound, Moon, Save, Sun, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';

export function Profile() {
  const { user, updateProfile, updatePassword } = useAuth();
  const { theme, setTheme } = useTheme();
  const { addToast } = useToast();

  const [fullName, setFullName] = useState(user?.fullName || '');
  const [username, setUsername] = useState(user?.username || '');
  const [email, setEmail] = useState(user?.email || '');
  const [department, setDepartment] = useState(user?.department || '');

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [pwError, setPwError] = useState('');

  if (!user) return null;

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !email.trim()) {
      addToast({ type: 'error', title: 'Username and email are required' });
      return;
    }
    updateProfile({
      fullName: fullName.trim() || username.trim(),
      username: username.trim(),
      email: email.trim(),
      department: department.trim(),
    });
    addToast({ type: 'success', title: 'Profile settings saved' });
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwError('');
    if (!currentPassword) {
      setPwError('Enter your current password.');
      return;
    }
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPwError('New passwords do not match.');
      return;
    }

    const res = await updatePassword(currentPassword, newPassword);
    if (!res.ok) {
      setPwError(res.error || 'Could not update password.');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setConfirmNewPassword('');
    addToast({ type: 'success', title: 'Password updated successfully' });
  };

  const togglePref = (key: keyof typeof user.notificationPrefs) => {
    updateProfile({
      notificationPrefs: {
        ...user.notificationPrefs,
        [key]: !user.notificationPrefs[key],
      },
    });
    addToast({ type: 'info', title: 'Notification preference updated' });
  };

  return (
    <div className="mx-auto max-w-4xl space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Manage your account credentials, visual theme, and campus alert preferences.
        </p>
      </div>

      {/* Account Overview & Edit Profile */}
      <form
        onSubmit={handleSaveProfile}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-5"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600 text-white font-display font-bold">
              <UserIcon className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                Profile Information
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Account Type:{' '}
                <strong className="text-slate-900 dark:text-white">
                  {user.role === 'admin' ? 'Desk Administrator' : 'Student'}
                </strong>{' '}
                · Member since {user.joinedAt}
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor="prof-fullname"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Full Name
            </label>
            <input
              id="prof-fullname"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-username"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Username
            </label>
            <input
              id="prof-username"
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-email"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Email Address
            </label>
            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="prof-dept"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200"
            >
              Department / Unit
            </label>
            <input
              id="prof-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
          >
            <Save className="h-4 w-4" />
            Save Profile Changes
          </button>
        </div>
      </form>

      {/* Theme & Notification Preferences */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
            Theme Settings
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Choose how FoundIt looks across all dashboards and campus maps.
          </p>
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setTheme('light')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                theme === 'light'
                  ? 'border-blue-600 bg-blue-50 text-blue-700'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Sun className="h-4 w-4" />
              Light Mode
            </button>
            <button
              type="button"
              onClick={() => setTheme('dark')}
              className={`flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition-colors ${
                theme === 'dark'
                  ? 'border-blue-500 bg-blue-950/60 text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              <Moon className="h-4 w-4" />
              Dark Mode
            </button>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4">
          <div className="flex items-center gap-2">
            <Bell className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Notification Preferences
            </h2>
          </div>

          <div className="space-y-3">
            {[
              {
                key: 'matchAlerts' as const,
                title: 'Potential Match Alerts',
                desc: 'Notify when an item aligns with your lost report',
              },
              {
                key: 'claimUpdates' as const,
                title: 'Claim & Handover Updates',
                desc: 'Instant alerts for approvals and pickup reminders',
              },
              {
                key: 'weeklyDigest' as const,
                title: 'Weekly Campus Summary',
                desc: 'Digest of recovered belongings by campus block',
              },
            ].map((pref) => (
              <label
                key={pref.key}
                className="flex items-start justify-between gap-3 cursor-pointer"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900 dark:text-white">
                    {pref.title}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{pref.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={user.notificationPrefs[pref.key]}
                  onChange={() => togglePref(pref.key)}
                  className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                />
              </label>
            ))}
          </div>
        </section>
      </div>

      {/* Change Password */}
      <form
        onSubmit={handlePasswordChange}
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <KeyRound className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">
              Change Password
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setShowPw((v) => !v)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            {showPw ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            {showPw ? 'Hide' : 'Show'}
          </button>
        </div>

        {pwError && (
          <p className="text-xs font-medium text-rose-600 dark:text-rose-400" role="alert">
            {pwError}
          </p>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label
              htmlFor="pw-current"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Current Password
            </label>
            <input
              id="pw-current"
              type={showPw ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pw-new"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              New Password
            </label>
            <input
              id="pw-new"
              type={showPw ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label
              htmlFor="pw-confirm"
              className="block text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Confirm New Password
            </label>
            <input
              id="pw-confirm"
              type={showPw ? 'text' : 'password'}
              value={confirmNewPassword}
              onChange={(e) => setConfirmNewPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-900 dark:bg-white px-4 py-2.5 text-sm font-semibold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-slate-100 transition-colors"
          >
            Update Password
          </button>
        </div>
      </form>
    </div>
  );
}
