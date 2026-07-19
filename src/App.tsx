/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AuthProvider, useAuth } from './core/services/AuthContext';
import { SplashView } from './features/auth/views/SplashView';
import { WelcomeView } from './features/auth/views/WelcomeView';
import { OnboardingView } from './features/auth/views/OnboardingView';
import { RoleSelectionView } from './features/auth/views/RoleSelectionView';
import { LoginView } from './features/auth/views/LoginView';
import { RegisterView } from './features/auth/views/RegisterView';
import { UserDashboard } from './features/dashboard/views/UserDashboard';
import { GuardianDashboard } from './features/dashboard/views/GuardianDashboard';
import { AdminDashboard } from './features/dashboard/views/AdminDashboard';
import { RakshikaLoader } from './core/widgets/ReusableWidgets';

function MainAppContent() {
  const { currentScreen, userProfile, loading } = useAuth();

  if (loading && currentScreen === 'splash') {
    return (
      <div className="min-h-screen w-full flex items-center justify-center bg-[#07070B] text-white">
        <SplashView />
      </div>
    );
  }

  // Render the appropriate layout/view depending on screen routing state
  switch (currentScreen) {
    case 'splash':
      return <SplashView />;
    case 'welcome':
      return <WelcomeView />;
    case 'onboarding':
      return <OnboardingView />;
    case 'roleSelection':
      return <RoleSelectionView />;
    case 'login':
      return <LoginView />;
    case 'register':
      return <RegisterView />;
    case 'dashboard':
      // Direct user role to correct dashboard workspace
      const role = userProfile?.role || 'user';
      if (role === 'guardian') {
        return <GuardianDashboard />;
      } else if (role === 'admin') {
        return <AdminDashboard />;
      }
      return <UserDashboard />;
    default:
      return <SplashView />;
  }
}

export default function App() {
  return (
    <AuthProvider>
      <div className="w-full min-h-screen bg-bg text-text-main font-sans selection:bg-primary/30 selection:text-white">
        <MainAppContent />
      </div>
    </AuthProvider>
  );
}
