import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import CompressPage from './pages/CompressPage';
import ConvertPage from './pages/ConvertPage';
import CropPage from './pages/CropPage';
import WatermarkPage from './pages/WatermarkPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Navigate to="/compress" replace />} />
          <Route path="/compress" element={<CompressPage />} />
          <Route path="/convert" element={<ConvertPage />} />
          <Route path="/crop" element={<CropPage />} />
          <Route path="/watermark" element={<WatermarkPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
