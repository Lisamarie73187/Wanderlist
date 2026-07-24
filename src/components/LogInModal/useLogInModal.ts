import { useNavigate } from 'react-router-dom';
import { useAuthForm } from '../../hooks/useAuthForm';

export const useLogInModal = (onClose: () => void) => {
  const navigate = useNavigate();
  const {
    mode, email, setEmail, password, setPassword,
    error, loading, submit, toggleMode,
  } = useAuthForm();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const user = await submit();
    if (!user) return;

    onClose();
    navigate('/dashboard');
  };

  return {
    mode, email, setEmail, password, setPassword,
    error, loading, handleSubmit, toggleMode,
  };
};
