import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, User, Search } from 'lucide-react';
import { auth, handleAuthSuccess } from '../utils/auth';
import { api } from '../utils/api';
import { ConfigResponse } from '../types';
import toast from 'react-hot-toast';

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: any) => void;
          renderButton: (element: HTMLElement, options: any) => void;
          prompt: () => void;
        };
      };
    };
  }
}

export default function Login() {
  const navigate = useNavigate();
  const [isSignup, setIsSignup] = useState(false);
  const [loading, setLoading] = useState(false);
  const [, setGoogleClientId] = useState<string>('');
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
  });

  useEffect(() => {
    // Check if user is already authenticated
    const token = localStorage.getItem('token');
    if (token) {
      navigate('/');
      return;
    }

    // Load Google Client ID
    const loadConfig = async () => {
      try {
        const config: ConfigResponse = await api('/config');
        setGoogleClientId(config.googleClientId);
        
        // Initialize Google Sign-In
        if (window.google) {
          window.google.accounts.id.initialize({
            client_id: config.googleClientId,
            callback: handleGoogleSuccess,
          });
          
          const buttonElement = document.getElementById('google-signin-button');
          if (buttonElement) {
            window.google.accounts.id.renderButton(buttonElement, {
              theme: 'outline',
              size: 'large',
              width: '100%',
            });
          }
        }
      } catch (error) {
        console.error('Failed to load config:', error);
      }
    };

    loadConfig();
  }, [navigate]);

  const handleGoogleSuccess = async (response: any) => {
    try {
      setLoading(true);
      const authResponse = await auth.googleAuth(response.credential);
      handleAuthSuccess(authResponse);
      toast.success('Successfully signed in with Google!');
    } catch (error) {
      toast.error('Failed to sign in with Google');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      let authResponse;
      
      if (isSignup) {
        authResponse = await auth.signup(formData.email, formData.password, formData.name);
        toast.success('Account created successfully!');
      } else {
        authResponse = await auth.login(formData.email, formData.password);
        toast.success('Welcome back!');
      }
      
      handleAuthSuccess(authResponse);
    } catch (error: any) {
      toast.error(error.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  return (
    <div className="min-h-screen bg-mesh flex items-center justify-center p-4 relative overflow-hidden">
      {/* Interactive floating background elements */}
      <div className="absolute inset-0">
        <div className="absolute top-20 left-10 w-32 h-32 bg-gradient-to-r from-primary-400 to-accent-400 rounded-full blur-3xl opacity-30 floating interactive cursor-pointer hover:opacity-50 hover:scale-110"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 bg-gradient-to-r from-accent-400 to-primary-400 rounded-full blur-3xl opacity-30 floating interactive cursor-pointer hover:opacity-50 hover:scale-110" style={{animationDelay: '2s'}}></div>
        <div className="absolute top-1/2 left-1/2 w-20 h-20 bg-gradient-to-r from-neon-purple to-neon-cyan rounded-full blur-2xl opacity-40 floating interactive cursor-pointer hover:opacity-60 hover:scale-125" style={{animationDelay: '4s'}}></div>
        <div className="absolute top-1/3 right-1/3 w-16 h-16 bg-gradient-to-r from-primary-300 to-accent-300 rounded-full blur-xl opacity-25 floating-slow interactive cursor-pointer hover:opacity-45 hover:rotate-180" style={{animationDelay: '6s'}}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-primary-500 to-accent-500 rounded-3xl mb-6 shadow-neon transform hover:scale-110 hover:rotate-12 transition-all duration-500 ease-out cursor-pointer group relative overflow-hidden">
            <Search className="w-10 h-10 text-white group-hover:scale-110 group-hover:rotate-12 transition-all duration-300" />
            <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-700"></div>
          </div>
          <h1 className="genq-logo text-5xl mb-3">GenQ</h1>
          <p className="text-lg font-medium text-neutral-700 mb-2">Your Gen-Z Fashion Hub</p>
          <p className="text-neutral-600">Discover • Create • Vibe</p>
        </div>

        {/* Auth Form */}
        <div className="glass-card">
          <div className="flex gap-2 mb-8 p-1 bg-white/20 rounded-2xl">
            <button
              onClick={() => setIsSignup(false)}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform relative overflow-hidden group ${
                !isSignup
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-neon scale-105'
                  : 'text-neutral-700 hover:text-neutral-900 hover:bg-white/30 hover:scale-105'
              }`}
            >
              <span className="relative z-10">Sign In</span>
              {!isSignup && <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>}
            </button>
            <button
              onClick={() => setIsSignup(true)}
              className={`flex-1 py-3 px-4 rounded-xl font-semibold transition-all duration-300 transform relative overflow-hidden group ${
                isSignup
                  ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white shadow-neon scale-105'
                  : 'text-neutral-700 hover:text-neutral-900 hover:bg-white/30 hover:scale-105'
              }`}
            >
              <span className="relative z-10">Sign Up</span>
              {isSignup && <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -skew-x-12 translate-x-[-200%] group-hover:translate-x-[200%] transition-transform duration-1000"></div>}
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignup && (
              <div>
              <label htmlFor="name" className="block text-sm font-semibold text-neutral-800 mb-3">
                Full Name ✨
              </label>
              <div className="relative group">
                <User className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500 group-hover:scale-110 group-hover:text-primary-600 transition-all duration-300" />
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  className="input-field pl-12 font-medium group-hover:shadow-lg group-focus-within:shadow-xl group-focus-within:shadow-primary-500/20"
                  placeholder="What should we call you?"
                  required={isSignup}
                />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary-500 to-accent-500 opacity-0 group-focus-within:opacity-10 transition-opacity duration-300 -z-10 blur"></div>
              </div>
            </div>
            )}

            <div>
              <label htmlFor="email" className="block text-sm font-semibold text-neutral-800 mb-3">
                Email Address 📧
              </label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500 group-hover:scale-110 group-hover:text-primary-600 group-hover:rotate-12 transition-all duration-300" />
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  className="input-field pl-12 font-medium group-hover:shadow-lg group-focus-within:shadow-xl group-focus-within:shadow-primary-500/20"
                  placeholder="your.email@example.com"
                  required
                />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary-500 to-accent-500 opacity-0 group-focus-within:opacity-10 transition-opacity duration-300 -z-10 blur"></div>
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-semibold text-neutral-800 mb-3">
                Password 🔐
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-primary-500 group-hover:scale-110 group-hover:text-primary-600 group-hover:rotate-12 transition-all duration-300" />
                <input
                  type="password"
                  id="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  className="input-field pl-12 font-medium group-hover:shadow-lg group-focus-within:shadow-xl group-focus-within:shadow-primary-500/20"
                  placeholder="Make it secure! 💪"
                  required
                />
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-primary-500 to-accent-500 opacity-0 group-focus-within:opacity-10 transition-opacity duration-300 -z-10 blur"></div>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-lg font-bold py-4"
            >
              {loading ? '⏳ Loading...' : (isSignup ? '🚀 Create Account' : '✨ Sign In')}
            </button>
          </form>

          {/* Divider */}
          <div className="relative my-8">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/30" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-4 bg-white/20 backdrop-blur-sm rounded-full text-neutral-700 font-semibold">Or continue with 🌟</span>
            </div>
          </div>

          {/* Google Sign-In */}
          <div id="google-signin-button" className="w-full"></div>
        </div>

        {/* Footer */}
        <p className="text-center text-sm text-neutral-600 mt-8 font-medium">
          {isSignup ? 'Already part of the GenQ fam? 👋' : "New to GenQ? Join the vibe! 🎉"}{' '}
          <button
            onClick={() => setIsSignup(!isSignup)}
            className="text-primary-600 hover:text-primary-800 font-bold underline decoration-2 underline-offset-2 transition-all duration-300 transform hover:scale-105 hover:decoration-4 relative group"
          >
            <span className="relative z-10">{isSignup ? 'Sign in here' : 'Sign up now'}</span>
            <div className="absolute -inset-1 bg-gradient-to-r from-primary-600 to-accent-600 rounded opacity-0 group-hover:opacity-20 transition-opacity duration-300 -z-10 blur"></div>
          </button>
        </p>
      </div>

      {/* Google Script */}
      <script src="https://accounts.google.com/gsi/client" async defer></script>
    </div>
  );
}
