import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { RouterProvider } from 'react-router-dom'
import router from './router/router.jsx'
import { ContextProvider } from './contexts/ContextProvider.jsx'
import { Toaster } from 'react-hot-toast'
import { HelmetProvider } from 'react-helmet-async'
import { SettingsProvider } from './contexts/SettingsContext.jsx'
import { ThemeProvider } from './contexts/ThemeContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ThemeProvider>
      <ContextProvider>
        <HelmetProvider>
          <RouterProvider router={router} />
        </HelmetProvider>
        <Toaster position='top-right' />
      </ContextProvider>
    </ThemeProvider>
  </StrictMode>,
)
