import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom"
import { Toaster } from "react-hot-toast"
import CoverPage from "./pages/CoverPage"
import MainPage from "./pages/MainPage"
import ConfirmPage from "./pages/ConfirmPage"
import BartenderPage from "./pages/BartenderPage"
import "./i18n"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<CoverPage />} />
        <Route path="/main" element={<MainPage />} />
        <Route path="/confirm" element={<ConfirmPage />} />
        <Route path="/bartender" element={<BartenderPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster
        position="top-center"
        toastOptions={{
          className: "!rounded-xl !text-sm !font-medium !shadow-lg",
          style: { whiteSpace: "pre-line" },
          duration: 2500,
        }}
      />
    </BrowserRouter>
  )
}
