import { Router } from "express";
import { authenticate, requireTenantUser } from "../../middlewares/authMiddleware/loginMiddelware";
import { activateTenantBranch, createBranch, createBranchWithExcel, deactivateTenantBranch, getTenantBranchById, getTenantBranchList, updatedBranch } from "../../controllers/tenants/tenantSectionController";
import { activateTenantDesignation, createEmployeeDesignation, createEmployeeDesignationWithExcel, deactivateTenantDesignation, getAllEmployeeDesignation, getEmployeeDesignationDetails, mechanicAssign, mechanicUnassign, updateDesignation } from "../../controllers/tenants/employeeDesignationController";
import { activateTenantRole, assigningPermissionToRole, createRole, deactivateTenantRole, getAllTenantRole, getRoleDetails, updateRole, updatePermissionToRole, getListOfPermissionToRole, getDetailsPermissionToRole } from "../../controllers/tenants/roleAndPermissionController";
import { activateEmployee, createEmployee, deactivateEmployee, getListOfTenantEmployee, getTenantEmployeeDetails, updateEmployeeDetails } from "../../controllers/tenants/employeeManagementController";
import { activateServiceCategory, activateServiceType, createServiceCategory, createServiceType, deactivateServiceCategory, deactivateServiceType, getListOfServiceCategory, getListOfServiceType, getListOfServiceTypeAccordingServiceCategory, getServiceCategoryDetails, getServiceTypeDetails, updateServiceCategory, updateServiceType } from "../../controllers/tenants/Services/serviceController";
import { activateRepairOrder, createRepairOrder, deactivateRepairOrder, getListOfRepairOrder, getRepairOrderDetails, updateRepairOrder } from "../../controllers/tenants/repairOrderController";

import { activateCustomer, createCustomer, deactivateCustomer, findCustomer, getCustomerDetails, getCustomerList, updateCustomer } from "../../controllers/tenants/customerManagementController";
import { activateVehicle, createVehicle, deactivateVehicle, getListOfVehicle, getVehicleDetails, updateVehicle } from "../../controllers/tenants/vehicalManagementController";
import { closeJobCard, createJobCard, getJobcardDetails, getListOfJobCard, updateJobCard } from "../../controllers/tenants/jobCardManagement";
import { activateLabours, createLabours, createLabourWithExcel, deactivateLabours, getLaboursDetails, getListOfLabours, updateLabours } from "../../controllers/tenants/labourMasterManagement";
import { activateBay, createBay, deactivateBay, getBayDetails, getListOfBay, updateBay } from "../../controllers/tenants/bayMasterManagementController";
import { allocateJobCard, getAllocatedJobCardDetails, getListOfAllocatedJobCards, updateAllocatedJobCard } from "../../controllers/tenants/jobCardAllocationController";
import { activateHSN, createHSN, deactivateHSN, getHSNDetails, getListOfHSN, insertHSNExcelData, updateHSN } from "../../controllers/tenants/hsnMasterController";
import { activatePartCategory, addPartCategory, createPartCategories, deactivatePartCategory, getListOfPartCategories, getPartCategoryDetails, updatePartCategory } from "../../controllers/tenants/Parts/partCategoryManagementController";
import { activatePart, addPartMaster, addPartsAndFitmentUsingExcel, deactivatePart, getListOfParts, getPartDetails, updatePartMaster } from "../../controllers/tenants/Parts/partMasterManagementController";
import { getListOfPartFitment, getPartFitmentDetails, updatePartFitment } from "../../controllers/tenants/Parts/partFitmentManagementController";

import { createQuotation, getListOfServiceQuotation, getServiceQuotationDetails, searchedServiceQuotation, updateQuotation } from "../../controllers/tenants/ServiceQuotationAndAppointment/serviceQuotaionManagement";
import { cancleAppointment, createAppointment, getListOfServiceAppointment, getServiceAppointmentDetails, updateAppointment } from "../../controllers/tenants/ServiceQuotationAndAppointment/serviceAppointmentManagement";
import { activateStore, createStores, deactivateStore, getListOfStores, getStoreDetails, updateStoreDetails } from "../../controllers/tenants/storeMasterManagementController";
import { createBinsInStore, getListOfBinsAccordingToStore, updateBinDetails } from "../../controllers/tenants/binMasterManagementController";
import { addBranchPartMaster, getDetailsOfBranchPartMaster, getListOfBranchPartMaster, searchedBranchParts, updateBranchPartMaster } from "../../controllers/tenants/Parts/branchPartMasterManagementController";
import { createMRN, getListOfMRNS, updateMRN } from "../../controllers/tenants/mrnManagementController";
import { getListOfPermissions } from "../../controllers/platformUser/platformUserControllers";
import { getListOfBrands } from "../../controllers/platformUser/brandMasterController";
import { getListOfModels } from "../../controllers/platformUser/modelMasterController";
import { getListOfVariants } from "../../controllers/platformUser/vehicleVariantController";

