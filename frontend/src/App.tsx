import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { Login } from "./Pages/auth/Login"
import { AuthContextProvider } from "./Contexts/AuthContext"
import { Toaster } from "./components/ui/toast"
import AuthProtectedRoute from "./Protecteds/AuthProtectedRoute"
import PlatformDashboard from "./Pages/PlatformUsersPages/Dashboard"
import PlatformUser from "./Pages/PlatformUserPages/PlatformUser/PlatformUser"
import { PlatformUserContextProvider } from "./Contexts/PlatformUserContext.tsx/PlatformUserContext"
import Tenant from "./Pages/PlatformUserPages/PlatformUser/Tenant"
import CreateTenant from "./Pages/PlatformUserPages/PlatformUser/CreateTenant"
import Permission from "./Pages/PlatformUserPages/PlatformUser/Permission"
import Brand from "./Pages/PlatformUserPages/PlatformUser/Brand"
import ModelMaster from "./Pages/PlatformUserPages/PlatformUser/ModelMaster"
import VariantMaster from "./Pages/PlatformUserPages/PlatformUser/VariantMaster"
import Dashboard from "./Pages/TenantUserPages/Dashboard"
import Branch from "./Pages/TenantUserPages/Masters/Branch"
import Designation from "./Pages/TenantUserPages/Masters/Designation"
import Role from "./Pages/TenantUserPages/Masters/Role"
import Employee from "./Pages/TenantUserPages/Masters/Employee"
import { TenantContextProvider } from "./Contexts/Tenant/TenantContext"
import AssignPermission from "./Pages/TenantUserPages/Masters/AssignPermission"
import ServiceCategory from "./Pages/TenantUserPages/Masters/ServiceCategory"
import ServiceType from "./Pages/TenantUserPages/Masters/ServiceType"
import RepairOrder from "./Pages/TenantUserPages/Masters/RepairOrder"
import Labour from "./Pages/TenantUserPages/Masters/Labour"
import PartCategory from "./Pages/TenantUserPages/Masters/PartCategory"
import PartMaster from "./Pages/TenantUserPages/Masters/PartMaster"
import HSNMaster from "./Pages/TenantUserPages/Masters/HSNMaster"
import PartFitment from "./Pages/TenantUserPages/Masters/PartFitment"
import DealerBay from "./Pages/TenantUserPages/Masters/DealerBay"
import Bin from "./Pages/TenantUserPages/Masters/Bin/Bin"
import Storage from "./Pages/TenantUserPages/Masters/Storage/Storage"
import BranchPartMaster from "./Pages/TenantUserPages/Masters/BranchPartMaster/BranchPartMaster"
import Customer from "./Pages/TenantUserPages/Customer"
import CustomerCreate from "./Pages/TenantUserPages/CustomerCreate"
import Vehicle from "./Pages/TenantUserPages/Vehicle"
import VehicleCreate from "./Pages/TenantUserPages/VehicleCreate"
import JobCard from "./Pages/TenantUserPages/JobCard"
import JobCardCreate from "./Pages/TenantUserPages/JobCardCreate"
import JobCardAllocation from "./Pages/TenantUserPages/JobCardAllocation"
import ServiceQuotation from "./Pages/TenantUserPages/ServiceQuotation"
import ServiceQuotationCreate from "./Pages/TenantUserPages/ServiceQuotationCreate"
import ServiceQuotationView from "./Pages/TenantUserPages/ServiceQuotationView"
import ServiceAppointment from "./Pages/TenantUserPages/ServiceAppointment"
import ServiceAppointmentCreate from "./Pages/TenantUserPages/ServiceAppointmentCreate"
import MRN from "./Pages/TenantUserPages/MRN"
import MRNCreate from "./Pages/TenantUserPages/MRNCreate"
import MRNEdit from "./Pages/TenantUserPages/MRNEdit"
import AssignPermissionPage from "./Pages/TenantUserPages/Masters/AssignPermissionPage"


