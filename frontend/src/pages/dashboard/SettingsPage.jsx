import { useState } from 'react';
import { Shield, User, Lock, Phone } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { userAPI, authAPI } from '../../services';

const SettingsPage = () => {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    emergencyContact: user?.emergencyContact || { name: '', phone: '', relationship: '' },
  });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '' });
  const [otp, setOtp] = useState('');
  const [show2FASetup, setShow2FASetup] = useState(false);
  const [avatar, setAvatar] = useState(null);
  const [loading, setLoading] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await userAPI.updateProfile(profile);
      updateUser(data.user);
      toast.success('Profile updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    } finally {
      setLoading(false);
    }
  };

  const uploadAvatar = async () => {
    if (!avatar) return;
    const fd = new FormData();
    fd.append('avatar', avatar);
    try {
      const { data } = await userAPI.uploadAvatar(fd);
      updateUser({ avatar: data.avatar });
      toast.success('Avatar updated');
    } catch {
      toast.error('Upload failed');
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    try {
      await userAPI.changePassword(passwords);
      toast.success('Password changed');
      setPasswords({ currentPassword: '', newPassword: '' });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password change failed');
    }
  };

  const setup2FA = async () => {
    await userAPI.enable2FA();
    setShow2FASetup(true);
    toast.success('OTP sent to your email');
  };

  const confirm2FA = async (enable) => {
    try {
      const { data } = await userAPI.confirm2FA({ otp, enable });
      updateUser({ twoFactorEnabled: data.twoFactorEnabled });
      setShow2FASetup(false);
      setOtp('');
      toast.success(data.message);
    } catch (err) {
      toast.error(err.response?.data?.message || '2FA setup failed');
    }
  };

  const resendVerification = async () => {
    await authAPI.resendVerification();
    toast.success('Verification email sent');
  };

  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl font-bold mb-8">Settings</h1>

      {!user?.isEmailVerified && (
        <div className="card mb-6 bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200">
          <p className="text-sm">Your email is not verified.</p>
          <button onClick={resendVerification} className="btn-primary mt-2 text-sm">Resend Verification</button>
        </div>
      )}

      <div className="card mb-6">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><User className="w-5 h-5" /> Profile</h2>
        <div className="flex items-center gap-4 mb-4">
          <div className="w-20 h-20 rounded-full bg-primary-100 overflow-hidden">
            {user?.avatar?.url ? (
              <img src={user.avatar.url} alt="" className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-2xl text-primary-600">{user?.name?.[0]}</div>
            )}
          </div>
          <div>
            <input type="file" accept="image/*" onChange={(e) => setAvatar(e.target.files[0])} className="text-sm" />
            {avatar && <button onClick={uploadAvatar} className="btn-primary text-sm mt-2">Upload</button>}
          </div>
        </div>
        <form onSubmit={saveProfile} className="space-y-4">
          <div><label className="label">Name</label>
            <input className="input" value={profile.name} onChange={(e) => setProfile({ ...profile, name: e.target.value })} /></div>
          <div><label className="label">Phone</label>
            <input className="input" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} /></div>
          <button type="submit" disabled={loading} className="btn-primary">Save Profile</button>
        </form>
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><Phone className="w-5 h-5" /> Emergency Contact</h2>
        <div className="space-y-4">
          <div><label className="label">Name</label>
            <input className="input" value={profile.emergencyContact.name}
              onChange={(e) => setProfile({ ...profile, emergencyContact: { ...profile.emergencyContact, name: e.target.value } })} /></div>
          <div><label className="label">Phone</label>
            <input className="input" value={profile.emergencyContact.phone}
              onChange={(e) => setProfile({ ...profile, emergencyContact: { ...profile.emergencyContact, phone: e.target.value } })} /></div>
          <div><label className="label">Relationship</label>
            <input className="input" value={profile.emergencyContact.relationship}
              onChange={(e) => setProfile({ ...profile, emergencyContact: { ...profile.emergencyContact, relationship: e.target.value } })} /></div>
          <button onClick={saveProfile} className="btn-primary">Save Emergency Contact</button>
        </div>
      </div>

      <div className="card mb-6">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><Lock className="w-5 h-5" /> Change Password</h2>
        <form onSubmit={changePassword} className="space-y-4">
          <div><label className="label">Current Password</label>
            <input type="password" className="input" value={passwords.currentPassword}
              onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })} required /></div>
          <div><label className="label">New Password</label>
            <input type="password" className="input" value={passwords.newPassword}
              onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })} required minLength={8} /></div>
          <button type="submit" className="btn-primary">Change Password</button>
        </form>
      </div>

      <div className="card">
        <h2 className="font-semibold flex items-center gap-2 mb-4"><Shield className="w-5 h-5" /> Two-Factor Authentication</h2>
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
          Status: {user?.twoFactorEnabled ? '✅ Enabled' : '❌ Disabled'}
        </p>
        {!show2FASetup ? (
          <button onClick={setup2FA} className="btn-primary">
            {user?.twoFactorEnabled ? 'Reconfigure 2FA' : 'Enable 2FA'}
          </button>
        ) : (
          <div className="space-y-4">
            <input className="input" placeholder="Enter OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />
            <div className="flex gap-2">
              <button onClick={() => confirm2FA(true)} className="btn-primary">Enable</button>
              {user?.twoFactorEnabled && (
                <button onClick={() => confirm2FA(false)} className="btn-danger">Disable</button>
              )}
              <button onClick={() => setShow2FASetup(false)} className="btn-secondary">Cancel</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SettingsPage;
