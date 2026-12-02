'use client';

import { Archive, BookOpen, Braces, ChevronDown, Folder, LogOut, Menu, MessageSquare, Moon, Plus, Search, Settings, Sun, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/lib/api';
import './app-shell.css';

const chats = [
  { group: 'Today', items: ['Auth middleware review', 'React query cache issue', 'Payment webhook audit'] },
  { group: 'Yesterday', items: ['Optimize search endpoint', 'Refactor user service'] },
  { group: 'Previous 7 days', items: ['SQL injection check', 'TypeScript migration'] }
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter(); const { resolvedTheme, setTheme } = useTheme();
  const [drawer, setDrawer] = useState(false); const [collapsed, setCollapsed] = useState(false); const [online, setOnline] = useState(true);
  useEffect(() => { const update = () => setOnline(navigator.onLine); update(); addEventListener('online', update); addEventListener('offline', update); return () => { removeEventListener('online', update); removeEventListener('offline', update); }; }, []);
  const logout = async () => { try { await api('/auth/logout', { method: 'POST' }); } catch {} finally { router.replace('/login'); router.refresh(); } };
  const nav = [{ href: '/chat', label: 'Chat', icon: MessageSquare }, { href: '/archived', label: 'Archived', icon: Archive }, { href: '/library', label: 'Library', icon: BookOpen }];

  return <div className={`app-frame ${collapsed ? 'sidebar-collapsed' : ''}`}>
    {!online && <div className="offline-banner">You’re offline. Drafts stay here until your connection returns.</div>}
    {drawer && <button className="drawer-backdrop" aria-label="Close menu" onClick={() => setDrawer(false)} />}
    <aside className={`sidebar ${drawer ? 'drawer-open' : ''}`}>
      <div className="sidebar-brand"><Link href="/chat" className="brand"><span className="brand-mark"><Braces size={19} /></span><span>Reviewly</span></Link><button className="sidebar-close" onClick={() => setDrawer(false)} aria-label="Close sidebar"><X size={20} /></button></div>
      <Link href="/chat" className="new-chat"><Plus size={18} /><span>New review</span></Link>
      <nav className="main-nav" aria-label="Main navigation">{nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={pathname === href ? 'active' : ''}><Icon size={18} /><span>{label}</span></Link>)}</nav>
      <div className="sidebar-divider" />
      <section className="history-section"><div className="sidebar-heading"><span>Recent</span><Search size={15} /></div><div className="history-list">{chats.map((section) => <div key={section.group} className="history-group"><p>{section.group}</p>{section.items.map((item, index) => <Link href={`/chat/demo-${index}`} key={item} className={pathname.includes(`demo-${index}`) ? 'active' : ''}><MessageSquare size={15} /><span>{item}</span></Link>)}</div>)}</div></section>
      <section className="projects"><div className="sidebar-heading"><span>Projects</span><button aria-label="New project" onClick={() => toast.info('Project creation is ready for your first workspace')}><Plus size={15} /></button></div><Link href="/chat"><Folder size={16} color="#8b5cf6" /><span>Personal projects</span><small>4</small></Link><Link href="/chat"><Folder size={16} color="#22c55e" /><span>Work</span><small>7</small></Link></section>
      <div className="account-card"><div className="account-head"><span className="avatar">RK</span><div><strong>Rohit Khati</strong><small>Free plan</small></div><button onClick={logout} aria-label="Log out"><LogOut size={16} /></button></div><div className="usage-copy"><span>Daily reviews</span><span>3 of 10</span></div><div className="usage-track"><i /></div></div>
    </aside>
    <div className="app-main"><header className="topbar"><div className="topbar-left"><button className="mobile-menu icon-button" onClick={() => setDrawer(true)} aria-label="Open menu"><Menu size={19} /></button><button className="model-pill"><span className="model-gem">✦</span>Gemini 2.5 Flash<ChevronDown size={14} /></button></div><div className="top-actions"><Link className="top-link" href="/settings"><Settings size={17} /><span>Configuration</span></Link><button className="icon-button" onClick={() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark')} aria-label="Toggle theme">{resolvedTheme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button><button className="avatar avatar-button">RK</button></div></header>{children}</div>
    <button className="collapse-handle" onClick={() => setCollapsed((v) => !v)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}>‹</button>
  </div>;
}
