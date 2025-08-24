import { LogOut, ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../utils/auth';
import toast from 'react-hot-toast';

interface HeaderProps {
  title: string;
  showBack?: boolean;
  backTo?: string;
  showLogout?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ 
  title, 
  showBack = false, 
  backTo = '/',
  showLogout = true 
}) => {
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.logout();
      toast.success('Logged out successfully');
    } catch (error) {
      toast.error('Failed to logout');
    }
  };

  const handleBack = () => {
    navigate(backTo);
  };

  return (
    <header className="bg-white border-b border-neutral-200 px-6 py-4">
      <div className="max-w-3xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && (
            <button
              onClick={handleBack}
              className="p-2 hover:bg-neutral-100 rounded-xl transition-colors duration-200"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-neutral-600" />
            </button>
          )}
          <h1 className="text-2xl font-bold text-neutral-900">{title}</h1>
        </div>
        
        {showLogout && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 text-neutral-600 hover:text-neutral-900 hover:bg-neutral-100 rounded-xl transition-colors duration-200"
          >
            <LogOut className="w-4 h-4" />
            <span className="font-medium">Logout</span>
          </button>
        )}
      </div>
    </header>
  );
};