const tenantRoute = Router();

// Shared catalogs are read-only for tenant users. These aliases keep requests
// under the tenant cookie path while platform write routes remain unchanged.
tenantRoute.get('/global/permission/get/all', authenticate, requireTenantUser, getListOfPermissions)
tenantRoute.get('/global/brand/get/all', authenticate, requireTenantUser, getListOfBrands)
tenantRoute.get('/global/vehicle/model/get/all', authenticate, requireTenantUser, getListOfModels)
tenantRoute.get('/global/vehicle/variant/get/all', authenticate, requireTenantUser, getListOfVariants)

//Branch Management routes
tenantRoute.post('/branch/create', authenticate, requireTenantUser, createBranch)
tenantRoute.get('/branch/get/all', authenticate, requireTenantUser, getTenantBranchList)
tenantRoute.put('/branch/:branchId/update', authenticate, requireTenantUser, updatedBranch)
tenantRoute.patch('/branch/:branchId/deactivate', authenticate, requireTenantUser, deactivateTenantBranch)
tenantRoute.patch('/branch/:branchId/activate', authenticate, requireTenantUser, activateTenantBranch)
tenantRoute.get('/branch/get/:branchId', authenticate, requireTenantUser, getTenantBranchById)
tenantRoute.post('/branch/file/upload', authenticate, requireTenantUser, createBranchWithExcel)


//Employee Designation Routes
tenantRoute.post('/designation/create', authenticate, requireTenantUser, createEmployeeDesignation)
tenantRoute.get('/designation/get/all', authenticate, requireTenantUser, getAllEmployeeDesignation)
tenantRoute.get('/designation/get/:designationId', authenticate, requireTenantUser, getEmployeeDesignationDetails)
tenantRoute.put('/designation/:designationId/update', authenticate, requireTenantUser, updateDesignation)
tenantRoute.patch('/designation/:designationId/mechanic/assign', authenticate, requireTenantUser, mechanicAssign)
tenantRoute.patch('/designation/:designationId/mechanic/unassign', authenticate, requireTenantUser, mechanicUnassign)
tenantRoute.patch('/designation/:designationId/activate', authenticate, requireTenantUser, activateTenantDesignation)
tenantRoute.patch('/designation/:designationId/deactivate', authenticate, requireTenantUser, deactivateTenantDesignation)
tenantRoute.post('/designation/file/upload', authenticate, requireTenantUser, createEmployeeDesignationWithExcel)

//Role Routes
tenantRoute.post('/role/create', authenticate, requireTenantUser, createRole)
tenantRoute.get('/role/get/all', authenticate, requireTenantUser, getAllTenantRole)
tenantRoute.get('/role/get/:roleId', authenticate, requireTenantUser, getRoleDetails)
tenantRoute.put('/role/:roleId/update', authenticate, requireTenantUser, updateRole)
tenantRoute.patch('/role/:roleId/deactivate', authenticate, requireTenantUser, deactivateTenantRole)
tenantRoute.patch('/role/:roleId/activate', authenticate, requireTenantUser, activateTenantRole)


//Role permission mapping route
tenantRoute.post('/role/permission/assign', authenticate, requireTenantUser, assigningPermissionToRole)
tenantRoute.put('/role/permission/:rolePermissionId/update', authenticate, requireTenantUser, updatePermissionToRole)
tenantRoute.get('/role/permission/get/all', authenticate, requireTenantUser, getListOfPermissionToRole)
tenantRoute.get('/role/permission/get/:rolePermissionId', authenticate, requireTenantUser, getDetailsPermissionToRole)

