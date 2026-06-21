import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import useAuthStore from '../store/authStore'

// Auth
import LoginPage from '../pages/auth/LoginPage'
import SignupPage from '../pages/auth/SignupPage'
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage'

// Customer
import HomePage from '../pages/customer/HomePage'
import ShopPage from '../pages/customer/ShopPage'
import CategoriesPage from '../pages/customer/CategoriesPage'
import CartPage from '../pages/customer/CartPage'
import CheckoutPage from '../pages/customer/CheckoutPage'
import MyOrdersPage from '../pages/customer/MyOrdersPage'
import ProductDetailPage from '../pages/customer/ProductDetailPage'
import DesignerSetupPage from '../pages/customer/DesignerSetupPage'
import DesignerScanningPage from '../pages/customer/DesignerScanningPage'
import DesignerCompletePage from '../pages/customer/DesignerCompletePage'
import DesignerCanvasPage from '../pages/customer/DesignerCanvasPage'
import MyDesignsPage from '../pages/customer/MyDesignsPage'

// Staff
import StaffInventoryPage from '../pages/staff/InventoryPage'
import CRMPage from '../pages/staff/CRMPage'
import OrdersPage from '../pages/staff/OrdersPage'
import ApprovalsPage from '../pages/staff/ApprovalsPage'
import TransactionRecordPage from '../pages/staff/TransactionRecordPage'

// Admin
import DashboardPage from '../pages/admin/DashboardPage'
import AdminInventoryPage from '../pages/admin/InventoryPage'
import AccountManagementPage from '../pages/admin/AccountManagementPage'
import DailyAuditPage from '../pages/admin/DailyAuditPage'
import TransactionHistoryPage from '../pages/admin/TransactionHistoryPage'

function ProtectedRoute({ children, allowedRole }) {
  const { isAuthenticated, user } = useAuthStore()
  const normalizedRole = user?.role === 'user' ? 'customer' : user?.role
  if (!isAuthenticated) return <Navigate to='/login' />
  if (allowedRole && normalizedRole !== allowedRole) return <Navigate to='/login' />
  return children
}

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path='/' element={<Navigate to='/login' replace />} />
        <Route path='/login' element={<LoginPage defaultTab='customer' />} />
        <Route path='/login/customer' element={<LoginPage defaultTab='customer' />} />
        <Route path='/login/staff' element={<LoginPage defaultTab='staff' />} />
        <Route path='/login/admin' element={<LoginPage defaultTab='admin' />} />
        <Route path='/signup' element={<SignupPage />} />
        <Route path='/forgot-password' element={<ForgotPasswordPage />} />

        {/* Customer Routes */}
        <Route path='/home' element={<ProtectedRoute allowedRole='customer'><HomePage /></ProtectedRoute>} />
        <Route path='/shop' element={<ProtectedRoute allowedRole='customer'><ShopPage /></ProtectedRoute>} />
        <Route path='/shop/:id' element={<ProtectedRoute allowedRole='customer'><ProductDetailPage /></ProtectedRoute>} />
        <Route path='/categories' element={<ProtectedRoute allowedRole='customer'><CategoriesPage /></ProtectedRoute>} />
        <Route path='/cart' element={<ProtectedRoute allowedRole='customer'><CartPage /></ProtectedRoute>} />
        <Route path='/checkout' element={<ProtectedRoute allowedRole='customer'><CheckoutPage /></ProtectedRoute>} />
        <Route path='/my-orders' element={<ProtectedRoute allowedRole='customer'><MyOrdersPage /></ProtectedRoute>} />
        <Route path='/designer' element={<ProtectedRoute allowedRole='customer'><DesignerSetupPage /></ProtectedRoute>} />
        <Route path='/designer/scanning' element={<ProtectedRoute allowedRole='customer'><DesignerScanningPage /></ProtectedRoute>} />
        <Route path='/designer/complete' element={<ProtectedRoute allowedRole='customer'><DesignerCompletePage /></ProtectedRoute>} />
        <Route path='/designer/canvas' element={<ProtectedRoute allowedRole='customer'><DesignerCanvasPage /></ProtectedRoute>} />
        <Route path='/my-designs' element={<ProtectedRoute allowedRole='customer'><MyDesignsPage /></ProtectedRoute>} />

        {/* Staff Routes */}
        <Route path='/staff/inventory' element={<ProtectedRoute allowedRole='staff'><StaffInventoryPage /></ProtectedRoute>} />
        <Route path='/staff/crm' element={<ProtectedRoute allowedRole='staff'><CRMPage /></ProtectedRoute>} />
        <Route path='/staff/orders' element={<ProtectedRoute allowedRole='staff'><OrdersPage /></ProtectedRoute>} />
        <Route path='/staff/approvals' element={<ProtectedRoute allowedRole='staff'><ApprovalsPage /></ProtectedRoute>} />
        <Route path='/staff/transactions' element={<ProtectedRoute allowedRole='staff'><TransactionRecordPage /></ProtectedRoute>} />

        {/* Admin Routes */}
        <Route path='/admin/dashboard' element={<ProtectedRoute allowedRole='admin'><DashboardPage /></ProtectedRoute>} />
        <Route path='/admin/inventory' element={<ProtectedRoute allowedRole='admin'><AdminInventoryPage /></ProtectedRoute>} />
        <Route path='/admin/accounts' element={<ProtectedRoute allowedRole='admin'><AccountManagementPage /></ProtectedRoute>} />
        <Route path='/admin/audit' element={<ProtectedRoute allowedRole='admin'><DailyAuditPage /></ProtectedRoute>} />
        <Route path='/admin/transactions' element={<ProtectedRoute allowedRole='admin'><TransactionHistoryPage /></ProtectedRoute>} />
      </Routes>
    </BrowserRouter>
  )
}

export default AppRouter
