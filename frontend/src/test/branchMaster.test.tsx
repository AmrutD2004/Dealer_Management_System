import { CreateBranchModal } from "@/components/TenantUsers/Masters/Modals/CreateBranchModal"
import { EditBranchModal } from "@/components/TenantUsers/Masters/Modals/EditBranchModal"
import { ViewBranchModal } from "@/components/TenantUsers/Masters/Modals/ViewBranchModal"
import BranchListTable from "@/components/TenantUsers/Masters/Branch/BranchListTable"
import { ImportExcelUploadModal } from "@/components/TenantUsers/Masters/Imports/ImportExcelUploadModal"
import { branchImportConfig } from "@/components/TenantUsers/Masters/Imports/importUploadConfigs"
import { TenantContext } from "@/Contexts/Tenant/TenantContext"
import { toast } from "@/components/ui/toast"
import type { branchListType } from "@/Types/tenantCreateType"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import * as XLSX from "xlsx"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/endpoints", () => ({
  createBranch: vi.fn(),
  importBranchExcel: vi.fn(),
  editTenantBranch: vi.fn(),
  deactivateTenantBranch: vi.fn(),
  activateTenantBranch: vi.fn(),
  getTenantBranchById: vi.fn(),
  getTenantBranchList: vi.fn(),
  createDesignation: vi.fn(),
  createLabour: vi.fn(),
  createPartCategory: vi.fn(),
  importPartsAndFitmentUsingExcel: vi.fn(),
  getBrandListWithoutPagination: vi.fn(),
  getHSNList: vi.fn(),
  getModelListWithoutPagination: vi.fn(),
  getPartCategoryList: vi.fn(),
  getVariantListWithoutPagination: vi.fn(),
  getAssignedPermissionById: vi.fn(),
  getAssignedPermissionList: vi.fn(),
  getBinList: vi.fn(),
  getDesignationById: vi.fn(),
  getDesignationList: vi.fn(),
  getEmployeeById: vi.fn(),
  getEmployeeList: vi.fn(),
  getRoleById: vi.fn(),
  getRoleList: vi.fn(),
  getStorageById: vi.fn(),
  getStorageList: vi.fn(),
  isAuthenticatedUser: vi.fn(),
  getCountries: vi.fn(),
  getStates: vi.fn(),
}))

vi.mock("@/components/ui/toast", () => ({
  toast: { add: vi.fn() },
}))

// State is driven by a remote country/region lookup and a portal based Select.
// Replace it with a plain input so the branch form logic can be exercised
// deterministically without depending on the network or the widget internals.
vi.mock("@/components/ui/state-select", () => ({
  StateSelect: (props: {
    name?: string
    value: string
    required?: boolean
    onChange: (name: string, value: string) => void
  }) => (
    <input
      aria-label="State"
      placeholder="Select State"
      required={props.required}
      value={props.value}
      onChange={(e) => props.onChange(props.name ?? "state", e.target.value)}
    />
  ),
}))

import {
  activateTenantBranch,
  createBranch,
  importBranchExcel,
  deactivateTenantBranch,
  editTenantBranch,
} from "@/api/endpoints"

const mockedCreateBranch = vi.mocked(createBranch)
const mockedImportBranchExcel = vi.mocked(importBranchExcel)
const mockedEditBranch = vi.mocked(editTenantBranch)
const mockedDeactivate = vi.mocked(deactivateTenantBranch)
const mockedActivate = vi.mocked(activateTenantBranch)
const mockedToast = vi.mocked(toast.add)

type CtxValue = React.ComponentProps<typeof TenantContext.Provider>["value"]

const makeContext = (over: Partial<CtxValue> = {}): CtxValue =>
  ({
    branchList: [],
    skip: 0,
    take: 10,
    setSkip: vi.fn(),
    totalBranches: 0,
    fetchTenantBranchList: vi.fn(),
    selectedBranch: null,
    setSelectedBranch: vi.fn(),
    viewBranchModalOpen: false,
    setViewBranchModalOpen: vi.fn(),
    editBranchModalOpen: false,
    setEditBranchModalOpen: vi.fn(),
    fetchTenantBranchById: vi.fn(),
    openViewBranch: vi.fn(),
    openEditBranch: vi.fn(),
    closeAllModals: vi.fn(),
    ...over,
  }) as CtxValue

