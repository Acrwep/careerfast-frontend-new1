'use client';
import dynamic from 'next/dynamic';
import ProtectedRoute from '@/ProtectedRoute/ProtectedRoute';

const PageComponent = dynamic(() => import('@/JobPortal/PostJobs'), { ssr: false });

export default function Page() {
  return (
    <ProtectedRoute allowedRoles={[1, 3]}>
      <PageComponent />
    </ProtectedRoute>
  );
}
