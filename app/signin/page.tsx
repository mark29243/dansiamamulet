import { Suspense } from 'react';
import type { Metadata } from 'next';
import SignInContent from './SignInContent';

export const metadata: Metadata = {
  title: 'Sign In',
  robots: { index: false, follow: false },
  alternates: { canonical: '/signin' },
};

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="container" style={{ padding: '40px 24px', textAlign: 'center' }}>Loading...</div>}>
      <SignInContent />
    </Suspense>
  );
}