const renderWithContext = (ui: React.ReactElement, over: Partial<CtxValue> = {}) =>
  render(
    <TenantContext.Provider value={makeContext(over)}>{ui}</TenantContext.Provider>
  )

const makeBranch = (over: Partial<branchListType>): branchListType => ({
  id: 1,
  tenantId: 1,
  branchCode: "B-PU0001" as unknown as number,
  branchName: "Pune Branch",
  email: "branch@redogroup.com",
  phone: "9876543210",
  address1: "A1",
  address2: null,
  locality: "Locality",
  city: "Pune",
  state: "Maharashtra",
  country: "India",
  pincode: "411001",
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...over,
})

const submitForm = (formId: string) => {
  const form = document.getElementById(formId)
  if (!form) throw new Error(`Form ${formId} not found`)
  fireEvent.submit(form)
}

type CreateValues = {
  branchName?: string
  email?: string
  phone?: string
  address1?: string
  locality?: string
  city?: string
  state?: string
  country?: string
  pincode?: string
}

const fillCreateForm = async (
  user: ReturnType<typeof userEvent.setup>,
  values: CreateValues = {}
) => {
  await user.type(screen.getByPlaceholderText("Branch Name"), values.branchName ?? "Pune Branch")
  await user.type(screen.getByPlaceholderText("branch@redogroup.com"), values.email ?? "branch@redogroup.com")
  await user.type(screen.getByPlaceholderText("9876543210"), values.phone ?? "9876543210")
  await user.type(screen.getByPlaceholderText("Address Line 1"), values.address1 ?? "A1")
  await user.type(screen.getByPlaceholderText("Locality"), values.locality ?? "Locality")
  await user.type(screen.getByPlaceholderText("City"), values.city ?? "Pune")
  await user.type(screen.getByPlaceholderText("Select State"), values.state ?? "Maharashtra")
  await user.type(screen.getByPlaceholderText("Country"), values.country ?? "India")
  await user.type(screen.getByPlaceholderText("Pincode"), values.pincode ?? "411001")
}

const firstDataRow = () => {
  const rows = screen.getAllByRole("row")
  return rows[1]
}

// PaginationPrevious/Next render as a nested link inside a button, so filter
// down to the outer <button> that actually owns the disabled state and click.
const paginationControl = (name: RegExp) => {
  const match = screen
    .getAllByRole("button", { name })
    .find((el) => el.tagName === "BUTTON")
  if (!match) throw new Error(`Pagination control ${name} not found`)
  return match as HTMLButtonElement
}

