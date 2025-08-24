import { LogOut, ArrowLeft, Sparkles } from 'lucide-react';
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
      toast.success('See you later! ✨');
    } catch (error) {
      toast.error('Oops, something went wrong! 😅');
    }
  };

  const handleBack = () => {
    navigate(backTo);
  };

  return (
    <header className="bg-white/10 backdrop-blur-lg border-b border-white/20 px-6 py-6 sticky top-0 z-50">
      <div className="max-w-4xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-4">
          {showBack && (
            <button
              onClick={handleBack}
              className="p-3 hover:bg-white/20 rounded-2xl transition-all duration-300 group"
              aria-label="Go back"
            >
              <ArrowLeft className="w-5 h-5 text-neutral-700 group-hover:text-primary-600 transition-colors duration-200" />
            </button>
          )}
          <div className="flex items-center gap-3">
            {title === 'GenQ' ? (
              <h1 className="genq-logo text-3xl">{title}</h1>
            ) : (
              <>
                <Sparkles className="w-6 h-6 text-primary-500" />
                <h1 className="text-2xl font-bold text-neutral-800">{title}</h1>
              </>
            )}
          </div>
        </div>
        
        {showLogout && (
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-6 py-3 text-neutral-700 hover:text-primary-600 bg-white/20 hover:bg-white/30 rounded-2xl transition-all duration-300 font-semibold group"
          >
            <LogOut className="w-4 h-4 group-hover:rotate-12 transition-transform duration-200" />
            <span>Peace out! ✌️</span>
          </button>
        )}
      </div>
    </header>
  );
};
