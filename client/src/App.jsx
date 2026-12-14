
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from './components/PublicLayout.jsx';
import { RequirePermission, RequireStaff } from './components/RequireStaff.jsx';

const Home = lazy(() => import('./pages/public/Home.jsx'));
const About = lazy(() => import('./pages/public/About.jsx'));
const Projects = lazy(() => import('./pages/public/Projects.jsx'));
const ProjectDetail = lazy(() => import('./pages/public/ProjectDetail.jsx'));
const Contact = lazy(() => import('./pages/public/Contact.jsx'));
const NotFound = lazy(() => import('./pages/public/NotFound.jsx'));
const Services = lazy(() => import('./pages/public/Services.jsx'));
const Login = lazy(() => import('./pages/admin/Login.jsx'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'));
const Dashboard = lazy(() => import('./pages/admin/Dashboard.jsx'));
const ProfileEditor = lazy(() => import('./pages/admin/ProfileEditor.jsx'));
const ResumeEditor = lazy(() => import('./pages/admin/ResumeEditor.jsx'));
const ProjectsList = lazy(() => import('./pages/admin/ProjectsList.jsx'));
const ProjectEditor = lazy(() => import('./pages/admin/ProjectEditor.jsx'));
const Messages = lazy(() => import('./pages/admin/Messages.jsx'));
const Users = lazy(() => import('./pages/admin/Users.jsx'));
const Account = lazy(() => import('./pages/admin/Account.jsx'));
const BrandPartners = lazy(() => import('./pages/admin/BrandPartners.jsx'));
const ServicesManager = lazy(() => import('./pages/admin/ServicesManager.jsx'));

function RouteLoading() {
  return (
    <div className="grid min-h-[45vh] place-items-center bg-bg px-5 text-sm text-muted" role="status">
      Loading…
    </div>
  );
}

export default function App() {
  return (
    <Suspense fallback={<RouteLoading />}>
    <Routes>
      {/* Public website */}
      <Route element={<PublicLayout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="contact" element={<Contact />} />
        <Route path="services" element={<Services />} />
        <Route path="home" element={<Navigate to="/" replace />} />
        <Route path="*" element={<NotFound />} />
      </Route>

      {/* Admin dashboard */}
      <Route path="admin/login" element={<Login />} />

      <Route
        path="admin"
        element={
          <RequireStaff>
            <AdminLayout />
          </RequireStaff>
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="profile" element={<ProfileEditor />} />
        <Route path="resume" element={<ResumeEditor />} />
        <Route path="projects" element={<ProjectsList />} />
        <Route path="projects/new" element={<ProjectEditor />} />
        <Route path="services" element={<RequirePermission permission="manageContent"><ServicesManager /></RequirePermission>} />
        <Route path="projects/:id/edit" element={<ProjectEditor />} />

        <Route
          path="brand-partners"
          element={
            <RequirePermission permission="manageContent">
              <BrandPartners />
            </RequirePermission>
          }
        />

        <Route
          path="messages"
          element={
            <RequirePermission permission="manageMessages">
              <Messages />
            </RequirePermission>
          }
        />

        <Route
          path="users"
          element={
            <RequirePermission permission="manageUsers">
              <Users />
            </RequirePermission>
          }
        />

        <Route path="account" element={<Account />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
    </Suspense>
  );
}
