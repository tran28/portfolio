import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ScrollToTop } from './components/ScrollToTop';
import { InkPressureFilter } from './components/PooledInk';
import { Contact } from './features/Contact';
import { HomePage } from './pages/HomePage';
import { DesignPage } from './pages/DesignPage';

export default function App() {
  return (
    <BrowserRouter>
      <InkPressureFilter />
      <ScrollToTop />
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Routes>
        <Route
          path="/design"
          element={
            <>
              <main id="content" tabIndex={-1}>
                <DesignPage />
              </main>
              <Contact />
            </>
          }
        />
        <Route path="*" element={<HomePage />} />
      </Routes>
    </BrowserRouter>
  );
}
