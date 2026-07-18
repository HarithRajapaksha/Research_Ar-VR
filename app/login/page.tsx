'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Script from 'next/script';
import { X, User as UserIcon, Lock, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';

export default function LoginPage() {
  const { login, register, googleLogin, user } = useApp();
  const router = useRouter();

  // Redirect if already logged in
  if (user) {
    router.push('/');
  }

  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (authMode === 'login') {
        await login(username, password);
      } else {
        await register(username, password);
      }
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleCredentialResponse = async (response: any) => {
    setError('');
    setLoading(true);
    try {
      await googleLogin(response.credential);
      router.push('/');
    } catch (err: any) {
      setError(err.message || 'Google authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  const initGoogleSignIn = () => {
    if (typeof window !== 'undefined' && (window as any).google) {
      (window as any).google.accounts.id.initialize({
        client_id: "290047242339-ieh2eaec3p43pi0evf11bgcc8i3jaenc.apps.googleusercontent.com",
        callback: handleGoogleCredentialResponse,
      });
      (window as any).google.accounts.id.renderButton(
        document.getElementById("google-signin-button"),
        { theme: "outline", size: "large", width: "320" }
      );
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).google) {
      initGoogleSignIn();
    }
  }, [authMode]);

  return (
    <div className="flex-1 bg-[#faf9f6] flex items-center justify-center py-16 px-4">
      <div className="bg-white rounded-lg max-w-sm w-full p-6 sm:p-8 shadow-xl border border-brand-beige relative">
        
        {/* Header Title */}
        <div className="text-center mb-8">
          <h2 className="font-serif text-3xl text-brand-teal font-medium tracking-wide">
            {authMode === 'login' ? 'Sign In' : 'Join RanRu Jewellers'}
          </h2>
          <p className="text-xs text-gray-400 tracking-wider mt-1.5">
            {authMode === 'login' ? 'Access your saved wishlist & shopping bag' : 'Create an account to start shopping'}
          </p>
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 text-xs p-3 rounded mb-5 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] uppercase text-gray-500 tracking-widest mb-1.5 font-bold">
              Username
            </label>
            <div className="relative">
              <UserIcon className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="text" 
                value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="e.g. guestuser"
                className="w-full border border-brand-beige pl-9 pr-4 py-3 text-xs focus:border-brand-gold focus:outline-none rounded"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-[10px] uppercase text-gray-500 tracking-widest mb-1.5 font-bold">
              Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input 
                type="password" 
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full border border-brand-beige pl-9 pr-4 py-3 text-xs focus:border-brand-gold focus:outline-none rounded"
                required
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={loading}
            className="w-full bg-brand-teal hover:bg-brand-teal-light text-brand-cream text-xs uppercase tracking-widest py-3.5 font-semibold transition-colors rounded shadow-sm flex items-center justify-center"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-brand-cream border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <span>{authMode === 'login' ? 'Access Account' : 'Register Now'}</span>
            )}
          </button>
        </form>

        <div className="relative my-6 flex items-center justify-center">
          <span className="absolute bg-white px-3 text-[10px] uppercase text-gray-400 tracking-widest font-semibold">Or continue with</span>
          <div className="w-full border-t border-brand-beige"></div>
        </div>

        <div id="google-signin-button" className="flex justify-center min-h-[44px]"></div>

        <Script 
          src="https://accounts.google.com/gsi/client" 
          strategy="afterInteractive" 
          onLoad={initGoogleSignIn} 
        />

        {/* Toggle Form Mode */}
        <div className="text-center mt-6 pt-4 border-t border-brand-beige/50 text-[11px] text-gray-500">
          {authMode === 'login' ? (
            <p>
              New to RanRu Jewellers?{' '}
              <button 
                onClick={() => { setAuthMode('register'); setError(''); }}
                className="text-brand-gold hover:underline font-bold"
              >
                Register here
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{' '}
              <button 
                onClick={() => { setAuthMode('login'); setError(''); }}
                className="text-brand-gold hover:underline font-bold"
              >
                Sign in here
              </button>
            </p>
          )}
        </div>

        {/* Developer Admin Credentials Card */}
        <div className="mt-6 bg-[#faf9f6] p-4 border border-brand-beige/60 text-[10px] text-gray-500 rounded">
          <p className="font-bold text-brand-teal flex items-center">
            <Sparkles className="w-3.5 h-3.5 mr-1 text-brand-gold" />
            Developer Access Credentials:
          </p>
          <p className="mt-1.5">Username: <span className="font-mono text-gray-700 font-semibold select-all">admin</span></p>
          <p>Password: <span className="font-mono text-gray-700 font-semibold select-all">AdminPassword123!</span></p>
        </div>

      </div>
    </div>
  );
}