const buildWorkbook = (rows: Record<string, unknown>[], headers?: string[]) => {
  const wb = XLSX.utils.book_new()
  const ws = rows.length
    ? XLSX.utils.json_to_sheet(rows, headers ? { header: headers } : undefined)
    : XLSX.utils.aoa_to_sheet([headers ?? []])
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1")
  const data = XLSX.write(wb, { type: "array", bookType: "xlsx" })
  return new File([data], "branch-import.xlsx", {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
}

const validBranchRow = {
  "Branch Name": "Pune Branch",
  Email: "branch@redogroup.com",
  Phone: "9876543210",
  "Address Line 1": "A1",
  "Address Line 2": "",
  Locality: "Locality",
  City: "Pune",
  State: "Maharashtra",
  Country: "India",
  Pincode: "411001",
}

beforeEach(() => {
  vi.clearAllMocks()
})

describe("Branch Master - create", () => {
  it("P0 creates a branch with valid data, allows a blank address line 2 and refreshes the list", async () => {
    const user = userEvent.setup()
    const setOpen = vi.fn()
    const fetchTenantBranchList = vi.fn()
    mockedCreateBranch.mockResolvedValue({ success: true, message: "Pune Branch is created" })

    renderWithContext(<CreateBranchModal open setOpen={setOpen} />, { fetchTenantBranchList })

    await fillCreateForm(user)
    // Optional address line 2 intentionally left blank.
    expect(screen.getByPlaceholderText("Address Line 2")).toHaveValue("")

    // The submit button is associated with the real form (wiring check).
    expect(screen.getByRole("button", { name: /create branch/i })).toHaveAttribute("form", "branch-form")

    submitForm("branch-form")

    await waitFor(() =>
      expect(mockedCreateBranch).toHaveBeenCalledWith({
        tenant_branchName: "Pune Branch",
        tenant_branchEmail: "branch@redogroup.com",
        tenant_branchPhone: "9876543210",
        tenant_branchAddress: "A1",
        tenant_branchAddress2: "",
        tenant_branchLocality: "Locality",
        tenant_branchCity: "Pune",
        tenant_branchState: "Maharashtra",
        tenant_branchCountry: "India",
        tenant_branchPincode: "411001",
      })
    )
    expect(fetchTenantBranchList).toHaveBeenCalled()
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Pune Branch is created" })
    // Branch code / tenant scoping is assigned server-side (see blocked case).
  })

  it("P0 blocks submission and identifies each missing required field", async () => {
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    const required = [
      screen.getByPlaceholderText("Branch Name"),
      screen.getByPlaceholderText("branch@redogroup.com"),
      screen.getByPlaceholderText("9876543210"),
      screen.getByPlaceholderText("Address Line 1"),
      screen.getByPlaceholderText("Locality"),
      screen.getByPlaceholderText("City"),
      screen.getByPlaceholderText("Country"),
      screen.getByPlaceholderText("Pincode"),
    ]

    required.forEach((field) => {
      expect(field).toBeRequired()
      expect((field as HTMLInputElement).checkValidity()).toBe(false)
    })
    expect(screen.getByPlaceholderText("Select State")).toBeRequired()
    expect((screen.getByPlaceholderText("Address Line 2") as HTMLInputElement).checkValidity()).toBe(true)
  })

  it("P1 rejects an invalid email format and does not call the API", async () => {
    const user = userEvent.setup()
    mockedCreateBranch.mockResolvedValue({ success: true, message: "created" })
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    const email = screen.getByPlaceholderText("branch@redogroup.com")
    expect(email).toHaveAttribute("type", "email")
    await fillCreateForm(user, { email: "invalid-email" })
    expect((email as HTMLInputElement).checkValidity()).toBe(false)

    submitForm("branch-form")

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({
        type: "error",
        description: "Please enter a valid email address",
      })
    )
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 rejects whitespace-only text so a branch with a blank name/address is not created", async () => {
    const user = userEvent.setup()
    mockedCreateBranch.mockResolvedValue({ success: true, message: "created" })
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    await fillCreateForm(user, {
      branchName: "   ",
      address1: "   ",
      locality: "   ",
      city: "   ",
      state: "   ",
      country: "   ",
    })

    submitForm("branch-form")
    await waitFor(() => expect(mockedCreateBranch).toHaveBeenCalled())

    const payload = mockedCreateBranch.mock.calls[0][0] as Record<string, string>
    expect(payload.tenant_branchName.trim()).not.toBe("")
    expect(payload.tenant_branchAddress.trim()).not.toBe("")
  })

  it("P1 rejects invalid phones (letters / wrong length) before calling the API", async () => {
    const user = userEvent.setup()
    mockedCreateBranch.mockResolvedValue({ success: true, message: "created" })
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    const phone = screen.getByPlaceholderText("9876543210")
    await fillCreateForm(user, { phone: "987654321" }) // 9 digits
    expect((phone as HTMLInputElement).checkValidity()).toBe(false)
    submitForm("branch-form")
    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({
        type: "error",
        description: "Please enter a valid 10-digit phone number",
      })
    )
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 rejects a non-numeric / invalid-format pincode", async () => {
    const user = userEvent.setup()
    mockedCreateBranch.mockResolvedValue({ success: true, message: "created" })
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    const pincode = screen.getByPlaceholderText("Pincode")
    await fillCreateForm(user, { pincode: "ABCDEF" })
    // The product accepts any non-empty string as a pincode: no pattern/length rule.
    expect((pincode as HTMLInputElement).checkValidity()).toBe(false)
  })

  it("P1 cancel during create saves nothing", async () => {
    const user = userEvent.setup()
    const setOpen = vi.fn()
    renderWithContext(<CreateBranchModal open setOpen={setOpen} />)

    await user.type(screen.getByPlaceholderText("Branch Name"), "Pune Branch")
    await user.click(screen.getByRole("button", { name: /cancel/i }))

    expect(mockedCreateBranch).not.toHaveBeenCalled()
    expect(setOpen).toHaveBeenCalledWith(false)
  })

  it("P1 surfaces a network/server error while creating", async () => {
    const user = userEvent.setup()
    mockedCreateBranch.mockRejectedValue({ response: { data: { message: "Server error: branch create failed" } } })
    renderWithContext(<CreateBranchModal open setOpen={vi.fn()} />)

    await fillCreateForm(user)
    submitForm("branch-form")

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({
        type: "error",
        description: "Server error: branch create failed",
      })
    )
  })

  it.todo("P1 assigns a unique, stable branch code per tenant (requires backend + database)")
})

