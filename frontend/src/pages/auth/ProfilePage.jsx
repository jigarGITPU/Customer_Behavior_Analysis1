import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Tabs from '../../components/common/Tabs';
import Badge from '../../components/common/Badge';
import { FiCamera } from 'react-icons/fi';

const ProfilePage = () => {
  const { user, updateProfile, changePassword } = useAuth();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('info');
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [isSavingPassword, setIsSavingPassword] = useState(false);

  const {
    register: registerInfo,
    handleSubmit: handleInfoSubmit,
    reset: resetInfo,
    formState: { errors: infoErrors }
  } = useForm({
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      phone: ''
    }
  });

  useEffect(() => {
    resetInfo({
      fullName: user?.fullName || '',
      username: user?.username || '',
      email: user?.email || '',
      phone: user?.phone || ''
    });
  }, [user, resetInfo]);

  const {
    register: registerPwd,
    handleSubmit: handlePwdSubmit,
    reset: resetPwd,
    watch,
    formState: { errors: pwdErrors }
  } = useForm();

  const newPassword = watch('newPassword');

  const onInfoSubmit = async (data) => {
    setIsSavingInfo(true);
    try {
      await updateProfile(data);
      addToast('Profile updated successfully', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setIsSavingInfo(false);
    }
  };

  const onPwdSubmit = async (data) => {
    setIsSavingPassword(true);
    try {
      await changePassword(data);
      addToast('Password changed successfully', 'success');
      resetPwd();
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setIsSavingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Profile Settings</h1>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-8 border-b border-slate-200 flex flex-col md:flex-row items-center md:items-start space-y-4 md:space-y-0 md:space-x-6">
          <div className="relative">
            <div className="h-24 w-24 rounded-full bg-primary-100 flex items-center justify-center text-primary-700 text-3xl font-bold border-4 border-white shadow-sm">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <button className="absolute bottom-0 right-0 p-1.5 bg-white border border-slate-200 rounded-full text-slate-600 hover:text-primary-600 hover:border-primary-300 shadow-sm transition-colors cursor-pointer">
              <FiCamera className="h-4 w-4" />
            </button>
          </div>
          <div className="text-center md:text-left flex-1">
            <h2 className="text-xl font-bold text-slate-900">{user?.fullName}</h2>
            <p className="text-slate-500">{user?.email}</p>
            <div className="mt-2 flex items-center justify-center md:justify-start space-x-2">
              <Badge variant="info">{user?.role || 'User'}</Badge>
              <span className="text-xs text-slate-400">
                Joined {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Recently'}
              </span>
            </div>
          </div>
        </div>

        <Tabs
          className="px-8"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'info', label: 'Personal Information' },
            { id: 'security', label: 'Security' }
          ]}
        />

        <div className="p-8 bg-slate-50/50">
          {activeTab === 'info' && (
            <form onSubmit={handleInfoSubmit(onInfoSubmit)} className="space-y-6 max-w-2xl">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Input
                  label="Full Name"
                  error={infoErrors.fullName}
                  {...registerInfo('fullName', { required: 'Full name is required' })}
                />
                <Input
                  label="Username"
                  error={infoErrors.username}
                  {...registerInfo('username', {
                    required: 'Username is required',
                    pattern: {
                      value: /^[a-zA-Z0-9._-]{3,30}$/,
                      message: 'Invalid username'
                    }
                  })}
                />
                <Input
                  label="Email Address"
                  type="email"
                  error={infoErrors.email}
                  {...registerInfo('email', {
                    required: 'Email is required',
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                      message: 'Invalid email address'
                    }
                  })}
                />
                <Input
                  label="Phone Number"
                  error={infoErrors.phone}
                  {...registerInfo('phone', {
                    required: 'Phone number is required',
                    pattern: {
                      value: /^\+?[0-9()\-\s]{7,20}$/,
                      message: 'Invalid phone number'
                    }
                  })}
                />
              </div>
              <div className="flex justify-end pt-4">
                <Button type="submit" isLoading={isSavingInfo}>
                  Save Changes
                </Button>
              </div>
            </form>
          )}

          {activeTab === 'security' && (
            <form onSubmit={handlePwdSubmit(onPwdSubmit)} className="space-y-6 max-w-xl">
              <Input
                label="Current Password"
                type="password"
                {...registerPwd('currentPassword', { required: 'Required' })}
                error={pwdErrors.currentPassword}
              />
              <Input
                label="New Password"
                type="password"
                {...registerPwd('newPassword', {
                  required: 'Required',
                  minLength: { value: 6, message: 'Min 6 characters' }
                })}
                error={pwdErrors.newPassword}
              />
              <Input
                label="Confirm New Password"
                type="password"
                {...registerPwd('confirmPassword', {
                  required: 'Required',
                  validate: (val) => val === newPassword || 'Passwords do not match'
                })}
                error={pwdErrors.confirmPassword}
              />
              <div className="flex justify-end pt-4">
                <Button type="submit" isLoading={isSavingPassword}>
                  Update Password
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
