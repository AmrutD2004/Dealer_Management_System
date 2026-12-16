import type { PermissionListType } from "./permissionType"
import type { vehicleBrand } from "./vehicleBrand"
import type { vehicleModel } from "./vehicleModel"
import type { vehicleVariant } from "./vehicleVariants"

export interface tenantCreateType {
    tenantName: string,
    email: string,
    phone: string,
    gstNumber: string,
    address: string,
    city: string,
    state: string,
    country: string,
    pincode: string,
    subscriptionPlan: string,
    subscriptionStatus: string
}

export interface branchCreateType {
    branchName: string,
    email: string,
    phone: string,
    address1: string,
    address2: string | null,
    locality: string,
    city: string,
    state: string,
    country: string,
    pincode: string,
}

export interface userCreateType {
    firstName: string,
    middleName: string,
    lastName: string,
    email: string,
    mobileNo: string,
    passwordHash: string
}

export interface tenantType {
    id: number,
    tenantCode: string,
    tenantName: string
    email: string,
    phone: string,
    gstNumber: string,
    address: string,
    city: string,
    state: string,
    country: string,
    pincode: string
    subscriptionPlan: string,
    subscriptionStatus: string,
    isActive: boolean,
    createdBy: number,
    createdAt: string,
    updatedAt: string
}

/* Mirrors the Prisma enum, which is title cased and therefore has to be
   sent verbatim or the update is rejected. Do not uppercase these. */

export type tenantPlanType = "Basic" | "Pro" | "Premium";

export type tenantSubscriptionStatusType =
    "TRIAL"
    | "ACTIVE"
    | "SUSPENDED"
    | "EXPIRED"
    | "CANCELLED";

/* PUT /api/tenant/update/:id rejects the request unless every one of these
   is present, so a partial save is not possible. */

export interface tenantUpdateType {
    tenant_code: string,
    tenant_name: string,
    tenant_email: string,
    tenant_phone: string,
    tenant_gst_number: string,
    tenant_address: string,
    tenant_register_city: string,
    tenant_register_state: string,
    tenant_register_country: string,
    tenant_register_pincode: string,
    tenant_sub_plan: tenantPlanType,
    tenant_sub_status: tenantSubscriptionStatusType,
}

/*
 * GET /api/tenant/get/:id joins the creating admin. Only the fields the
 * view dialog renders are declared here, so the joined passwordHash
 * cannot reach the UI even by accident.
 */

export interface tenantCreatorType {
    id: number,
    email: string,
    role: string,
}

export interface tenantDetailType extends tenantType {
    createdByUser: tenantCreatorType | null,
}


export interface branchListType {
    id:number,
    tenantId : number,
    branchCode : number,
    branchName: string,
    email: string,
    phone: string,
    address1: string,
    address2: string | null,
    locality: string,
    city: string,
    state: string,
    country: string,
    pincode: string,
    isActive : boolean,
    createdAt : string,
    updatedAt : string
}

export interface designationListType {
    id: number,
    tenantId: number,
    code: string,
    name: string,
    description: string | null,
    isActive: boolean,
    isMechanic: boolean,
    createdAt: string,
    updatedAt: string
}

export interface roleListType {
    id: number,
    tenantId: number,
    roleCode: string,
    roleName: string,
    roleDescription: string | null,
    isSystemRole: boolean,
    isActive: boolean,
    createdAt: string,
    updatedAt: string
}

/* Backend role create/update require all three fields, matching the
   `roleCode`, `roleName`, `roleDescription` body keys. */

export interface roleCreateType {
    roleCode: string,
    roleName: string,
    roleDescription: string
}

/* Mirrors the rolePermissionMapping record returned by
   GET /api/tenant/role/permission/get/all with its joined role and
   permission. */

export interface rolePermissionMappingType {
    id: number,
    roleId: number,
    permissionId: number,
    createdAt: string,
    updatedAt: string,
    role: roleListType,
    permission: PermissionListType
}

/* Backend update expects `roleId` and `permissionId` in the body. */

export interface rolePermissionMappingUpdateType {
    roleId: number,
    permissionId: number
}

/* Record returned by GET /api/tenant/employee/get/all with the joined
   tenant, branch, role and designation. */

export interface employeeListType {
    id: number,
    tenantId: number,
    branchId: number,
    roleId: number,
    designationId: number,
    employeeCode: string,
    firstName: string,
    middleName: string | null,
    lastName: string,
    email: string,
    mobileNo: string,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    tenant: { tenantName: string } | null,
    branch: { branchName: string } | null,
    role: { roleName: string, roleCode?: string } | null,
    designation: { name: string, code : string, isMechanic : boolean } | null
}

/* Backend create requires every field including `passwordHash`; the
   update endpoint accepts an optional `passwordHash` (blank keeps the
   existing password). Dropdown ids are kept as strings to match the
   Select component value type. */

export interface employeeCreateType {
    firstName: string,
    middleName: string,
    lastName: string,
    email: string,
    mobileNo: string,
    passwordHash: string,
    branchId: string,
    roleId: string,
    designationId: string
}

/* Record returned by GET /api/tenant/service/category/get/all with the
   joined tenant name. Code is the Prisma ServiceCategoryMasterCode enum. */

export interface serviceCategoryListType {
    id: number,
    tenantId: number,
    code: string,
    name: string,
    description: string | null,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    tenant: { tenantName: string } | null
}