//Employee Management
tenantRoute.post('/employee/new/create', authenticate, requireTenantUser, createEmployee)
tenantRoute.put('/employee/:employeeId/update', authenticate, requireTenantUser, updateEmployeeDetails)
tenantRoute.get('/employee/get/all', authenticate, requireTenantUser, getListOfTenantEmployee)
tenantRoute.get('/employee/get/:employeeId', authenticate, requireTenantUser, getTenantEmployeeDetails)
tenantRoute.patch('/employee/:employeeId/deactivate', authenticate, requireTenantUser, deactivateEmployee)
tenantRoute.patch('/employee/:employeeId/activate', authenticate, requireTenantUser, activateEmployee)


//Service Category
tenantRoute.post('/service/category/create', authenticate, requireTenantUser, createServiceCategory)
tenantRoute.put('/service/category/:serviceCategoryId/update', authenticate, requireTenantUser, updateServiceCategory)
tenantRoute.patch('/service/category/:serviceCategoryId/deactivate', authenticate, requireTenantUser, deactivateServiceCategory)
tenantRoute.patch('/service/category/:serviceCategoryId/activate', authenticate, requireTenantUser, activateServiceCategory)
tenantRoute.get('/service/category/get/all', authenticate, requireTenantUser, getListOfServiceCategory)
tenantRoute.get('/service/category/get/:serviceCategoryId', authenticate, requireTenantUser, getServiceCategoryDetails)


//Service Type
tenantRoute.post('/service/type/create', authenticate, requireTenantUser, createServiceType)
tenantRoute.put('/service/type/:serviceTypeId/update', authenticate, requireTenantUser, updateServiceType)
tenantRoute.get('/service/type/get/all', authenticate, requireTenantUser, getListOfServiceType)
tenantRoute.get('/service/type/get/:serviceTypeId', authenticate, requireTenantUser, getServiceTypeDetails)
tenantRoute.patch('/service/type/:serviceTypeId/deactivate', authenticate, requireTenantUser, deactivateServiceType)
tenantRoute.patch('/service/type/:serviceTypeId/activate', authenticate, requireTenantUser, activateServiceType)
tenantRoute.get('/service/category/type/get/:categoryId', authenticate, requireTenantUser, getListOfServiceTypeAccordingServiceCategory)

//Repair Order
tenantRoute.post('/repairorder/create', authenticate, requireTenantUser, createRepairOrder)
tenantRoute.put('/repairorder/:repairOrderId/update', authenticate, requireTenantUser, updateRepairOrder)
tenantRoute.get('/repairorder/get/all', authenticate, requireTenantUser, getListOfRepairOrder)
tenantRoute.get('/repairorder/get/:repairOrderId', authenticate, requireTenantUser, getRepairOrderDetails)
tenantRoute.patch('/repairorder/:repairOrderId/deactivate', authenticate, requireTenantUser, deactivateRepairOrder)
tenantRoute.patch('/repairorder/:repairOrderId/activate', authenticate, requireTenantUser, activateRepairOrder)


//Cutomer Management
tenantRoute.post('/customer/create', authenticate, requireTenantUser, createCustomer)
tenantRoute.put('/customer/:custId/update', authenticate, requireTenantUser, updateCustomer)
tenantRoute.get('/customer/get/all', authenticate, requireTenantUser, getCustomerList)
tenantRoute.get('/customer/get/:custId', authenticate, requireTenantUser, getCustomerDetails)
tenantRoute.patch('/customer/:custId/deactivate', authenticate, requireTenantUser, deactivateCustomer)
tenantRoute.patch('/customer/:custId/activate', authenticate, requireTenantUser, activateCustomer)
tenantRoute.get('/customer/find', authenticate, requireTenantUser, findCustomer)


//Vehicle Management
tenantRoute.post('/vehicle/create', authenticate, requireTenantUser, createVehicle)
tenantRoute.put('/vehicle/:vehicleId/update', authenticate, requireTenantUser, updateVehicle)
tenantRoute.get('/vehicle/get/all', authenticate, requireTenantUser, getListOfVehicle)
tenantRoute.get('/vehicle/get/:vehicleId', authenticate, requireTenantUser, getVehicleDetails)
tenantRoute.patch('/vehicle/:vehicleId/deactivate', authenticate, requireTenantUser, deactivateVehicle)
tenantRoute.patch('/vehicle/:vehicleId/activate', authenticate, requireTenantUser, activateVehicle)


