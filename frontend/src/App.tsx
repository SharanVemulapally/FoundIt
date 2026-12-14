import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'motion/react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { AuthProvider } from './context/AuthContext';
import { AppDataProvider } from './context/AppDataContext';
import { ToastContainer } from './components/common/ToastContainer';
import { CustomCursor } from './components/common/CustomCursor';

import { PublicLayout } from './layouts/PublicLayout';
import { StudentLayout } from './layouts/StudentLayout';
import { AdminLayout } from './layouts/AdminLayout';

import { Home } from './pages/Home';
import { HowItWorks } from './pages/HowItWorks';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { ExploreItems } from './pages/ExploreItems';
import { ItemDetails } from './pages/ItemDetails';
import { CampusMap } from './pages/CampusMap';
import { StudentDashboard } from './pages/StudentDashboard';
import { ReportLostItem } from './pages/ReportLostItem';
import { MyLostReports } from './pages/MyLostReports';
import { SuggestedMatches } from './pages/SuggestedMatches';
import { MyClaims } from './pages/MyClaims';
import { Profile } from './pages/Profile';
import { AdminDashboard } from './pages/AdminDashboard';
import { AdminItems } from './pages/AdminItems';
import { AdminClaims } from './pages/AdminClaims';
import { AdminAnalytics } from './pages/AdminAnalytics';
import { NotFound } from './pages/NotFound';
import { NotificationsView } from './components/notifications/NotificationsView';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
      <ToastProvider>
        <AuthProvider>
          <AppDataProvider>
            <BrowserRouter>
              <Routes>
                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<Home />} />
                  <Route path="/how-it-works" element={<HowItWorks />} />
                  <Route path="/explore" element={<ExploreItems />} />
                  <Route path="/items/:id" element={<ItemDetails />} />
                  <Route path="/map" element={<CampusMap />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<NotFound />} />
                </Route>

                {/* Student Workspace Routes */}
                <Route path="/student" element={<StudentLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<StudentDashboard />} />
                  <Route path="explore" element={<ExploreItems embedded />} />
                  <Route path="report-lost" element={<ReportLostItem />} />
                  <Route path="reports" element={<MyLostReports />} />
                  <Route path="matches" element={<SuggestedMatches />} />
                  <Route path="claims" element={<MyClaims />} />
                  <Route path="map" element={<CampusMap embedded />} />
                  <Route path="notifications" element={<NotificationsView />} />
                  <Route path="profile" element={<Profile />} />
                </Route>

                {/* Desk Administrator Console Routes */}
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<Navigate to="dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboard />} />
                  <Route path="items" element={<AdminItems />} />
                  <Route path="add-item" element={<AdminItems defaultOpenAdd />} />
                  <Route path="matches" element={<SuggestedMatches adminView />} />
                  <Route path="claims" element={<AdminClaims />} />
                  <Route path="returned" element={<AdminItems filterReturnedOnly />} />
                  <Route path="analytics" element={<AdminAnalytics />} />
                  <Route path="map" element={<CampusMap embedded />} />
                  <Route path="notifications" element={<NotificationsView />} />
                  <Route path="settings" element={<Profile />} />
                </Route>
              </Routes>
              <ToastContainer />
              <CustomCursor />
            </BrowserRouter>
          </AppDataProvider>
        </AuthProvider>
      </ToastProvider>
    </ThemeProvider>
    </MotionConfig>
  );
}
