import { CreateBrandModal } from "@/components/BrandMaster/Modals/CreateBrandModal"
import { EditBrandModal } from "@/components/BrandMaster/Modals/EditBrandModal"
import { ViewBrandModal } from "@/components/BrandMaster/Modals/ViewBrandModal"
import { ConfirmBrandActionModal } from "@/components/BrandMaster/Modals/ConfirmBrandActionModal"
import BrandListTable from "@/components/BrandMaster/BrandListTable"
import { ImportExcelUploadModal } from "@/components/TenantUsers/Masters/Imports/ImportExcelUploadModal"
import { brandImportConfig } from "@/components/TenantUsers/Masters/Imports/importUploadConfigs"
import { toast } from "@/components/ui/toast"
import type { BrandListType } from "@/Types/brandMasterType"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as XLSX from "xlsx"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/endpoints", () => ({
  createBrand: vi.fn(),
  editBrand: vi.fn(),
  deactivateBrand: vi.fn(),
  activateBrand: vi.fn(),
  getBrandListWithoutPagination: vi.fn(),
  importBrandExcel: vi.fn(),
}))

vi.mock("@/components/ui/toast", () => ({
  toast: { add: vi.fn() },
}))

import {
  activateBrand,
  createBrand,
  deactivateBrand,
  editBrand,
  getBrandListWithoutPagination,
  importBrandExcel,
} from "@/api/endpoints"

const mockedCreateBrand = vi.mocked(createBrand)
const mockedEditBrand = vi.mocked(editBrand)
const mockedDeactivate = vi.mocked(deactivateBrand)
const mockedActivate = vi.mocked(activateBrand)
const mockedList = vi.mocked(getBrandListWithoutPagination)
const mockedImport = vi.mocked(importBrandExcel)
const mockedToast = vi.mocked(toast.add)

const makeBrand = (over: Partial<BrandListType>): BrandListType => ({
  id: 1,
  brandCode: "CODE",
  brandName: "Brand",
  isActive: true,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...over,
})

const NAMES = ["Zulu", "Alpha", "Mike", "Bravo", "Yankee", "Charlie", "Xray", "Delta", "Whiskey", "Echo", "Victor", "Foxtrot"]
const BRANDS: BrandListType[] = NAMES.map((name, i) =>
  makeBrand({
    id: i + 1,
    brandName: name,
    brandCode: `C${String(i + 1).padStart(2, "0")}`,
    isActive: i % 3 !== 0,
    createdAt: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
    updatedAt: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
  })
)

const firstDataRow = () => {
  const rows = screen.getAllByRole("row")
  return rows[1]
}

const buildWorkbook = (rows: Record<string, unknown>[], headers?: string[]) => {
  const wb = XLSX.utils.book_new()
  const ws = rows.length
    ? XLSX.utils.json_to_sheet(rows, headers ? { header: headers } : undefined)
    : XLSX.utils.aoa_to_sheet([headers ?? []])
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1")
  const data = XLSX.write(wb, { type: "array", bookType: "xlsx" })
  return new File([data], "brand-import.xlsx", {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  })
}

const validRow = {
  Brand_Names: "Test Brand",
  Brand_Codes: "TESTB",
  Model_Names: "Test Model",
  Model_Codes: "TESTM",
  Body_Type: "HATCHBACK",
  Variant_Names: "Test Variant",
  Variant_Codes: "TESTV",
  Fuel_Type: "Petrol",
  Transmission_Type: "Manual",
  Production_From: "2024-01-01",
  Production_To: "2025-12-31",
  Is_Active: "Yes",
}

beforeEach(() => {
  vi.clearAllMocks()
  mockedList.mockResolvedValue({ success: true, data: [] })
})

