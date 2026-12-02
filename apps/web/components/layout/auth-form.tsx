'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Braces, Eye, EyeOff, Sparkles } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { api } from '@/lib/api';
import './auth-form.css';

const schema = z.object({
  name: z.string().trim().min(2, 'Use at least 2 characters').max(80).optional(),
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(8, 'Use at least 8 characters').regex(/[A-Za-z]/, 'Add at least one letter').regex(/\d/, 'Add at least one number')
});
type Values = z.infer<typeof schema>;

export function AuthForm({ mode }: { mode: 'login' | 'signup' }) {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({ resolver: zodResolver(schema) });
  const isLogin = mode === 'login';

  const submit = async (values: Values) => {
    try {
      await api(`/auth/${mode}`, { method: 'POST', body: JSON.stringify(values) }, false);
      toast.success(isLogin ? 'Welcome back' : 'Your workspace is ready');
      router.replace('/chat');
      router.refresh();
    } catch (error) { toast.error(error instanceof Error ? error.message : 'Authentication failed'); }
  };

  return (
    <main className="auth-page">
      <section className="auth-story" aria-label="Product introduction">
        <Link href="/" className="brand"><span className="brand-mark"><Braces size={21} /></span>Reviewly</Link>
        <div className="story-copy">
          <span className="story-kicker"><Sparkles size={15} /> AI review, built for builders</span>
          <h1>Catch what matters.<br /><em>Ship with confidence.</em></h1>
          <p>Focused, structured code reviews that explain the risk, show the fix, and help you become a sharper engineer.</p>
          <div className="review-preview" aria-hidden="true">
            <div className="preview-top"><span>security.ts</span><span className="preview-score">92 / 100</span></div>
            <pre><span>12</span> const token = await sign(payload, secret);{`\n`}<span>13</span> return {'{'} token {'}'};</pre>
            <div className="preview-finding"><b>Security</b><span>Token expiry is not enforced</span><small>Set a short expiration and rotate refresh tokens.</small></div>
          </div>
        </div>
        <p className="story-foot">Private by design · Your code is never used for training</p>
      </section>
      <section className="auth-panel">
        <form className="auth-form" onSubmit={handleSubmit(submit)} noValidate>
          <span className="mobile-brand"><Braces size={20} /> Reviewly</span>
          <div><p className="eyebrow">{isLogin ? 'Welcome back' : 'Start reviewing'}</p><h2>{isLogin ? 'Sign in to your account' : 'Create your workspace'}</h2><p className="auth-subtitle">{isLogin ? 'Continue where you left off.' : 'A better code review is seconds away.'}</p></div>
          {!isLogin && <label>Full name<input autoComplete="name" placeholder="Ada Lovelace" {...register('name')} />{errors.name && <small>{errors.name.message}</small>}</label>}
          <label>Email address<input type="email" autoComplete="email" placeholder="you@company.com" {...register('email')} />{errors.email && <small>{errors.email.message}</small>}</label>
          <label>Password<div className="password-wrap"><input type={showPassword ? 'text' : 'password'} autoComplete={isLogin ? 'current-password' : 'new-password'} placeholder="At least 8 characters" {...register('password')} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={18} /> : <Eye size={18} />}</button></div>{errors.password && <small>{errors.password.message}</small>}</label>
          <button className="button button-primary auth-submit" disabled={isSubmitting}>{isSubmitting ? 'Please wait…' : isLogin ? 'Sign in' : 'Create account'}<ArrowRight size={17} /></button>
          <p className="auth-switch">{isLogin ? 'New to Reviewly?' : 'Already have an account?'} <Link href={isLogin ? '/signup' : '/login'}>{isLogin ? 'Create an account' : 'Sign in'}</Link></p>
        </form>
      </section>
    </main>
  );
}
