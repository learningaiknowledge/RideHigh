// FILE: src/components/AuthModal.tsx
// Modal for user Sign In and Sign Up using Supabase Auth.

'use client';

import React, { useState, FormEvent } from 'react';
import { X, Mail, Lock, User as UserIcon, LogIn, UserPlus, Send, Google } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import { Provider } from '@supabase/supabase-js';

// Helper component for styled buttons (re-used from page.tsx)
const Button: React.FC<any> = ({ children, primary = true, className = '', ...props }) => (
    <button 
        className={`w-full flex items-center justify-center space-x-2 font-heading font-bold rounded-xl transition-all shadow-md active:scale-[0.99] text-lg p-3 md:p-4 ${
            primary 
                ? 'bg-accent text-white hover:bg-accent-dark shadow-accent/30' 
                : 'border-2 border-primary text-primary hover:bg-primary/5'
        } ${className}`}
        {...props}
    >
        {children}
    </button>
);

interface AuthModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose }) => {
    const { signIn, signUp, signInWithOAuth, loading: authLoading } = useAuth();
    
    // State to manage the view (sign-in or sign-up)
    const [isSignUp, setIsSignUp] = useState(false);
    
    // State for form inputs
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState(''); // Only used for sign-up
    
    // State for UI feedback
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');
    
    if (!isOpen) return null;

    const handleFormSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);

        try {
            if (isSignUp) {
                await signUp(name, email, password);
                setMessage('Success! Check your email for a confirmation link to activate your account.');
                setEmail('');
                setPassword('');
                setName('');
            } else {
                await signIn(email, password);
                onClose(); // Close modal on successful sign in
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred during authentication.');
        } finally {
            setLoading(false);
        }
    };

    const handleOAuth = async (provider: Provider) => {
        setError('');
        setLoading(true);
        try {
            await signInWithOAuth(provider);
            // Supabase handles the redirect here, so no need for onClose()
        } catch (err: any) {
            setError(err.message || 'OAuth sign-in failed.');
            setLoading(false);
        }
    };
    
    // --- Render logic for Sign In vs Sign Up ---
    
    const title = isSignUp ? "Create Your Adventure Account" : "Welcome Back, Traveler";
    const primaryButtonText = isSignUp ? "Sign Up & Start Planning" : "Sign In Securely";

    return (
        <div 
            className="fixed inset-0 z-50 bg-primary/70 flex items-center justify-center p-4 backdrop-blur-sm"
            onClick={onClose} // Close when clicking the backdrop
        >
            <div 
                className="bg-white rounded-3xl w-full max-w-md p-6 sm:p-8 shadow-2xl relative transform transition-all duration-300 scale-100"
                onClick={(e) => e.stopPropagation()} // Prevent closing when clicking inside modal
            >
                <button 
                    onClick={onClose}
                    className="absolute top-4 right-4 text-stone-gray hover:text-primary transition-colors p-2 rounded-full hover:bg-stone-gray/10"
                    aria-label="Close modal"
                >
                    <X className="w-6 h-6" />
                </button>
                
                <h2 className="text-3xl font-heading font-bold text-primary mb-2 text-center">{title}</h2>
                <p className="text-stone-gray text-center mb-6">Access exclusive deals and faster booking.</p>

                {/* Error and Message Feedback */}
                {error && (
                    <div className="p-3 mb-4 text-sm text-red-700 bg-red-100 rounded-lg" role="alert">{error}</div>
                )}
                {message && (
                    <div className="p-3 mb-4 text-sm text-green-700 bg-green-100 rounded-lg flex items-center space-x-2" role="alert">
                        <Send className='w-4 h-4'/> <span>{message}</span>
                    </div>
                )}

                <form onSubmit={handleFormSubmit} className="space-y-4">
                    {isSignUp && (
                        <div className="relative">
                            <input
                                type="text"
                                placeholder="Full Name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required={isSignUp}
                                className="w-full pl-10 pr-4 py-3 border border-stone-gray/30 rounded-xl focus:ring-2 focus:ring-accent focus:border-accent outline-none text-text transition-shadow"
                            />
                            <UserIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-gray" />
                        </div>
                    )}
                    <div className="relative">
                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                            className="w-full pl-10 pr-4 py-3 border border-stone-gray/30 rounded-xl focus:ring-2 focus:ring-accent focus:border-accent outline-none text-text transition-shadow"
                        />
                        <Mail className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-gray" />
                    </div>
                    <div className="relative">
                        <input
                            type="password"
                            placeholder="Password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full pl-10 pr-4 py-3 border border-stone-gray/30 rounded-xl focus:ring-2 focus:ring-accent focus:border-accent outline-none text-text transition-shadow"
                        />
                        <Lock className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-gray" />
                    </div>
                    
                    <Button primary type="submit" disabled={loading || authLoading}>
                        {loading || authLoading ? 'Processing...' : (
                            <>
                                {isSignUp ? <UserPlus className="w-5 h-5" /> : <LogIn className="w-5 h-5" />}
                                <span>{primaryButtonText}</span>
                            </>
                        )}
                    </Button>
                </form>

                <div className="relative flex items-center justify-center my-6">
                    <div className="absolute inset-x-0 h-px bg-stone-gray/20"></div>
                    <span className="relative bg-white px-3 text-sm text-stone-gray font-medium">OR</span>
                </div>

                <Button 
                    primary={false} 
                    onClick={() => handleOAuth('google')} 
                    disabled={loading || authLoading}
                    className='border-stone-gray/30 hover:bg-stone-gray/5'
                >
                    <Google className="w-5 h-5 text-red-500" />
                    <span>Continue with Google</span>
                </Button>

                <p className="text-center text-sm mt-6 text-stone-gray">
                    {isSignUp ? "Already have an account?" : "Don't have an account?"}
                    <button 
                        type="button" 
                        onClick={() => { setIsSignUp(!isSignUp); setError(''); setMessage(''); }}
                        className="text-accent font-semibold ml-2 hover:underline"
                    >
                        {isSignUp ? "Sign In" : "Sign Up"}
                    </button>
                </p>
            </div>
        </div>
    );
};
