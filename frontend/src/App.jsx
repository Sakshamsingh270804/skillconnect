import { Routes, Route, Link } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import Courses from "./pages/Courses";
import CourseDetail from "./pages/CourseDetail";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyEnrollments from "./pages/MyEnrollments";
import AdminCourses from "./pages/AdminCourses";

const Page = ({ children }) => <div className="mx-auto max-w-6xl px-4 py-10">{children}</div>;

export default function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<Courses />} />
          <Route path="/courses/:id" element={<Page><CourseDetail /></Page>} />
          <Route path="/login" element={<Page><Login /></Page>} />
          <Route path="/register" element={<Page><Register /></Page>} />
          <Route path="/my-enrollments" element={<Page><ProtectedRoute><MyEnrollments /></ProtectedRoute></Page>} />
          <Route path="/admin/courses" element={<Page><ProtectedRoute adminOnly><AdminCourses /></ProtectedRoute></Page>} />
          <Route path="*" element={<Page><p>Page not found. <Link className="text-brand underline" to="/">Back to courses</Link></p></Page>} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