describe("Brand Master - create", () => {
  it("P0 creates a brand, toasts success and notifies the list to refresh", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreateBrand.mockResolvedValue({ success: true, message: "Brand Honda is Created" })

    render(<CreateBrandModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create brand/i }))
    await user.type(screen.getByPlaceholderText("e.g. HONDA"), "HONDA")
    await user.type(screen.getByPlaceholderText("e.g. Honda"), "Honda")
    await user.click(screen.getAllByRole("button", { name: /create brand/i }).at(-1)!)

    await waitFor(() => expect(mockedCreateBrand).toHaveBeenCalledWith({ brandCode: "HONDA", brandName: "Honda" }))
    expect(onCreated).toHaveBeenCalledTimes(1)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Brand Honda is Created" })
  })

  it("P0 blocks submission when required fields are empty", async () => {
    const user = userEvent.setup()
    render(<CreateBrandModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create brand/i }))

    const code = screen.getByPlaceholderText("e.g. HONDA")
    const name = screen.getByPlaceholderText("e.g. Honda")
    expect(code).toBeRequired()
    expect(name).toBeRequired()
    expect((code as HTMLInputElement).checkValidity()).toBe(false)
    expect((name as HTMLInputElement).checkValidity()).toBe(false)
  })

  it("P1 shows an error and does not refresh when the API rejects a duplicate code", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreateBrand.mockResolvedValue({ success: false, message: "Brand already exists with name Honda" })

    render(<CreateBrandModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create brand/i }))
    await user.type(screen.getByPlaceholderText("e.g. HONDA"), "HONDA")
    await user.type(screen.getByPlaceholderText("e.g. Honda"), "Honda")
    await user.click(screen.getAllByRole("button", { name: /create brand/i }).at(-1)!)

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Brand already exists with name Honda" })
    )
    expect(onCreated).not.toHaveBeenCalled()
  })

  it("P1 cancel does not save anything", async () => {
    const user = userEvent.setup()
    render(<CreateBrandModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create brand/i }))
    await user.type(screen.getByPlaceholderText("e.g. HONDA"), "HONDA")
    await user.type(screen.getByPlaceholderText("e.g. Honda"), "Honda")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedCreateBrand).not.toHaveBeenCalled()
  })

  it("P1 surfaces a network/server error while creating", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreateBrand.mockRejectedValue({ response: { data: { message: "Server error" } } })

    render(<CreateBrandModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create brand/i }))
    await user.type(screen.getByPlaceholderText("e.g. HONDA"), "HONDA")
    await user.type(screen.getByPlaceholderText("e.g. Honda"), "Honda")
    await user.click(screen.getAllByRole("button", { name: /create brand/i }).at(-1)!)

    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Server error" }))
    expect(onCreated).not.toHaveBeenCalled()
  })
})

