import { BrowserRouter } from 'react-router-dom';
import AuthContextProvider from './context/AuthContext';

export default function App() {
  return (
    <BrowserRouter>
      <AuthContextProvider>
        {/* هنا باقي الروابط والصفحات */}
      </AuthContextProvider>
    </BrowserRouter>
  );
}

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthContextProvider } from './context/AuthContext';
import Home from './Home/Home'; // أو './pages/Home/Home' لو ملف الهوم جوه pages
import Register from './pages/Auth/Register';
import Login from './pages/Auth/Login';
import ForgotPassword from './pages/Auth/ForgotPassword';
import VerifyCode from './pages/Auth/VerifyCode';
import ResetPassword from './pages/Auth/ResetPassword';
import ChangePassword from './pages/Auth/ChangePassword';
import UpdateUserData from './pages/Auth/UpdateUserData';

export default function App() {
  return (
    <AuthContextProvider>
      <BrowserRouter>
        <Toaster position="top-center" />
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/register" element={<Register />} />
          <Route path="/login" element={<Login />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />
          <Route path="/verify-code" element={<VerifyCode />} />
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/change-password" element={<ChangePassword />} />
          <Route path="/update-profile" element={<UpdateUserData />} />
          <Route path="/product/:id" element={<ProductDetails />} />
          <Route path="/brands" element={<Brands />} />
          <Route path="/brands/:id" element={<BrandDetails />} />  
        </Routes>
      </BrowserRouter>
    </AuthContextProvider>
  );
}