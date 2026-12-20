import { createBrowserRouter } from 'react-router';
import { Layout } from './Layout';
import { RequireOwner } from './guards';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ResetPasswordPage } from '../pages/ResetPasswordPage';
import { PhonePage } from '../pages/PhonePage';
import { PrivacyPage } from '../pages/PrivacyPage';
import { OnboardingPage } from '../pages/OnboardingPage';
import { HomePage } from '../pages/HomePage';
import { ExercisesPage } from '../pages/ExercisesPage';
import { ProgressPage } from '../pages/ProgressPage';
import { MorePage } from '../pages/MorePage';
import { ViewerPage } from '../pages/ViewerPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ErrorPage } from '../pages/ErrorPage';
import { PasswordPage } from '../pages/PasswordPage';
import { AboutPage } from '../pages/AboutPage';
import { MyExercisesPage } from '../pages/MyExercisesPage';
import { ExerciseNewPage } from '../pages/ExerciseNewPage';
import { ExerciseEditPage } from '../pages/ExerciseEditPage';
import { ExerciseViewPage } from '../pages/ExerciseViewPage';

/** Маршрути з документа «Архітектура і стек», розділ 3. */
export const router = createBrowserRouter([
  {
    // Будь-яка помилка в будь-якому екрані показує ErrorPage замість білої сторінки.
    errorElement: <ErrorPage />,
    children: [
      { path: '/login', element: <LoginPage /> },
      { path: '/register', element: <RegisterPage /> },
      { path: '/reset-password', element: <ResetPasswordPage /> },
      { path: '/phone', element: <PhonePage /> },
      { path: '/privacy', element: <PrivacyPage /> },
      {
        path: '/onboarding',
        element: (
          <RequireOwner allowWithoutConsent>
            <OnboardingPage />
          </RequireOwner>
        ),
      },
      {
        element: (
          <RequireOwner>
            <Layout />
          </RequireOwner>
        ),
        children: [
          { index: true, element: <HomePage /> },
          { path: 'exercises', element: <ExercisesPage /> },
          { path: 'exercises/my', element: <MyExercisesPage /> },
          { path: 'exercises/new', element: <ExerciseNewPage /> },
          { path: 'exercises/:id', element: <ExerciseViewPage /> },
          { path: 'exercises/:id/edit', element: <ExerciseEditPage /> },
          { path: 'progress', element: <ProgressPage /> },
          { path: 'more', element: <MorePage /> },
          { path: 'more/password', element: <PasswordPage /> },
          { path: 'more/about', element: <AboutPage /> },
        ],
      },
      { path: '/v/:token', element: <ViewerPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