/* Record returned by GET /api/tenant/service/type/get/all?skip&take with
   the joined service category and tenant. */

export interface serviceTypeListType {
    id: number,
    tenantId: number,
    serviceCategoryMasterId: number,
    code: string,
    name: string,
    description: string | null,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    tenant: { tenantName: string } | null,
    serviceCategoryMaster: { id: number; code: string; name: string } | null
}

/* Record returned by GET /api/tenant/repair/order/get/all with the
   joined tenant name. Code is the Prisma RepairType enum. */

export interface repairOrderListType {
    id: number,
    tenantId: number,
    code: string,
    name: string,
    description: string | null,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    tenant: { tenantName: string } | null
}

/* Record returned by GET /api/tenant/labour/get/all with the joined tenant.
   `rate` and `standardHours` are Prisma Decimals and therefore arrive as
   strings over JSON. */

export interface labourListType {
    id: number,
    tenantId: number,
    labourCode: string,
    labourName: string,
    labourDescription: string | null,
    standardHours: string | number,
    rate: string | number,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    tenant: { tenantName: string } | null
}

export interface binListType {
    id: number,
    storeId: number,
    binCode: string,
    binDescription: string | null,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    store?: { code: string } | null
}

export interface storageListType {
    id: number,
    tenantId: number,
    branchId: number,
    code: string,
    description: string,
    IsBlocked: boolean,
    IsActive: boolean,
    IsMainStore: boolean,
    createdAt: string,
    updatedAt: string,
    branch?: { branchName: string, branchCode: number } | null
}

/* Backend create/update expect all of these keys; `labourDescription` is
   optional. `rate` and `standardHours` are parsed with parseFloat. */

export interface labourCreateType {
    labourCode: string,
    labourName: string,
    labourDescription: string,
    rate: string,
    standardHours: string
}

/* Record returned by GET /api/tenant/customer/get/all with the joined
   authorizedBy user and designation. Discount fields are Prisma Decimals
   and therefore arrive as strings over JSON. */

export interface customerAuthorizedByType {
    firstName: string,
    lastName: string,
    mobileNo: string,
    designation: { name: string } | null
}

export interface customerListType {
    id: number,
    tenantId: number,
    customerCode: string,
    title: string | null,
    firstName: string,
    middleName: string | null,
    lastName: string,
    email: string | null,
    mobileNo: string,
    alternateMobileNo: string | null,
    dateOfBirth: string | null,
    address1: string | null,
    address2: string | null,
    city: string | null,
    state: string | null,
    country: string | null,
    pincode: string | null,
    laborDiscountPercent: string | number,
    partDiscountPercent: string | number,
    authorizedBy: number,
    isActive: boolean,
    createdAt: string,
    updatedAt: string,
    authorizedByUser?: customerAuthorizedByType | null
}

/* Backend create/update expect the British `labourDiscountPercent` key,
   unlike the `laborDiscountPercent` column stored in the database. */

export interface customerCreateType {
    title: string,
    firstName: string,
    middleName: string,
    lastName: string,
    email: string,
    mobileNo: string,
    alternateMobileNo: string,
    dateOfBirth: string,
    address1: string,
    address2: string,
    city: string,
    state: string,
    country: string,
    pincode: string,
    labourDiscountPercent: string,
    partDiscountPercent: string
}

/* Customer voice entry linked to a job card, as returned by the jobcard
   get endpoints. `actionToBeTaken` stores the linked labour master id. */

export interface jobCardCustomerVoiceType {
    id: number,
    jobCardId: number,
    customerVoiceDescription: string,
    observation: string,
    actionToBeTaken: number,
    labour: { id: number, labourName: string } | null
}

/* Record returned by GET /api/tenant/jobcard/get/all with the joined
   customer, vehicle, service/repair masters, staff and branch. */

export interface jobCardListType {
    id: number,
    tenantId: number,
    branchId: number,
    jobCardNo: string,
    vehicleId: number,
    customerId: number,
    currentKmReading: number,
    previousKmReading: number | null,
    vehicleStatus: "MOBILIZE" | "IMMOBILIZE",
    supervisorId: number | null,
    technicianId: number | null,
    serviceCategoryId: number,
    serviceTypeId: number,
    repairOrderTypeId: number,
    isRevisit: boolean,
    estimateCloseAt: string,
    revisedEstimateCloseAt: string | null,
    closedAt: string | null,
    status: "OPEN" | "CLOSED",
    driverName: string | null,
    driverMobileNo: string | null,
    isBreakdown: boolean,
    breakdownPersonAttended: string | null,
    breakdownDateTime: string | null,
    breakdownStartDateTime: string | null,
    breakdownEndDateTime: string | null,
    dealerVanStartKm: number | null,
    dealerVanEndKm: number | null,
    createdAt: string,
    updatedAt: string,
    customer: { id: number, firstName: string, lastName: string, mobileNo: string } | null,
    vehicle: { id: number, vehicleNumber: string | null, chassisNumber: string, brand: vehicleBrand, model: vehicleModel, variant : vehicleVariant } | null,
    serviceType: { id: number, name: string } | null,
    serviceCategory: { id: number, name: string } | null,
    repairOrderType: { id: number, name: string } | null,
    supervisor: { id: number, firstName: string, lastName: string } | null,
    technician: { id: number, firstName: string, lastName: string } | null,
    branch: { id: number, branchName: string } | null,
    jobCardCustomerVoices?: jobCardCustomerVoiceType[] | null
}