export function App() {
  return (
    <>
      <Toaster />
      <Router>
        <AuthContextProvider>
          <Routes>
            <Route path='/login' element={<Login />} />
            <Route path="/dashboard" element={<AuthProtectedRoute><PlatformDashboard /></AuthProtectedRoute>} />
            <Route path='/platform-users' element={<PlatformUserContextProvider><AuthProtectedRoute><PlatformUser /></AuthProtectedRoute></PlatformUserContextProvider>} />
            <Route path='/platform/tenant' element={<PlatformUserContextProvider><AuthProtectedRoute><Tenant /></AuthProtectedRoute></PlatformUserContextProvider>} />
            <Route path='/platform/tenant/create' element={<AuthProtectedRoute><CreateTenant /></AuthProtectedRoute>} />
            <Route path='/platform/permission' element={<PlatformUserContextProvider><AuthProtectedRoute><Permission /></AuthProtectedRoute></PlatformUserContextProvider>} />
            <Route path='/platform/brand' element={<AuthProtectedRoute><Brand /></AuthProtectedRoute>} />
            <Route path='/platform/model' element={<AuthProtectedRoute><ModelMaster /></AuthProtectedRoute>} />
            <Route path='/platform/variant' element={<AuthProtectedRoute><VariantMaster /></AuthProtectedRoute>} />
            <Route path='/tenant/:id/dashboard' element={<TenantContextProvider><AuthProtectedRoute><Dashboard /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/branch' element={<TenantContextProvider><AuthProtectedRoute><Branch /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/designation' element={<TenantContextProvider><AuthProtectedRoute><Designation /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/role' element={<TenantContextProvider><AuthProtectedRoute><Role /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/permission' element={<TenantContextProvider><AuthProtectedRoute><AssignPermission /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/employee' element={<TenantContextProvider><AuthProtectedRoute><Employee /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/assign/permission' element={<TenantContextProvider><AuthProtectedRoute><AssignPermissionPage /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/service-category' element={<TenantContextProvider><AuthProtectedRoute><ServiceCategory /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/service-type' element={<TenantContextProvider><AuthProtectedRoute><ServiceType /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/repair-order' element={<TenantContextProvider><AuthProtectedRoute><RepairOrder /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/labour' element={<TenantContextProvider><AuthProtectedRoute><Labour /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/part-category' element={<TenantContextProvider><AuthProtectedRoute><PartCategory /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/part-master' element={<TenantContextProvider><AuthProtectedRoute><PartMaster /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/hsn' element={<TenantContextProvider><AuthProtectedRoute><HSNMaster /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/part-fitment' element={<TenantContextProvider><AuthProtectedRoute><PartFitment /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/dealer-bay' element={<TenantContextProvider><AuthProtectedRoute><DealerBay /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/bin' element={<TenantContextProvider><AuthProtectedRoute><Bin /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/storage' element={<TenantContextProvider><AuthProtectedRoute><Storage /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/masters/branch-part-master' element={<TenantContextProvider><AuthProtectedRoute><BranchPartMaster /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/customer' element={<TenantContextProvider><AuthProtectedRoute><Customer /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/customer/create' element={<TenantContextProvider><AuthProtectedRoute><CustomerCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/vehicle' element={<TenantContextProvider><AuthProtectedRoute><Vehicle /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/vehicle/create' element={<TenantContextProvider><AuthProtectedRoute><VehicleCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/job-card' element={<TenantContextProvider><AuthProtectedRoute><JobCard /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/job-card/create' element={<TenantContextProvider><AuthProtectedRoute><JobCardCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/job-card/allocation' element={<TenantContextProvider><AuthProtectedRoute><JobCardAllocation /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/service-quotation' element={<TenantContextProvider><AuthProtectedRoute><ServiceQuotation /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/service-quotation/create' element={<TenantContextProvider><AuthProtectedRoute><ServiceQuotationCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/service-quotation/view/:quotationId' element={<TenantContextProvider><AuthProtectedRoute><ServiceQuotationView /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/service-appointment' element={<TenantContextProvider><AuthProtectedRoute><ServiceAppointment /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/service-appointment/create' element={<TenantContextProvider><AuthProtectedRoute><ServiceAppointmentCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/mrn' element={<TenantContextProvider><AuthProtectedRoute><MRN /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/mrn/create' element={<TenantContextProvider><AuthProtectedRoute><MRNCreate /></AuthProtectedRoute></TenantContextProvider>} />
            <Route path='/tenant/:id/mrn/edit/:mrnId' element={<TenantContextProvider><AuthProtectedRoute><MRNEdit /></AuthProtectedRoute></TenantContextProvider>} />
          </Routes>
        </AuthContextProvider>
      </Router>
    </>
  )
}

export default App
