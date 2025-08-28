import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { login, reset } from '../store/slices/authSlice';
import { Container, Card, Button, Input, Label, Field, Heading } from '../styles/ui';
import AuthLayout from '../layouts/AuthLayout';
import toast from 'react-hot-toast';

const Login = () => {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const { email, password } = formData;

  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { user, isLoading, isError, isSuccess, message } = useSelector(
    (state) => state.auth
  );

  const from = location.state?.from?.pathname || '/';

  useEffect(() => {
    if (isError) {
      toast.error(message || 'Invalid email or password');
      // do not reset immediately; keep message visible
    }

    if (isSuccess || user) {
      navigate(from, { replace: true });
      dispatch(reset());
    }

    // no unconditional reset here
  }, [user, isError, isSuccess, message, navigate, dispatch, from]);

  const onChange = (e) => {
    setFormData((prevState) => ({
      ...prevState,
      [e.target.name]: e.target.value,
    }));
  };

  const onSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ email, password }));
  };

  return (
    <AuthLayout>
      <div style={{ margin: '10px 0 18px' }}>
        <Heading>Welcome back</Heading>
        <div style={{ color: '#475569' }}>Sign in to continue writing and exploring blogs.</div>
        <div style={{ marginTop: 8 }}>Or <Link to="/signup">create a new account</Link></div>
      </div>
      <Card>
        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 14 }}>
          <Field>
            <Label htmlFor="email">Email address</Label>
            <Input id="email" name="email" type="email" autoComplete="email" required value={email} onChange={onChange} />
          </Field>
          <Field>
            <Label htmlFor="password">Password</Label>
            <Input id="password" name="password" type="password" autoComplete="current-password" required value={password} onChange={onChange} />
          </Field>
          {isError && (
            <div style={{ background: '#fee2e2', color: '#991b1b', padding: 10, borderRadius: 8, fontSize: 14 }}>{message || 'Invalid email or password'}</div>
          )}
          <Button type="submit" disabled={isLoading}>{isLoading ? 'Signing in...' : 'Sign in'}</Button>
        </form>
      </Card>
    </AuthLayout>
  );
};

export default Login;
