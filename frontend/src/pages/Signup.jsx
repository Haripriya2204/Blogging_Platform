import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { register, reset } from '../store/slices/authSlice';
import { Card, Button, Input, Label, Field, Heading } from '../styles/ui';
import AuthLayout from '../layouts/AuthLayout';
import toast from 'react-hot-toast';

const Signup = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const { username, email, password, confirmPassword } = formData;

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  useEffect(() => {
    if (isError) {
      toast.error(message || 'Signup failed');
    }

    if (isSuccess) {
      toast.success('Account created. Please sign in.');
      navigate('/login');
    }

    dispatch(reset());
  }, [user, isError, isSuccess, message, navigate, dispatch]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    const userData = { username, email, password };

    dispatch(register(userData));
  };

  return (
    <AuthLayout>
      <div style={{ margin: '10px 0 18px' }}>
        <Heading>Create your account</Heading>
        <div style={{ color: '#475569' }}>Join the community of creators and start publishing today.</div>
        <div style={{ marginTop: 8 }}>Or <Link to="/login">sign in to your existing account</Link></div>
      </div>
      <Card>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 14 }}>
          <Field>
            <Label htmlFor="username">Username</Label>
            <Input id="username" name="username" type="text" autoComplete="username" required value={username} onChange={onChange} />
          </Field>
          <Field>
            <Label htmlFor="email">Email address</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={onChange} />
          </Field>
          <Field>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="new-password" required value={password} onChange={onChange} />
          </Field>
          <Field>
            <Label htmlFor="confirmPassword">Confirm Password</Label>
            <Input id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" required value={confirmPassword} onChange={onChange} />
          </Field>
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Creating account...' : 'Create account'}</Button>
        </form>
      </Card>
    </AuthLayout>
  );
};

export default Signup;
