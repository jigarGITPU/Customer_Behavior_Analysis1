import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import { FiMail, FiCheckCircle } from 'react-icons/fi';

const ForgotPasswordPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const { addToast } = useToast();

  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      await authService.forgotPassword(data.email);
      setIsSuccess(true);
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate reset token', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="text-center">
        <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-success-100 mb-4">
          <FiCheckCircle className="h-6 w-6 text-success-600" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 mb-2">Check your email</h2>
        <p className="text-sm text-slate-500 mb-8">
          A password reset token has been generated for your account.
        </p>
        <Link to="/login">
          <Button fullWidth variant="outline">
            Back to login
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-slate-900 mb-2">Reset password</h2>
      <p className="text-sm text-slate-500 mb-8">
        Enter your email address and we'll generate a reset token for your account.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
        <Input
          label="Email address"
          type="email"
          leftIcon={FiMail}
          placeholder="Enter your email"
          error={errors.email}
          {...register('email', {
            required: 'Email is required',
            pattern: {
              value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
              message: 'Invalid email address'
            }
          })}
        />

        <Button
          type="submit"
          fullWidth
          size="lg"
          isLoading={isLoading}
        >
          Send reset link
        </Button>
      </form>

      <div className="mt-8 text-center text-sm">
        <Link to="/login" className="font-medium text-primary-600 hover:text-primary-500 transition-colors">
          Back to login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
