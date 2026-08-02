import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ToastProvider } from './context/ToastContext'
import Toast from './components/common/Toast'
import ProtectedRoute from './components/common/ProtectedRoute'

// Layouts
import MainLayout from './layouts/MainLayout'
import AuthLayout from './layouts/AuthLayout'

// Auth Pages
import LoginPage from './pages/auth/LoginPage'
import RegisterPage from './pages/auth/RegisterPage'
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage'
import ProfilePage from './pages/auth/ProfilePage'

// Dashboard
import DashboardPage from './pages/dashboard/DashboardPage'

// Dataset Pages
import DatasetListPage from './pages/datasets/DatasetListPage'
import DatasetUploadPage from './pages/datasets/DatasetUploadPage'
import DatasetDetailsPage from './pages/datasets/DatasetDetailsPage'
import DatasetHistoryPage from './pages/datasets/DatasetHistoryPage'

// Data Engineering Pages
import ValidationPage from './pages/dataEngineering/ValidationPage'
import CleaningPage from './pages/dataEngineering/CleaningPage'
import MissingValuesPage from './pages/dataEngineering/MissingValuesPage'
import DuplicatesPage from './pages/dataEngineering/DuplicatesPage'
import ReadinessPage from './pages/dataEngineering/ReadinessPage'
import StatisticsPage from './pages/dataEngineering/StatisticsPage'

// Settings & Other
import SettingsPage from './pages/settings/SettingsPage'
import NotFoundPage from './pages/NotFoundPage'

// Analysis & AI Pages
import AnalysisCreationPage from './pages/datasets/AnalysisCreationPage'
import SchemaMapperPage from './pages/ai/SchemaMapperPage'
import SelfHealingPage from './pages/ai/SelfHealingPage'
import ModelSelectorPage from './pages/ai/ModelSelectorPage'
import DriftDetectorPage from './pages/ai/DriftDetectorPage'

// ML Pages
import AnalyticsPage from './pages/ml/AnalyticsPage'
import FeatureEngineeringPage from './pages/ml/FeatureEngineeringPage'
import SegmentationPage from './pages/ml/SegmentationPage'
import PredictionPage from './pages/ml/PredictionPage'
import RiskScorePage from './pages/ml/RiskScorePage'
import ModelEvaluationPage from './pages/ml/ModelEvaluationPage'

function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <Toast />
        <Routes>
          {/* Public Auth Routes */}
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          </Route>

          {/* Protected Routes */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/settings" element={<SettingsPage />} />
            
            {/* Dataset Routes */}
            <Route path="/datasets" element={<DatasetListPage />} />
            <Route path="/analysis/create" element={<AnalysisCreationPage />} />
            <Route path="/datasets/upload" element={<DatasetUploadPage />} />
            <Route path="/datasets/history" element={<DatasetHistoryPage />} />
            <Route path="/datasets/:id" element={<DatasetDetailsPage />} />

            {/* Data Engineering Routes */}
            <Route path="/data-engineering/validation" element={<ValidationPage />} />
            <Route path="/data-engineering/cleaning" element={<CleaningPage />} />
            <Route path="/data-engineering/missing-values" element={<MissingValuesPage />} />
            <Route path="/data-engineering/duplicates" element={<DuplicatesPage />} />
            <Route path="/data-engineering/readiness" element={<ReadinessPage />} />
            <Route path="/data-engineering/statistics" element={<StatisticsPage />} />
            
            {/* AI Intelligence Routes */}
            <Route path="/ai/schema-mapper" element={<SchemaMapperPage />} />
            <Route path="/ai/self-healing" element={<SelfHealingPage />} />
            <Route path="/ai/model-selector" element={<ModelSelectorPage />} />
            <Route path="/ai/drift-detector" element={<DriftDetectorPage />} />

            {/* Machine Learning Routes */}
            <Route path="/ml/analytics" element={<AnalyticsPage />} />
            <Route path="/ml/feature-engineering" element={<FeatureEngineeringPage />} />
            <Route path="/ml/segmentation" element={<SegmentationPage />} />
            <Route path="/ml/prediction" element={<PredictionPage />} />
            <Route path="/ml/risk-score" element={<RiskScorePage />} />
            <Route path="/ml/evaluation" element={<ModelEvaluationPage />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </AuthProvider>
    </ToastProvider>
  )
}

export default App
