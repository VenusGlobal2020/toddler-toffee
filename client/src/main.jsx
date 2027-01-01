import { StrictMode, lazy, Suspense } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'react-hot-toast';
import '@fontsource/lilita-one';
import '@fontsource-variable/nunito';
import './index.css';
import Layout from './components/Layout';
import FlyingMascot from './components/FlyingMascot';
import Home from './pages/Home';
import Games, { GamePlay } from './pages/Games';
import Listing from './pages/Listing';
import PostPage from './pages/Post';
import Static from './pages/Static';
import NotFound from './pages/NotFound';
import { Loader, ErrorBoundary } from './components/ui';

const Admin = lazy(() => import('./admin/Admin'));

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <FlyingMascot />
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            {['videos', 'blog', 'instagram'].map((p) => <Route key={p} path={p} element={<Listing />} />)}
            <Route path="post/:slug" element={<PostPage />} />
            <Route path="games" element={<Games />} />
            <Route path="games/:slug" element={<GamePlay />} />
            {['about', 'contact', 'privacy', 'terms'].map((p) => <Route key={p} path={p} element={<Static />} />)}
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin/*" element={<ErrorBoundary><Suspense fallback={<Loader />}><Admin /></Suspense></ErrorBoundary>} />
        </Routes>
      </BrowserRouter>
      <Toaster position="bottom-center" toastOptions={{ duration: 3500, style: { borderRadius: 999, border: '3px solid #23306b', fontWeight: 700 }, success: { icon: <img src="/mascot/head.png" alt="" width="34" height="34" /> } }} />
    </MotionConfig>
  </StrictMode>,
);