describe("Brand Master - view and edit", () => {
  it("P1 shows the selected brand's name, code, status and dates in the view modal", () => {
    render(<ViewBrandModal brand={makeBrand({ brandName: "Honda", brandCode: "HONDA", isActive: false })} open onClose={vi.fn()} />)
    expect(screen.getByText("Honda")).toBeInTheDocument()
    expect(screen.getByText("HONDA")).toBeInTheDocument()
    expect(screen.getByText("Inactive")).toBeInTheDocument()
    expect(screen.getAllByText("01 Jan 2026").length).toBeGreaterThanOrEqual(1)
  })

  it("P0 edits the brand name and code, saves and refreshes", async () => {
    const user = userEvent.setup()
    const onUpdated = vi.fn()
    const onClose = vi.fn()
    mockedEditBrand.mockResolvedValue({ success: true, message: "Brand updated" })

    render(<EditBrandModal brand={makeBrand({ id: 5, brandName: "Honda", brandCode: "HONDA" })} open onClose={onClose} onUpdated={onUpdated} />)

    const nameInput = screen.getByPlaceholderText("e.g. Honda")
    const codeInput = screen.getByPlaceholderText("e.g. HONDA")
    await user.clear(nameInput)
    await user.type(nameInput, "Honda Motors")
    await user.clear(codeInput)
    await user.type(codeInput, "HONDA2")
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() => expect(mockedEditBrand).toHaveBeenCalledWith({ brandCode: "HONDA2", brandName: "Honda Motors" }, 5))
    expect(onUpdated).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it("P1 cancel on edit does not save", async () => {
    const user = userEvent.setup()
    render(<EditBrandModal brand={makeBrand({ id: 5, brandName: "Honda", brandCode: "HONDA" })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await user.type(screen.getByPlaceholderText("e.g. Honda"), " Changed")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedEditBrand).not.toHaveBeenCalled()
  })

  it("P1 surfaces an error while editing fails", async () => {
    const user = userEvent.setup()
    mockedEditBrand.mockRejectedValue({ response: { data: { message: "Network down" } } })
    render(<EditBrandModal brand={makeBrand({ id: 5, brandName: "Honda", brandCode: "HONDA" })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /save changes/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Network down" }))
  })
})

describe("Brand Master - status", () => {
  it("P0 deactivates a brand after confirmation and refreshes", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedDeactivate.mockResolvedValue({ success: true, message: "Brand Honda is deactivated" })

    render(
      <ConfirmBrandActionModal
        confirmAction={{ type: "deactivate", brandId: 3, brandName: "Honda" }}
        open
        onClose={vi.fn()}
        onDone={onDone}
      />
    )
    await user.click(screen.getByRole("button", { name: /deactivate brand/i }))
    await waitFor(() => expect(mockedDeactivate).toHaveBeenCalledWith(3))
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Brand Honda is deactivated" })
  })

  it("P0 reactivates a brand after confirmation and refreshes", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedActivate.mockResolvedValue({ success: true, message: "Brand Honda is activated" })

    render(
      <ConfirmBrandActionModal
        confirmAction={{ type: "activate", brandId: 4, brandName: "Honda" }}
        open
        onClose={vi.fn()}
        onDone={onDone}
      />
    )
    await user.click(screen.getByRole("button", { name: /activate brand/i }))
    await waitFor(() => expect(mockedActivate).toHaveBeenCalledWith(4))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it("P1 cancel on status change does not call the API", async () => {
    const user = userEvent.setup()
    render(
      <ConfirmBrandActionModal
        confirmAction={{ type: "deactivate", brandId: 3, brandName: "Honda" }}
        open
        onClose={vi.fn()}
        onDone={vi.fn()}
      />
    )
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedDeactivate).not.toHaveBeenCalled()
  })

  it("P1 surfaces an error if the status change fails", async () => {
    const user = userEvent.setup()
    mockedDeactivate.mockRejectedValue({ response: { data: { message: "Request failed" } } })
    render(
      <ConfirmBrandActionModal
        confirmAction={{ type: "deactivate", brandId: 3, brandName: "Honda" }}
        open
        onClose={vi.fn()}
        onDone={vi.fn()}
      />
    )
    await user.click(screen.getByRole("button", { name: /deactivate brand/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Request failed" }))
  })
})

describe("Brand Master - list sorting, pagination and refresh", () => {
  it("P1 sorts by name, code, status and created date correctly", async () => {
    const user = userEvent.setup()
    mockedList.mockResolvedValue({ success: true, data: BRANDS })
    render(<BrandListTable />)
    await waitFor(() => expect(screen.getByText("Zulu")).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /brand name/i }))
    expect(within(firstDataRow()).getByText("Alpha")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /brand name/i }))
    expect(within(firstDataRow()).getByText("Zulu")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /brand code/i }))
    expect(within(firstDataRow()).getByText("C01")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /status/i }))
    expect(within(firstDataRow()).getByText("Inactive")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /created/i }))
    expect(within(firstDataRow()).getByText("01 Jan 2026")).toBeInTheDocument()
  })

  it("P1 paginates the list (9 per page) and shows the expected brands", async () => {
    const user = userEvent.setup()
    mockedList.mockResolvedValue({ success: true, data: BRANDS })
    render(<BrandListTable />)
    await waitFor(() => expect(screen.getByText("Zulu")).toBeInTheDocument())

    expect(screen.queryByText("Echo")).not.toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: "2" }))

    await waitFor(() => expect(screen.getByText("Echo")).toBeInTheDocument())
    expect(screen.getByText("Victor")).toBeInTheDocument()
    expect(screen.getByText("Foxtrot")).toBeInTheDocument()
    expect(screen.queryByText("Zulu")).not.toBeInTheDocument()
    expect(within(firstDataRow()).getByText("10")).toBeInTheDocument()
  })

  it("P0 refreshes the list when refreshKey changes", async () => {
    mockedList.mockResolvedValueOnce({ success: true, data: [makeBrand({ id: 1, brandName: "Honda", brandCode: "HONDA" })] })
    mockedList.mockResolvedValueOnce({
      success: true,
      data: [
        makeBrand({ id: 1, brandName: "Honda", brandCode: "HONDA" }),
        makeBrand({ id: 2, brandName: "Toyota", brandCode: "TOYOTA" }),
      ],
    })
    const { rerender } = render(<BrandListTable refreshKey={0} />)
    await waitFor(() => expect(screen.getByText("Honda")).toBeInTheDocument())
    expect(screen.queryByText("Toyota")).not.toBeInTheDocument()

    rerender(<BrandListTable refreshKey={1} />)
    await waitFor(() => expect(screen.getByText("Toyota")).toBeInTheDocument())
  })

  it("P1 shows an error toast when the list request fails", async () => {
    mockedList.mockRejectedValue({ response: { data: { message: "Unable to load brands" } } })
    render(<BrandListTable />)
    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Unable to load brands" })
    )
  })

  it("P1 shows the empty state when there are no brands", async () => {
    mockedList.mockResolvedValue({ success: true, data: [] })
    render(<BrandListTable />)
    await waitFor(() => expect(screen.getByText("No brands created yet")).toBeInTheDocument())
  })
})

