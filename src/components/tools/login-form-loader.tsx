'use client';
import dynamic from 'next/dynamic';

// window 사용 → 클라이언트에서만 렌더링
export const LoginFormLoader = dynamic(() => import('./login-form').then((m) => m.LoginForm), { ssr: false });
