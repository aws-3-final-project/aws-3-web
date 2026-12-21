import { createBrowserRouter, Navigate } from 'react-router'
import { PublicLayout } from '@/routes/layouts/PublicLayout'
import { HomePage } from '@/pages/public/HomePage'
import { HospitalSearchPage } from '@/pages/public/HospitalSearchPage'
import { HospitalDetailPage } from '@/pages/public/HospitalDetailPage'
import { PartnerApplyPage } from '@/pages/public/PartnerApplyPage'
import { SignupPage } from '@/pages/public/SignupPage'
import { LoginPage } from '@/pages/public/LoginPage'
import { ForbiddenPage, NotFoundPage } from '@/pages/public/ErrorPages'
import { RequireRole } from '@/routes/guards/RequireRole'
import { MyLayout } from '@/routes/layouts/MyLayout'
import { MyAppointmentsPage } from '@/pages/customer/MyAppointmentsPage'
import { BookingPage } from '@/pages/customer/BookingPage'
import { MyPetsPage } from '@/pages/customer/MyPetsPage'
import { PetFormPage } from '@/pages/customer/PetFormPage'
import { PetMedicalRecordsPage } from '@/pages/customer/PetMedicalRecordsPage'
import { MyProfilePage } from '@/pages/customer/MyProfilePage'
import { VetLayout } from '@/routes/layouts/VetLayout'
import { VetSchedulePage } from '@/pages/vet/VetSchedulePage'
import { VetPendingPage } from '@/pages/vet/VetPendingPage'
import { VetMedicalRecordPage } from '@/pages/vet/VetMedicalRecordPage'
import { HospitalLayout } from '@/routes/layouts/HospitalLayout'
import { HospitalAppointmentsPage } from '@/pages/hospital/HospitalAppointmentsPage'
import { HospitalVetsPage } from '@/pages/hospital/HospitalVetsPage'
import { HospitalVetFormPage } from '@/pages/hospital/HospitalVetFormPage'
import { HospitalProfilePage } from '@/pages/hospital/HospitalProfilePage'
import { AdminLayout } from '@/routes/layouts/AdminLayout'
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage'
import { AdminHospitalApplicationsPage } from '@/pages/admin/AdminHospitalApplicationsPage'
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage'
import { AdminTypesSpecialtiesPage } from '@/pages/admin/AdminTypesSpecialtiesPage'

// 역할별 묶음은 RequireRole로 감싼다.
export const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'hospitals', element: <HospitalSearchPage /> },
      { path: 'hospitals/:hospitalId', element: <HospitalDetailPage /> },
      { path: 'partner/apply', element: <PartnerApplyPage /> },
      { path: 'signup', element: <SignupPage /> },
      { path: 'login', element: <LoginPage /> },
      {
        path: 'my',
        element: <RequireRole roles={['CUSTOMER']} />,
        children: [{
          element: <MyLayout />,
          children: [
            { index: true, element: <Navigate to="appointments" replace /> },
            { path: 'appointments', element: <MyAppointmentsPage /> },
            { path: 'book', element: <BookingPage /> },
            { path: 'pets', element: <MyPetsPage /> },
            { path: 'pets/new', element: <PetFormPage /> },
            { path: 'pets/:petId/edit', element: <PetFormPage /> },
            { path: 'pets/:petId/medical-records', element: <PetMedicalRecordsPage /> },
            { path: 'profile', element: <MyProfilePage /> },
          ],
        }],
      },
      {
        path: 'vet',
        element: <RequireRole roles={['VET']} />,
        children: [{
          element: <VetLayout />,
          children: [
            { index: true, element: <Navigate to="schedule" replace /> },
            { path: 'schedule', element: <VetSchedulePage /> },
            { path: 'pending', element: <VetPendingPage /> },
            { path: 'appointments/:appointmentId/medical-record', element: <VetMedicalRecordPage /> },
          ],
        }],
      },
      {
        path: 'hospital',
        element: <RequireRole roles={['HOSPITAL_MANAGER']} />,
        children: [{
          element: <HospitalLayout />,
          children: [
            { index: true, element: <Navigate to="appointments" replace /> },
            { path: 'appointments', element: <HospitalAppointmentsPage /> },
            { path: 'vets', element: <HospitalVetsPage /> },
            { path: 'vets/new', element: <HospitalVetFormPage /> },
            { path: 'vets/:vetId/edit', element: <HospitalVetFormPage /> },
            { path: 'profile', element: <HospitalProfilePage /> },
          ],
        }],
      },
      {
        path: 'admin',
        element: <RequireRole roles={['ADMIN']} />,
        children: [{
          element: <AdminLayout />,
          children: [
            { index: true, element: <AdminDashboardPage /> },
            { path: 'hospital-applications', element: <AdminHospitalApplicationsPage /> },
            { path: 'users', element: <AdminUsersPage /> },
            { path: 'types-specialties', element: <AdminTypesSpecialtiesPage /> },
          ],
        }],
      },
      { path: '403', element: <ForbiddenPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
