
import React from 'react';
// FIX: Updated imports for react-router-dom v6 compatibility.
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import MainLayout from './components/layout/MainLayout';
import Dashboard from './components/pages/Dashboard';
import Lessons from './components/pages/Lessons';
import Dialogs from './components/pages/Dialogs';
import AIChat from './components/pages/AIChat';
import Vocabulary from './components/pages/Vocabulary';
import Review from './components/pages/Review';
import Typing from './components/pages/Typing';
import LessonPreview from './components/pages/LessonPreview';
import LessonPractice from './components/pages/LessonPractice';
import VocabularyDetail from './components/pages/VocabularyDetail';
import DialogDetail from './components/pages/DialogDetail';
import ReviewSession from './components/pages/ReviewSession';
import Practice from './components/pages/Practice';
import Profile from './components/pages/Profile';
import Library from './components/pages/Library';
import { useResponsive } from './hooks/useResponsive';
import TestPracticeTypes from './components/pages/TestPracticeTypes';
import PracticeTypeSession from './components/pages/PracticeTypeSession';

const HomeRedirect: React.FC = () => {
    const { isMobile } = useResponsive();
    // FIX: Replaced v5 <Redirect> with v6 <Navigate>.
    return isMobile ? <Navigate to="/lessons" replace /> : <Navigate to="/dashboard" replace />;
}

const App: React.FC = () => {
  React.useEffect(() => {
    try {
      // Initialize default sound settings if they don't exist in localStorage.
      // 9 = "Success", 5 = "Wobble".
      if (localStorage.getItem('correctSoundIndex') === null) {
        localStorage.setItem('correctSoundIndex', '9');
      }
      if (localStorage.getItem('incorrectSoundIndex') === null) {
        localStorage.setItem('incorrectSoundIndex', '5');
      }
    } catch (error) {
      console.error("Could not initialize sound settings in localStorage", error);
    }
  }, []); // Run only once on app startup.

  return (
    <HashRouter>
      <MainLayout>
        {/* FIX: Replaced v5 <Switch> with v6 <Routes>. */}
        <Routes>
          {/* FIX: Updated <Route> syntax from children to `element` prop for v6. */}
          <Route path="/" element={<HomeRedirect />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/lessons" element={<Lessons />} />
          <Route path="/lessons/:lessonId" element={<LessonPreview />} />
          <Route path="/lessons/:lessonId/practice/:practiceSessionIndex" element={<LessonPractice />} />
          <Route path="/dialogs" element={<Dialogs />} />
          <Route path="/dialogs/:dialogId" element={<DialogDetail />} />
          <Route path="/ai-chat" element={<AIChat />} />
          <Route path="/vocabulary" element={<Vocabulary />} />
          <Route path="/vocabulary/:setId" element={<VocabularyDetail />} />
          <Route path="/review" element={<Review />} />
          <Route path="/review/session" element={<ReviewSession />} />
          <Route path="/typing" element={<Typing />} />
          <Route path="/practice" element={<Practice />} />
          <Route path="/practice/test-types" element={<TestPracticeTypes />} />
          <Route path="/practice/test-types/:type" element={<PracticeTypeSession />} />
          <Route path="/library" element={<Library />} />
          <Route path="/profile" element={<Profile />} />
        </Routes>
      </MainLayout>
    </HashRouter>
  );
};

export default App;