describe("Brand Master - Excel import", () => {
  const renderImport = (onImported = vi.fn()) => {
    render(<ImportExcelUploadModal open setOpen={vi.fn()} config={brandImportConfig} onImported={onImported} />)
    const input = document.querySelector('input[type="file"]') as HTMLInputElement
    return { input, onImported }
  }

  it("P0 imports a valid workbook and reports inserted records", async () => {
    const user = userEvent.setup()
    mockedImport.mockResolvedValue({
      success: true,
      message: "Brands, models and variants imported successfully",
      result: { brandsInserted: 1, modelsInserted: 1, variantsInserted: 1 },
    })
    const { input, onImported } = renderImport()

    fireEvent.change(input, { target: { files: [buildWorkbook([validRow])] } })
    await waitFor(() => expect(screen.getByText(/1 row\(s\) found/i)).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /^import$/i }))
    await waitFor(() => expect(mockedImport).toHaveBeenCalledTimes(1))
    expect(onImported).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Brands, models and variants imported successfully" }))
    expect(screen.getByText("1 brand(s), 1 model(s), 1 variant(s) imported.")).toBeInTheDocument()
  })

  it("P1 rejects a workbook with missing required columns without calling the API", async () => {
    const { input } = renderImport()
    fireEvent.change(input, { target: { files: [buildWorkbook([{ Brand_Names: "Only brand" }])] } })

    await waitFor(() => expect(screen.getByText(/Missing required column\(s\)/i)).toBeInTheDocument())
    expect(mockedImport).not.toHaveBeenCalled()
  })

  it("P1 rejects an empty workbook", async () => {
    const { input } = renderImport()
    fireEvent.change(input, { target: { files: [buildWorkbook([], ["Brand_Names", "Brand_Codes"])] } })
    await waitFor(() => expect(screen.getByText(/does not contain any data rows/i)).toBeInTheDocument())
    expect(mockedImport).not.toHaveBeenCalled()
  })

  it("P1 surfaces an import request failure", async () => {
    const user = userEvent.setup()
    mockedImport.mockRejectedValue({ response: { data: { message: "Server error during import" } } })
    const { input, onImported } = renderImport()
    fireEvent.change(input, { target: { files: [buildWorkbook([validRow])] } })
    await waitFor(() => expect(screen.getByText(/1 row\(s\) found/i)).toBeInTheDocument())
    await user.click(screen.getByRole("button", { name: /^import$/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Server error during import" }))
    expect(onImported).not.toHaveBeenCalled()
  })
})
