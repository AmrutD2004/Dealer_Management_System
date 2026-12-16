import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PasswordInput } from "@/components/ui/password-input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

import { FieldLabel } from "@/components/ui/field";
import { Checkbox } from "@/components/ui/checkbox";
import { StateSelect } from "@/components/ui/state-select";
import { FormSection } from "./FormSection";
import { useEffect, useState } from "react";
import { type userCreateType, type tenantCreateType, type branchCreateType } from "@/Types/tenantCreateType";
import { getCities, getCountries, getStates, tenantCreation } from "@/api/endpoints";
import { toast } from "../ui/toast";
import { cn, EMAIL_REGEX, getErrorMessage, GST_NUMBER_REGEX, PHONE_REGEX } from "@/lib/utils";
import { Loader2 } from "lucide-react";

type props = {
  onCancel: () => void
}

export function TenantCreateForm({ onCancel }: props) {
  const [tenantData, setTenantData] = useState<tenantCreateType>({
    tenantName: '',
    email: '',
    phone: '',
    gstNumber: '',
    address: '',
    city: '',
    state: '',
    country: '',
    pincode: '',
    subscriptionPlan: '',
    subscriptionStatus: ''
  })
  const [initialBranchData, setInitialBranchData] = useState<branchCreateType>({
    branchName: '',
    email: '',
    phone: '',
    address1: '',
    address2: '',
    locality: '',
    city: '',
    state: '',
    country: '',
    pincode: ''
  })

  const [initialUserData, setInitialUserData] = useState<userCreateType>({
    firstName: '',
    middleName: '',
    lastName: '',
    email: '',
    mobileNo: '',
    passwordHash: ''
  })

  const [copyTenantAddress, setCopyTenantAddress] = useState(false)

  const [countries, setCountries] = useState<any>([])
  const [selectedCountry, setSelectedCountry] = useState<any>("")
  const [states, setStates] = useState<any>([])
  const [selectedState, setSelectedState] = useState<string>("")
  const [cities, setCities] = useState<any>([])
  const fetchCountry = async () => {
    const data = await getCountries()
    setCountries(data?.countries)
  }
  const fetchStates = async (countryCode: string) => {
    const data = await getStates(countryCode)
    setStates(data?.regions)
  }
  const fetchCities = async (stateCode : string)=>{
    const data = await getCities(stateCode, selectedCountry)
    setCities(data?.settlements)
  }
  useEffect(() => {
    fetchCountry()
  }, [])
  useEffect(() => {
    fetchStates(selectedCountry)
  }, [selectedCountry])
   useEffect(() => {
    fetchCities(selectedState)
  }, [selectedState])

  const syncBranchAddress = (tenant: tenantCreateType) => {
    setInitialBranchData(prev => ({
      ...prev,
      address1: tenant.address,
      city: tenant.city,
      state: tenant.state,
      country: tenant.country,
      pincode: tenant.pincode,
    }))
  }

  const handleTenantChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const nextValue = name.toLowerCase().includes('email') ? value.toLowerCase() : value
    const nextTenant = { ...tenantData, [name]: nextValue }
    setTenantData(nextTenant)
    if (copyTenantAddress && ['address', 'city', 'state', 'country', 'pincode'].includes(name)) {
      syncBranchAddress(nextTenant)
    }
  }
  const handleBranchChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setInitialBranchData(prev => ({ ...prev, [name]: name.toLowerCase().includes('email') ? value.toLowerCase() : value }))
  }
  const handleUserChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setInitialUserData(prev => ({ ...prev, [name]: name.toLowerCase().includes('email') ? value.toLowerCase() : value }))
  }

  const [loading, setLoading] = useState<boolean>(false)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!GST_NUMBER_REGEX.test(tenantData.gstNumber.toUpperCase())) {
      toast.add({
        type: 'error',
        description: 'Please enter a valid GST number (e.g. 27AAECA1234A1Z5)'
      })
      return
    }
    if (!PHONE_REGEX.test(tenantData.phone)) {
      toast.add({ type: 'error', description: 'Please enter a valid 10-digit tenant phone number' })
      return
    }
    if (!PHONE_REGEX.test(initialBranchData.phone)) {
      toast.add({ type: 'error', description: 'Please enter a valid 10-digit branch phone number' })
      return
    }
    if (!PHONE_REGEX.test(initialUserData.mobileNo)) {
      toast.add({ type: 'error', description: 'Please enter a valid 10-digit mobile number' })
      return
    }
    if (!EMAIL_REGEX.test(tenantData.email)) {
      toast.add({ type: 'error', description: 'Please enter a valid tenant email address' })
      return
    }
    if (!EMAIL_REGEX.test(initialBranchData.email)) {
      toast.add({ type: 'error', description: 'Please enter a valid branch email address' })
      return
    }
    if (!EMAIL_REGEX.test(initialUserData.email)) {
      toast.add({ type: 'error', description: 'Please enter a valid user email address' })
      return
    }
    setLoading(true)
    try {
      const formData = {
        // Tenant Details
        tenant_name: tenantData.tenantName,
        tenant_email: tenantData.email,
        tenant_phone: tenantData.phone,
        tenant_gst_number: tenantData.gstNumber.toUpperCase(),
        tenant_address: tenantData.address,
        tenant_register_city: tenantData.city,
        tenant_register_state: tenantData.state,
        tenant_register_country: tenantData.country,
        tenant_register_pincode: tenantData.pincode,
        tenant_sub_plan: tenantData.subscriptionPlan,
        tenant_sub_status: tenantData.subscriptionStatus,

        // Initial Branch Details
        tenant_initial_branchName: initialBranchData.branchName,
        tenant_initial_branchEmail: initialBranchData.email,
        tenant_initial_branchPhone: initialBranchData.phone,
        tenant_initial_branchAddress: initialBranchData.address1,
        tenant_initial_branchAddress2: initialBranchData.address2,
        tenant_initial_branchLocality: initialBranchData.locality,
        tenant_initial_branchCity: initialBranchData.city,
        tenant_initial_branchState: initialBranchData.state,
        tenant_initial_branchCountry: initialBranchData.country,
        tenant_initial_branchPincode: initialBranchData.pincode,

        // Initial Tenant Admin Details
        first_name: initialUserData.firstName,
        middle_name: initialUserData.middleName,
        last_name: initialUserData.lastName,
        email: initialUserData.email,
        phone_no: initialUserData.mobileNo,
        passwordHash: initialUserData.passwordHash,
      };

      const data = await tenantCreation(formData)
      if (data?.success) {
        toast.add({
          type: 'success',
          description: data?.message
        })
        setTenantData({
          tenantName: '',
          email: '',
          phone: '',
          gstNumber: '',
          address: '',
          city: '',
          state: '',
          country: '',
          pincode: '',
          subscriptionPlan: '',
          subscriptionStatus: ''
        })
        setInitialBranchData({
          branchName: '',
          email: '',
          phone: '',
          address1: '',
          address2: '',
          locality: '',
          city: '',
          state: '',
          country: '',
          pincode: ''
        })
        setInitialUserData({
          firstName: '',
          middleName: '',
          lastName: '',
          email: '',
          mobileNo: '',
          passwordHash: ''
        })
        setCopyTenantAddress(false)
      }
      if (!data?.success) {
        const message = data?.message ?? 'Failed to create tenant'
        let errorMessage = message
        if (
          message.toLowerCase().includes('already exists') ||
          message.toLowerCase().includes('duplicate')
        ) {
          errorMessage = 'Enter unique error it is already exists'
        }
        toast.add({
          type: 'error',
          description: errorMessage
        })
      }
    } catch (error) {
      setLoading(false)
      toast.add({
        type: 'error',
        description: getErrorMessage(error)
      })
    } finally {
      setLoading(false)
    }
  }
  return (
    <form className="space-y-4 py-5" onSubmit={handleSubmit} >
      {/* Tenant Details */}
      <FormSection title="Tenant Details" withSeparator={false}>
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Tenant Name <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="tenantName" value={tenantData.tenantName} required placeholder="ABC Motors Pvt Ltd" onChange={handleTenantChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Email <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="email" value={tenantData.email} type="email" required placeholder="admin@company.com" pattern={EMAIL_REGEX.source} title="Enter a valid email address" autoComplete="email" autoCapitalize="none" onChange={handleTenantChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Phone <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="phone" value={tenantData.phone} required placeholder="9876543210" type="tel" inputMode="numeric" maxLength={10} pattern={PHONE_REGEX.source} title="Enter a valid 10-digit mobile number" onChange={handleTenantChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">GST Number <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input className="h-7 rounded-none px-2 text-xs uppercase" name="gstNumber" value={tenantData.gstNumber}
              required placeholder="27AAECA1234A1Z5"
              maxLength={15} pattern={GST_NUMBER_REGEX.source}
              title="Enter a valid 15-character GST number (e.g. 27AAECA1234A1Z5)"
              onChange={(e) => setTenantData(prev => ({ ...prev, gstNumber: e.target.value.toUpperCase() }))} />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="w-[110px] shrink-0 text-xs font-medium">Address <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0 flex-1 max-w-sm">
            <Textarea name="address" value={tenantData.address} required placeholder="Business address" onChange={handleTenantChange} className="min-h-[48px] rounded-none px-2 py-1 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Country <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Select
              items={countries.map((tc: any) => ({ value: String(tc.name), label: tc.name, countryCode: tc.code }))}
              value={tenantData.country || null}
              onValueChange={(value) => {
                const selected = countries.find((c: any) =>
                  value === c.name
                )
                setTenantData((prev) => ({ ...prev, country: value ?? "" }))
                setSelectedCountry(selected?.code ?? "")
              }}
              required
            >
              <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                <SelectValue placeholder="Select Country" />
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {countries.map((tc: any) => (
                  <SelectItem key={tc.code} value={String(tc.name)}>
                    {tc.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">State <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Select
              items={states.map((ts: any) => ({ value: String(ts.name), label: ts.name, stateId: ts.id }))}
              value={tenantData.state || null}
              onValueChange={(value) => {
                const selected = states.find((s: any) =>
                  value === s.name
                )
                setTenantData((prev) => ({ ...prev, state: value ?? "" }))
                setSelectedState(selected?.id ?? "")
              }}
              required
            >
              <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                <SelectValue placeholder="Select State" />
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {states.map((ts: any) => (
                  <SelectItem key={ts.id} value={String(ts.name)}>
                    {ts.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">City <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Select
              items={cities.map((tci: any) => ({ value: String(tci.name), label: tci.name }))}
              value={tenantData.city || null}
              onValueChange={(value) => setTenantData((prev) => ({ ...prev, city: value ?? "" }))
              }
              required
            >
              <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                <SelectValue placeholder="Select City" />
              </SelectTrigger>
              <SelectContent align="start" alignItemWithTrigger={false}>
                {cities.filter((f: any) => f.population > 50000).map((tci: any) => (
                  <SelectItem key={tci.id} value={String(tci.name)}>
                    {tci.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Pincode <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="pincode" value={tenantData.pincode} required placeholder="411001" onChange={handleTenantChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>
      </FormSection>

      {/* Subscription */}
      <FormSection title="Subscription">
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Subscription Plan <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Select name="subscriptionPlan" required value={tenantData.subscriptionPlan || null} onValueChange={(value) => setTenantData((prev) => ({ ...prev, subscriptionPlan: value ?? "" }))}>
              <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                <SelectValue placeholder="Select Plan" />
              </SelectTrigger>
              <SelectContent>

                <SelectItem value="Basic">Basic</SelectItem>
                <SelectItem value="Pro">Pro</SelectItem>
                <SelectItem value="Premium">Premium</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Subscription Status<span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Select name="subscriptionStatus" required value={tenantData.subscriptionStatus || null} onValueChange={(value) => setTenantData((prev) => ({ ...prev, subscriptionStatus: value ?? "" }))}>
              <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="TRIAL">Trial</SelectItem>
                <SelectItem value="ACTIVE">Active</SelectItem>
                <SelectItem value="SUSPENDED">Suspended</SelectItem>
                <SelectItem value="EXPIRED">Expired</SelectItem>
                <SelectItem value="CANCELLED">Cancelled</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </FormSection>

      {/* Initial Branch */}
      <FormSection
        title={
          <span className="flex items-center gap-2">
            <span>Initial Branch</span>
            <span className="flex items-center gap-1.5 normal-case tracking-normal font-normal text-muted-foreground">
              <Checkbox
                id="copyTenantAddress"
                checked={copyTenantAddress}
                onCheckedChange={(checked) => {
                  setCopyTenantAddress(checked)
                  if (checked) syncBranchAddress(tenantData)
                }}
              />
              <label htmlFor="copyTenantAddress" className="cursor-pointer select-none">
                Same as tenant address
              </label>
            </span>
          </span>
        }
      >

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Branch Name <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="branchName" value={initialBranchData.branchName} required placeholder="Pune Main Branch" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Email <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="email" value={initialBranchData.email} type="email" required placeholder="branch@company.com" pattern={EMAIL_REGEX.source} title="Enter a valid email address" autoComplete="email" autoCapitalize="none" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="w-[110px] shrink-0 text-xs font-medium">Address 1 <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0 flex-1">
            <Textarea name="address1" value={initialBranchData.address1} required placeholder="Branch address" onChange={handleBranchChange} className="min-h-[48px] rounded-none px-2 py-1 text-xs" />
          </div>

        </div>
        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="w-[80px] shrink-0 text-xs font-medium">Address 2</FieldLabel>
          <div className="min-w-0 flex-1">
            <Textarea name="address2" value={initialBranchData.address2 ?? ''} placeholder="Branch address" onChange={handleBranchChange} className="min-h-[48px] rounded-none px-2 py-1 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Locality <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="locality" value={initialBranchData.locality} required placeholder="Kothrud" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">City <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="city" value={initialBranchData.city} required placeholder="Pune" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">State <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <StateSelect name="state" value={initialBranchData.state} country={initialBranchData.country} required onChange={(name, value) => setInitialBranchData(prev => ({ ...prev, [name]: value }))} />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Country <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            {/* <Select
                                items={countries.map((tc : any) => ({ value: String(tc.code), label: tc.name }))}
                                value={formData.branchId || null}
                                onValueChange={(value) => setFormData((prev) => ({ ...prev, branchId: value ?? "" }))}
                                required
                            >
                                <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs">
                                    <SelectValue placeholder="Select branch" />
                                </SelectTrigger>
                                <SelectContent align="start" alignItemWithTrigger={false}>
                                    {branches.map((b) => (
                                        <SelectItem key={b.id} value={String(b.id)}>
                                            {b.branchName}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select> */}
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Phone <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="phone" value={initialBranchData.phone} required placeholder="9876543210" type="tel" inputMode="numeric" maxLength={10} pattern={PHONE_REGEX.source} title="Enter a valid 10-digit mobile number" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Pincode <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="pincode" value={initialBranchData.pincode} required placeholder="411038" onChange={handleBranchChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>
      </FormSection>

      {/* Initial Tenant Admin */}
      <FormSection title="Initial Tenant Admin" withSeparator={false}>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">First Name <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="firstName" value={initialUserData.firstName} required placeholder="Rajesh" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Middle Name <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="middleName" value={initialUserData.middleName} required placeholder="Kumar" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Last Name <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="lastName" value={initialUserData.lastName} required placeholder="Sharma" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Email <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="email" value={initialUserData.email} type="email" required placeholder="admin@company.com" pattern={EMAIL_REGEX.source} title="Enter a valid email address" autoComplete="email" autoCapitalize="none" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Mobile No <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <Input name="mobileNo" value={initialUserData.mobileNo} required placeholder="9876543210" type="tel" inputMode="numeric" maxLength={10} pattern={PHONE_REGEX.source} title="Enter a valid 10-digit mobile number" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
          <FieldLabel className="text-xs font-medium">Password <span className="text-red-500">*</span></FieldLabel>
          <div className="min-w-0">
            <PasswordInput name="passwordHash" value={initialUserData.passwordHash} required placeholder="••••••••••" onChange={handleUserChange} className="h-7 rounded-none px-2 text-xs" />
          </div>
        </div>
      </FormSection>

      <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading}>
          Cancel
        </Button>

        <Button type="submit" disabled={loading} className={cn(`h-7 px-3 text-xs ${loading ? 'flex items-center justify-center gap-2 cursor-not-allowed' : 'cursor-pointer'}`)}>
          {loading ? <span className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Creating...</span> : 'Create Tenant'}
        </Button>
      </div>
    </form>
  );
}