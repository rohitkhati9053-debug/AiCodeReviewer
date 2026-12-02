import { lazy, Suspense } from 'react';
import { Route, Routes } from 'react-router-dom';
import ProtectedRoute from './routes/ProtectedRoute';
import PublicRoute from './routes/PublicRoute';
<<<<<<< HEAD
import 'prismjs/themes/prism-tomorrow.css';
=======
import { PageLoader } from './components/ui/LoadingSpinner';
>>>>>>> secondcommit
import './App.css';

const Dashboard = lazy(() => import('./pages/Dashboard'));
const AuthPage = lazy(() => import('./pages/AuthPage'));
const NotFound = lazy(() => import('./pages/NotFound'));
const SharedReview = lazy(() => import('./pages/SharedReview'));

export default function App() {
  return (
<<<<<<< HEAD
    <Suspense fallback={<div className="center-screen">Loading...</div>}>
=======
    <Suspense fallback={<PageLoader />}>
>>>>>>> secondcommit
      <Routes>
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Dashboard />} />
        </Route>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<AuthPage mode="login" />} />
          <Route path="/signup" element={<AuthPage mode="signup" />} />
        </Route>
        <Route path="/share/:shareId" element={<SharedReview />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  );
}