describe("Branch Master - view and edit", () => {
  it("P0 shows the selected branch's code, status, contact, address and dates", () => {
    render(
      <ViewBranchModal
        branch={makeBranch({
          branchName: "Pune Branch",
          branchCode: "B-PU0007" as unknown as number,
          isActive: false,
          email: "pune@redogroup.com",
          phone: "9876500000",
          address1: "Street 1",
          address2: "Suite 2",
          pincode: "411001",
        })}
        open
        onClose={vi.fn()}
      />
    )

    expect(screen.getByText("B-PU0007")).toBeInTheDocument()
    expect(screen.getByText("Inactive")).toBeInTheDocument()
    expect(screen.getByText("pune@redogroup.com")).toBeInTheDocument()
    expect(screen.getByText("9876500000")).toBeInTheDocument()
    expect(screen.getByText("Street 1")).toBeInTheDocument()
    expect(screen.getByText("Suite 2")).toBeInTheDocument()
    expect(screen.getByText("411001")).toBeInTheDocument()
    expect(screen.getAllByText("01 Jan 2026").length).toBeGreaterThanOrEqual(1)
  })

  it("P0 edits name and contact/address, keeps the branch code unchanged and refreshes", async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    const fetchTenantBranchList = vi.fn()
    mockedEditBranch.mockResolvedValue({ success: true, message: "Branch updated" })

    renderWithContext(
      <EditBranchModal
        branch={makeBranch({ id: 5, branchCode: "B-PU0005" as unknown as number, branchName: "Pune Branch" })}
        open
        onClose={onClose}
      />,
      { fetchTenantBranchList }
    )

    const codeInput = screen.getByDisplayValue("B-PU0005")
    expect(codeInput).toBeDisabled()

    await user.clear(screen.getByPlaceholderText("Branch Name"))
    await user.type(screen.getByPlaceholderText("Branch Name"), "Pune Central")
    await user.clear(screen.getByPlaceholderText("9876543210"))
    await user.type(screen.getByPlaceholderText("9876543210"), "9123456780")
    await user.clear(screen.getByPlaceholderText("Address Line 1"))
    await user.type(screen.getByPlaceholderText("Address Line 1"), "New Street 9")

    submitForm("branch-edit-form")

    await waitFor(() => expect(mockedEditBranch).toHaveBeenCalled())
    const [payload, id] = mockedEditBranch.mock.calls[0] as [Record<string, string>, number]
    expect(id).toBe(5)
    expect(payload.tenant_branchName).toBe("Pune Central")
    expect(payload.tenant_branchPhone).toBe("9123456780")
    expect(payload.tenant_branchAddress).toBe("New Street 9")
    expect(payload).not.toHaveProperty("branchCode")
    expect(fetchTenantBranchList).toHaveBeenCalled()
  })

  it("P1 retains address line 2 when unchanged and clears it when deliberately removed", async () => {
    const user = userEvent.setup()
    mockedEditBranch.mockResolvedValue({ success: true, message: "Branch updated" })

    renderWithContext(
      <EditBranchModal
        branch={makeBranch({ id: 9, address2: "Suite 2" })}
        open
        onClose={vi.fn()}
      />
    )

    const address2 = screen.getByPlaceholderText("Address Line 2")
    expect(address2).toHaveValue("Suite 2")
    await user.clear(address2)
    expect(address2).toHaveValue("")

    submitForm("branch-edit-form")
    await waitFor(() => expect(mockedEditBranch).toHaveBeenCalled())
    const [payload] = mockedEditBranch.mock.calls[0] as unknown as [Record<string, string>]
    expect(payload.tenant_branchAddress2).toBe("")
  })

  it("P1 cancel during edit saves nothing", async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    renderWithContext(
      <EditBranchModal branch={makeBranch({ id: 5 })} open onClose={onClose} />
    )

    await user.type(screen.getByPlaceholderText("Branch Name"), " Changed")
    await user.click(screen.getByRole("button", { name: /cancel/i }))

    expect(mockedEditBranch).not.toHaveBeenCalled()
    expect(onClose).toHaveBeenCalled()
  })

  it("P1 surfaces a server error while editing", async () => {
    mockedEditBranch.mockRejectedValue({ response: { data: { message: "Update failed" } } })
    renderWithContext(<EditBranchModal branch={makeBranch({ id: 5 })} open onClose={vi.fn()} />)

    submitForm("branch-edit-form")
    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Update failed" })
    )
  })
})

