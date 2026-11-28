import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import api from "./services/api";
import { MainLayout } from "./components/common/MainLayout";
import Home from "./pages/Home";
import { CourseDetailPage, CoursesPage } from "./components/courses/CoursePages";
import { AdmissionPage, ContactPage } from "./components/admissions/Forms";
import { LoginPage } from "./pages/Login";
import { Dashboard, Protected, StudentPortal } from "./components/dashboard/Workspace";
import About from "./pages/About";
import Bakery from "./pages/Bakery";
import Cafe from "./pages/Cafe";
import Trainers from "./pages/Trainers";
import Gallery from "./pages/Gallery";
import Facilities from "./pages/Facilities";

export function useSession() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(
    Boolean(localStorage.getItem("mirror_access")),
  );
  useEffect(() => {
    const logout = () => {
      setUser(null);
      setLoading(false);
    };
    window.addEventListener("mirror:logout", logout);
    if (localStorage.getItem("mirror_access"))
      api
        .get("/auth/me/")
        .then(({ data }) => setUser(data))
        .catch(logout)
        .finally(() => setLoading(false));
    return () => window.removeEventListener("mirror:logout", logout);
  }, []);
  const signOut = () => {
    localStorage.removeItem("mirror_access");
    localStorage.removeItem("mirror_refresh");
    setUser(null);
  };
  return { user, setUser, loading, signOut };
}

export function App() {
  const session = useSession();
  return (
    <Routes>
      <Route element={<MainLayout user={session.user} />}>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/courses" element={<CoursesPage />} />
        <Route path="/courses/:courseId" element={<CourseDetailPage />} />
        <Route path="/bakery-training" element={<Bakery />} />
        <Route path="/cafe-training" element={<Cafe />} />
        <Route path="/trainers" element={<Trainers />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/facilities" element={<Facilities />} />
        <Route path="/admission" element={<AdmissionPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route
          path="/login"
          element={<LoginPage onLogin={session.setUser} />}
        />
      </Route>
      <Route
        path="/dashboard/*"
        element={
          <Protected loading={session.loading} user={session.user}>
            <Dashboard user={session.user} signOut={session.signOut} />
          </Protected>
        }
      />
      <Route
        path="/portal"
        element={
          <Protected loading={session.loading} user={session.user}>
            <StudentPortal user={session.user} signOut={session.signOut} />
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