//Labour Master Management
tenantRoute.post('/labour/create', authenticate, requireTenantUser, createLabours)
tenantRoute.put('/labour/:labourId/update', authenticate, requireTenantUser, updateLabours)
tenantRoute.get('/labour/get/all', authenticate, requireTenantUser, getListOfLabours)
tenantRoute.get('/labour/get/:labourId', authenticate, requireTenantUser, getLaboursDetails)
tenantRoute.patch('/labour/:labourId/deactivate', authenticate, requireTenantUser, deactivateLabours)
tenantRoute.patch('/labour/:labourId/activate', authenticate, requireTenantUser, activateLabours)
tenantRoute.post('/labour/file/upload', authenticate, requireTenantUser, createLabourWithExcel)


//Jobcard Management
tenantRoute.post('/jobcard/create', authenticate, requireTenantUser, createJobCard)
tenantRoute.put('/jobcard/:jobCardId/update', authenticate, requireTenantUser, updateJobCard)
tenantRoute.get('/jobcard/get/all', authenticate, requireTenantUser, getListOfJobCard)
tenantRoute.get('/jobcard/get/:jobCardId', authenticate, requireTenantUser, getJobcardDetails)
tenantRoute.patch('/jobcard/:jobCardId/close', authenticate, requireTenantUser, closeJobCard)


//Dealer Bay Management
tenantRoute.post('/bay/create', authenticate, requireTenantUser, createBay)
tenantRoute.put('/bay/:bayId/update', authenticate, requireTenantUser, updateBay)
tenantRoute.get('/bay/get/all', authenticate, requireTenantUser, getListOfBay)
tenantRoute.get('/bay/get/:bayId', authenticate, requireTenantUser, getBayDetails)
tenantRoute.patch('/bay/:bayId/deactivate', authenticate, requireTenantUser, deactivateBay)
tenantRoute.patch('/bay/:bayId/activate', authenticate, requireTenantUser, activateBay)

//Job card allocation
tenantRoute.post('/jobcard/allocate', authenticate, requireTenantUser, allocateJobCard)
tenantRoute.put('/jobcard/allocate/:allocatedId/update', authenticate, requireTenantUser, updateAllocatedJobCard)
tenantRoute.get('/jobcard/allocate/get/all', authenticate, requireTenantUser, getListOfAllocatedJobCards)
tenantRoute.get('/jobcard/allocate/get/:allocatedId', authenticate, requireTenantUser, getAllocatedJobCardDetails)


//HSN Master Management
tenantRoute.post('/hsn/create', authenticate, requireTenantUser, createHSN)
tenantRoute.put('/hsn/:hsnId/update', authenticate, requireTenantUser, updateHSN)
tenantRoute.get('/hsn/get/all', authenticate, requireTenantUser, getListOfHSN)
tenantRoute.get('/hsn/get/:hsnId', authenticate, requireTenantUser, getHSNDetails)
tenantRoute.patch('/hsn/:hsnId/deactivate', authenticate, requireTenantUser, deactivateHSN)
tenantRoute.patch('/hsn/:hsnId/activate', authenticate, requireTenantUser, activateHSN)
tenantRoute.post('/hsn/file/upload', authenticate, requireTenantUser, insertHSNExcelData)


//Part Category Management
tenantRoute.post('/part/category/create', authenticate, requireTenantUser, addPartCategory)
tenantRoute.put('/part/category/:categoryId/update', authenticate, requireTenantUser, updatePartCategory)
tenantRoute.get('/part/category/get/all', authenticate, requireTenantUser, getListOfPartCategories)
tenantRoute.get('/part/category/get/:categoryId', authenticate, requireTenantUser, getPartCategoryDetails)
tenantRoute.patch('/part/category/:categoryId/deactivate', authenticate, requireTenantUser, deactivatePartCategory)
tenantRoute.patch('/part/category/:categoryId/activate', authenticate, requireTenantUser, activatePartCategory)
tenantRoute.post('/part/category/file/upload', authenticate, requireTenantUser, createPartCategories)