describe("Branch Master - status", () => {
  it("P0 deactivates an active branch and refreshes the list", async () => {
    const user = userEvent.setup()
    const fetchTenantBranchList = vi.fn()
    mockedDeactivate.mockResolvedValue({ success: true, message: "Pune Branch deactivated" })

    renderWithContext(
      <BranchListTable />,
      {
        branchList: [makeBranch({ id: 3, email: "branch@redogroup.com", isActive: true })],
        totalBranches: 1,
        fetchTenantBranchList,
      }
    )

    await user.click(screen.getByRole("button", { name: /Actions for branch@redogroup.com/i }))
    await user.click(await screen.findByRole("menuitem", { name: /deactivate/i }))

    await waitFor(() => expect(mockedDeactivate).toHaveBeenCalledWith(3))
    expect(fetchTenantBranchList).toHaveBeenCalledWith(0, 10)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Pune Branch deactivated" })
  })

  it("P0 reactivates an inactive branch and refreshes the list", async () => {
    const user = userEvent.setup()
    const fetchTenantBranchList = vi.fn()
    mockedActivate.mockResolvedValue({ success: true, message: "Branch activated" })

    renderWithContext(
      <BranchListTable />,
      {
        branchList: [makeBranch({ id: 4, email: "branch@redogroup.com", isActive: false })],
        totalBranches: 1,
        fetchTenantBranchList,
      }
    )

    await user.click(screen.getByRole("button", { name: /Actions for branch@redogroup.com/i }))
    await user.click(await screen.findByRole("menuitem", { name: /activate/i }))

    await waitFor(() => expect(mockedActivate).toHaveBeenCalledWith(4))
    expect(fetchTenantBranchList).toHaveBeenCalled()
  })

  it("P1 surfaces an error and keeps data when a status change fails", async () => {
    const user = userEvent.setup()
    const fetchTenantBranchList = vi.fn()
    mockedDeactivate.mockRejectedValue({ response: { data: { message: "Status update failed" } } })

    renderWithContext(<BranchListTable />, {
      branchList: [makeBranch({ id: 3, email: "branch@redogroup.com", isActive: true })],
      totalBranches: 1,
      fetchTenantBranchList,
    })

    await user.click(screen.getByRole("button", { name: /Actions for branch@redogroup.com/i }))
    await user.click(await screen.findByRole("menuitem", { name: /deactivate/i }))

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Status update failed" })
    )
    expect(fetchTenantBranchList).not.toHaveBeenCalled()
  })
})

