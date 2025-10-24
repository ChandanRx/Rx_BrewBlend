import Footer from './components/Footer';
import Navbar from './components/Navbar';
import { Outlet, useLocation } from 'react-router-dom';
import 'react-toastify/dist/ReactToastify.css';
import ScrollToTop from './components/ScrollTop';
import { Toaster } from 'sonner';

const App = () => {
  const location = useLocation();

  const hideLayoutRoutes = [, '/auth']; // you might want to fix this line (see note below)
  const shouldHideLayout = hideLayoutRoutes.includes(location.pathname);

  return (
    <>
      {!shouldHideLayout && <Navbar />}
      <ScrollToTop />
      <Outlet />
      {!shouldHideLayout && <Footer />}

      {/* 🔥 Toastify Container with BrewBlend Gray/Dark Theme */}
      <Toaster
        position="bottom-right"
        theme="light"
        toastOptions={{
          duration: 2000,
          style: {
            background: 'white',
            color: '#222',
            borderRadius:"1px",
            width:"17vw",
            height:"40px",
            fontSize: '15px',
            padding: '10px 16px',
            boxShadow: '0 4px 10px rgba(0,0,0,0.25)',
          },
          className: 'font-medium text-black',
        }}
        visibleToasts={3}
      />
    </>
  );
};

export default App;
