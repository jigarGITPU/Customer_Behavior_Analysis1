import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { FiUser, FiMail, FiPhone, FiLock, FiAtSign } from 'react-icons/fi';

const phonePattern = /^\+?[0-9()\-\s]{7,20}$/;
const usernamePattern = /^[a-zA-Z0-9._-]{3,30}$/;

const RegisterPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { register: registerUser } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const password = watch('password');

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await registerUser(data);
      addToast('Registration successful!', 'success');
      navigate('/dashboard');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to register', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Create an account</h2>
      <p className="text-sm text-slate-500 mb-8">
        Start your 14-day free trial. No credit card required.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Full Name"
          type="text"
          leftIcon={FiUser}
          placeholder="John Doe"
          error={errors.fullName}
          {...register('fullName', { required: 'Name is required' })}
        />

        <Input
          label="Username"
          type="text"
          leftIcon={FiAtSign}
          placeholder="john_doe"
          error={errors.username}
          {...register('username', {
            required: 'Username is required',
            pattern: {
              value: usernamePattern,
              message: 'Use 3-30 letters, numbers, dots, underscores, or hyphens'
            }
          })}
        />

        <Input
          label="Email address"
          type="email"
          leftIcon={FiMail}
          placeholder="john@company.com"
          error={errors.email}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
        />

        <Input
          label="Phone Number"
          type="tel"
          leftIcon={FiPhone}
          placeholder="+1 (555) 000-0000"
          error={errors.phone}
          {...register('phone', {
            required: 'Phone number is required',
            pattern: {
              value: phonePattern,
              message: 'Invalid phone number'
            }
          })}
        />

        <Input
          label="Password"
          type="password"
          leftIcon={FiLock}
          placeholder="Create a password"
          error={errors.password}
          {...register('password', {
            required: 'Password is required',
            minLength: { value: 6, message: 'Password must be at least 6 characters' }
          })}
        />

        <Input
          label="Confirm Password"
          type="password"
          leftIcon={FiLock}
          placeholder="Confirm your password"
          error={errors.confirmPassword}
          {...register('confirmPassword', {
            required: 'Please confirm password',
            validate: value => value === password || 'Passwords do not match'
          })}
        />

        <div className="flex items-start mt-2">
          <div className="flex items-center h-5">
            <input
              id="terms"
              type="checkbox"
              className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-slate-300 rounded cursor-pointer"
              {...register('terms', { required: 'You must accept the terms' })}
            />
          </div>
          <div className="ml-2 text-sm">
            <label htmlFor="terms" className="font-medium text-slate-700 cursor-pointer">
              I agree to the{' '}
              <a href="#" className="text-primary-600 hover:text-primary-500">Terms of Service</a>
              {' '}and{' '}
              <a href="#" className="text-primary-600 hover:text-primary-500">Privacy Policy</a>
            </label>
            {errors.terms && <p className="text-danger-600 text-xs mt-1">{errors.terms.message}</p>}
          </div>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            fullWidth
            size="lg"
            isLoading={isLoading}
          >
            Create account
          </Button>
        </div>
      </form>

      <div className="mt-8 text-center text-sm">
        <span className="text-slate-500">Already have an account? </span>
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">
          Sign in
        </Link>
      </div>
    </div>
  );
};

export default RegisterPage;
