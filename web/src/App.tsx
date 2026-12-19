import { RouterProvider } from 'react-router';
import { AuthProvider } from './app/auth';
import { router } from './app/router';
import { OfflineBanner } from './features/pwa/OfflineBanner';
import { UpdatePrompt } from './features/pwa/UpdatePrompt';

export function App() {
  return (
    <AuthProvider>
      <OfflineBanner />
      <UpdatePrompt />
      <RouterProvider router={router} />
    </AuthProvider>
  );
}