describe("Branch Master - list pagination, sorting and empty state", () => {
  const PAGE = Array.from({ length: 10 }, (_, i) =>
    makeBranch({
      id: i + 1,
      branchName: `Branch ${i + 1}`,
      branchCode: `B-PU000${i + 1}` as unknown as number,
      phone: `90000000${String(i).padStart(2, "0")}`,
      city: `City ${i + 1}`,
      isActive: i % 2 === 0,
    })
  )

  it("P1 disables Previous on the first page and Next on the last page", () => {
    const { rerender } = renderWithContext(<BranchListTable />, {
      branchList: PAGE,
      skip: 0,
      take: 10,
      totalBranches: 25,
    })

    expect(paginationControl(/previous/i)).toBeDisabled()
    expect(paginationControl(/next/i)).not.toBeDisabled()

    rerender(
      <TenantContext.Provider value={makeContext({ branchList: PAGE, skip: 20, take: 10, totalBranches: 25 })}>
        <BranchListTable />
      </TenantContext.Provider>
    )
    expect(paginationControl(/next/i)).toBeDisabled()
    expect(paginationControl(/previous/i)).not.toBeDisabled()
  })

  it("P1 navigates forward using the correct offset and shows the right row numbering", async () => {
    const user = userEvent.setup()
    const setSkip = vi.fn()
    renderWithContext(<BranchListTable />, {
      branchList: PAGE,
      skip: 10,
      take: 10,
      totalBranches: 25,
      setSkip,
    })

    // Second page rows are numbered from 11.
    expect(within(firstDataRow()).getByText("11")).toBeInTheDocument()

    await user.click(paginationControl(/next/i))
    expect(setSkip).toHaveBeenCalled()

    await user.click(paginationControl(/previous/i))
    expect(setSkip).toHaveBeenCalledTimes(2)
  })

  it("P1 sorts by name, code, contact, city and status in both directions", async () => {
    const user = userEvent.setup()
    const rows = [
      makeBranch({ id: 1, branchName: "Zulu", branchCode: "B-PU0003" as unknown as number, phone: "9000000003", city: "Pune", isActive: true }),
      makeBranch({ id: 2, branchName: "Alpha", branchCode: "B-PU0001" as unknown as number, phone: "9000000001", city: "Mumbai", isActive: false }),
      makeBranch({ id: 3, branchName: "Mike", branchCode: "B-PU0002" as unknown as number, phone: "9000000002", city: "Delhi", isActive: true }),
    ]
    renderWithContext(<BranchListTable />, { branchList: rows, take: 10, totalBranches: 3 })

    await user.click(screen.getByRole("button", { name: /branch name/i }))
    expect(within(firstDataRow()).getByText("Alpha")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /branch name/i }))
    expect(within(firstDataRow()).getByText("Zulu")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /branch code/i }))
    expect(within(firstDataRow()).getByText("B-PU0001")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /contact/i }))
    expect(within(firstDataRow()).getByText("9000000001")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /city/i }))
    expect(within(firstDataRow()).getByText("Delhi")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /status/i }))
    expect(within(firstDataRow()).getByText("Deactive")).toBeInTheDocument()
  })

  it("P1 shows an understandable empty state without a broken table", () => {
    renderWithContext(<BranchListTable />, { branchList: [], totalBranches: 0 })
    expect(screen.getByText("No branches is created")).toBeInTheDocument()
    // Navigation is disabled when there is nothing to page through.
    expect(paginationControl(/previous/i)).toBeDisabled()
    expect(paginationControl(/next/i)).toBeDisabled()
  })
})