//Part Master Management
tenantRoute.post('/part/create', authenticate, requireTenantUser, addPartMaster)
tenantRoute.put('/part/:partId/update', authenticate, requireTenantUser, updatePartMaster)
tenantRoute.get('/part/get/all', authenticate, requireTenantUser, getListOfParts)
tenantRoute.get('/part/get/:partId', authenticate, requireTenantUser, getPartDetails)
tenantRoute.patch('/part/:partId/deactivate', authenticate, requireTenantUser, deactivatePart)
tenantRoute.patch('/part/:partId/activate', authenticate, requireTenantUser, activatePart)
tenantRoute.post('/part/file/upload', authenticate, requireTenantUser, addPartsAndFitmentUsingExcel)


//Part Fitment Management
// tenantRoute.post('/part/fitment/create', authenticate, requireTenantUser, addPartFitment)
tenantRoute.put('/part/fitment/:fitmentId/update', authenticate, requireTenantUser, updatePartFitment)
tenantRoute.get('/part/fitment/get/all', authenticate, requireTenantUser, getListOfPartFitment)
tenantRoute.get('/part/fitment/get/:fitmentId', authenticate, requireTenantUser, getPartFitmentDetails)


//Service Quotation Management
tenantRoute.post('/service/quotation/create', authenticate, requireTenantUser, createQuotation)
tenantRoute.get('/service/quotation/get/all', authenticate, requireTenantUser, getListOfServiceQuotation)
tenantRoute.get('/service/quotation/get/:serviceQuotationId', authenticate, requireTenantUser, getServiceQuotationDetails)
tenantRoute.put('/service/quotation/:serviceQuotationId/update', authenticate, requireTenantUser, updateQuotation)
tenantRoute.get('/service/quotation', authenticate, requireTenantUser, searchedServiceQuotation)


//Service Appointment Management 
tenantRoute.post('/service/appointment/create', authenticate, requireTenantUser, createAppointment)
tenantRoute.get('/service/appointment/get/all', authenticate, requireTenantUser, getListOfServiceAppointment)
tenantRoute.get('/service/appointment/get/:serviceAppointmentId', authenticate, requireTenantUser, getServiceAppointmentDetails)
tenantRoute.put('/service/appointment/:serviceAppointmentId/update', authenticate, requireTenantUser, updateAppointment)
tenantRoute.patch('/service/appointment/:serviceAppointmentId/cancle', authenticate, requireTenantUser, cancleAppointment)


//Store Master
tenantRoute.post('/store/create', authenticate, requireTenantUser, createStores)
tenantRoute.put('/store/:storeId/update', authenticate, requireTenantUser, updateStoreDetails)
tenantRoute.get('/store/get/all', authenticate, requireTenantUser, getListOfStores)
tenantRoute.get('/store/get/:storeId', authenticate, requireTenantUser, getStoreDetails)
tenantRoute.patch('/store/:storeId/deactivate', authenticate, requireTenantUser, deactivateStore)
tenantRoute.patch('/store/:storeId/activate', authenticate, requireTenantUser, activateStore)

//Bin Master
tenantRoute.post('/store/bin/create', authenticate, requireTenantUser, createBinsInStore)
tenantRoute.put('/store/bin/:binId/update', authenticate, requireTenantUser, updateBinDetails)
tenantRoute.get('/store/bin/get/all', authenticate, requireTenantUser, getListOfBinsAccordingToStore)


//Branch Part Master
tenantRoute.post('/branch/parts/create', authenticate, requireTenantUser, addBranchPartMaster)
tenantRoute.put('/branch/parts/:branchPartId/update', authenticate, requireTenantUser, updateBranchPartMaster)
tenantRoute.get('/branch/parts/get/all', authenticate, requireTenantUser, getListOfBranchPartMaster)
tenantRoute.get('/branch/parts/get/:branchPartId', authenticate, requireTenantUser, getDetailsOfBranchPartMaster)
tenantRoute.get('/branch/part/find', authenticate, requireTenantUser, searchedBranchParts)

//MRN Master
tenantRoute.post('/mrn/create', authenticate, requireTenantUser, createMRN)
tenantRoute.get('/mrn/get/all', authenticate, requireTenantUser, getListOfMRNS)
tenantRoute.put('/mrn/update/:mrnId', authenticate, requireTenantUser, updateMRN)
export default tenantRoute;