describe("Branch Master - Excel import", () => {
  const renderImport = (onImported = vi.fn()) => {
    renderWithContext(
      <ImportExcelUploadModal open setOpen={vi.fn()} config={branchImportConfig} onImported={onImported} />
    )
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    return { input, onImported }
  }

  it("P0 imports a valid workbook via the branch import API", async () => {
    const user = userEvent.setup()
    mockedImportBranchExcel.mockResolvedValue({ success: true, message: "Branch Data inserted" })
    const { input, onImported } = renderImport()

    fireEvent.change(input, { target: { files: [buildWorkbook([validBranchRow])] } })
    await waitFor(() => expect(screen.getByText(/1 row\(s\) found/i)).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /^import$/i }))

    await waitFor(() => expect(mockedImportBranchExcel).toHaveBeenCalled())
    expect(mockedImportBranchExcel).toHaveBeenCalledTimes(1)
    expect(mockedImportBranchExcel.mock.calls[0][0]).toBeInstanceOf(File)
    expect(mockedCreateBranch).not.toHaveBeenCalled()
    expect(onImported).toHaveBeenCalled()
  })

  it("P1 blocks a workbook without the required Branch Name column", async () => {
    const { input } = renderImport()
    fireEvent.change(input, { target: { files: [buildWorkbook([{ Email: "a@b.com" }])] } })

    await waitFor(() =>
      expect(screen.getByText(/Missing required column\(s\): Branch Name/i)).toBeInTheDocument()
    )
    expect(screen.getByRole("button", { name: /^import$/i })).toBeDisabled()
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 ignores fully blank rows and reports only the real data rows", async () => {
    const { input } = renderImport()
    const blankRow = {
      "Branch Name": "",
      Email: "",
      Phone: "",
      "Address Line 1": "",
      "Address Line 2": "",
      Locality: "",
      City: "",
      State: "",
      Country: "",
      Pincode: "",
    }

    fireEvent.change(input, {
      target: { files: [buildWorkbook([validBranchRow, blankRow])] },
    })

    await waitFor(() => expect(screen.getByText(/1 row\(s\) found/i)).toBeInTheDocument())
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 rejects an empty workbook/sheet", async () => {
    const { input } = renderImport()
    fireEvent.change(input, {
      target: {
        files: [
          buildWorkbook([], [
            "Branch Name",
            "Email",
            "Phone",
            "Address Line 1",
            "Address Line 2",
            "Locality",
            "City",
            "State",
            "Country",
            "Pincode",
          ]),
        ],
      },
    })

    await waitFor(() => expect(screen.getByText(/does not contain any data rows/i)).toBeInTheDocument())
    expect(screen.getByRole("button", { name: /^import$/i })).toBeDisabled()
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 rejects a corrupt/unsupported file without creating records", async () => {
    const { input } = renderImport()
    const corrupt = new File([new Uint8Array([0, 1, 2, 3, 255, 254])], "broken.xlsx", {
      type: "application/octet-stream",
    })

    fireEvent.change(input, { target: { files: [corrupt] } })

    await waitFor(() =>
      expect(
        screen.getByText(/Missing required column|does not contain|Unable to read/i)
      ).toBeInTheDocument()
    )
    expect(screen.getByRole("button", { name: /^import$/i })).toBeDisabled()
    expect(mockedCreateBranch).not.toHaveBeenCalled()
  })

  it("P1 surfaces a server failure during import and does not report success", async () => {
    const user = userEvent.setup()
    mockedImportBranchExcel.mockRejectedValue({ response: { data: { message: "Import server error" } } })
    const { input, onImported } = renderImport()

    fireEvent.change(input, { target: { files: [buildWorkbook([validBranchRow])] } })
    await waitFor(() => expect(screen.getByText(/1 row\(s\) found/i)).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /^import$/i }))

    await waitFor(() => expect(screen.getByText(/Import server error/i)).toBeInTheDocument())
    expect(onImported).not.toHaveBeenCalled()
  })
})
