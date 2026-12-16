import { CreateVariantModal } from "@/components/VariantMaster/Modals/CreateVariantModal"
import { EditVariantModal } from "@/components/VariantMaster/Modals/EditVariantModal"
import { ViewVariantModal } from "@/components/VariantMaster/Modals/ViewVariantModal"
import { ConfirmVariantActionModal } from "@/components/VariantMaster/Modals/ConfirmVariantActionModal"
import VariantMasterListTable from "@/components/VariantMaster/VariantMasterListTable"
import { toast } from "@/components/ui/toast"
import type { BrandListType } from "@/Types/brandMasterType"
import type { ModelListType } from "@/Types/modelMasterType"
import type { VariantListType } from "@/Types/variantMasterType"
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/endpoints", () => ({
  createVariant: vi.fn(),
  editVariant: vi.fn(),
  deactivateVariant: vi.fn(),
  activateVariant: vi.fn(),
  getVariantListWithoutPagination: vi.fn(),
  getModelListWithoutPagination: vi.fn(),
  getBrandListWithoutPagination: vi.fn(),
}))

vi.mock("@/components/ui/toast", () => ({
  toast: { add: vi.fn() },
}))

import {
  activateVariant,
  createVariant,
  deactivateVariant,
  editVariant,
  getBrandListWithoutPagination,
  getModelListWithoutPagination,
  getVariantListWithoutPagination,
} from "@/api/endpoints"

const mockedCreate = vi.mocked(createVariant)
const mockedEdit = vi.mocked(editVariant)
const mockedDeactivate = vi.mocked(deactivateVariant)
const mockedActivate = vi.mocked(activateVariant)
const mockedVariantList = vi.mocked(getVariantListWithoutPagination)
const mockedModelList = vi.mocked(getModelListWithoutPagination)
const mockedBrandList = vi.mocked(getBrandListWithoutPagination)
const mockedToast = vi.mocked(toast.add)

const makeBrand = (id: number, brandName: string, brandCode: string): BrandListType => ({
  id, brandName, brandCode, isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
})

const makeModel = (over: Partial<ModelListType>): ModelListType => ({
  id: 1, brandId: 1, modelCode: "CITY", modelName: "City", bodyType: "SEDAN",
  isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z", ...over,
})

const makeVariant = (over: Partial<VariantListType>): VariantListType => ({
  id: 1, modelId: 1, variantCode: "VX", variantName: "VX Petrol MT", fuelType: "Petrol",
  transmissionType: "Manual", productionFrom: "2024-01-01T00:00:00.000Z", productionTo: null,
  isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z", ...over,
})

const BRANDS = [makeBrand(1, "Honda", "HONDA"), makeBrand(2, "Toyota", "TOYOTA"), makeBrand(3, "Tata", "TATA")]
const MODELS = [
  makeModel({ id: 1, brandId: 1, modelCode: "CITY", modelName: "City" }),
  makeModel({ id: 2, brandId: 2, modelCode: "COROLLA", modelName: "Corolla" }),
  makeModel({ id: 3, brandId: 3, modelCode: "NEXON", modelName: "Nexon", bodyType: "SUV" }),
]

const NAMES = ["Zulu", "Alpha", "Mike", "Bravo", "Yankee", "Charlie", "Xray", "Delta", "Whiskey", "Echo", "Victor", "Foxtrot"]
const VARIANTS: VariantListType[] = NAMES.map((name, i) =>
  makeVariant({
    id: i + 1,
    variantName: name,
    variantCode: `V${String(i + 1).padStart(2, "0")}`,
    modelId: MODELS[i % MODELS.length].id,
    fuelType: i % 2 === 0 ? "Petrol" : "Diesel",
    transmissionType: i % 2 === 0 ? "Automatic" : "Manual",
    productionFrom: `2026-01-${String(12 - i).padStart(2, "0")}T00:00:00.000Z`,
    isActive: i % 3 !== 0,
    createdAt: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
    updatedAt: `2026-01-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`,
  })
)

const firstDataRow = () => screen.getAllByRole("row")[1]

async function chooseOption(user: ReturnType<typeof userEvent.setup>, comboboxIndex: number, optionName: RegExp) {
  const comboboxes = screen.getAllByRole("combobox")
  await user.click(comboboxes[comboboxIndex])
  const option = await screen.findByRole("option", { name: optionName })
  await user.click(option)
}

const dateInput = (name: "productionFrom" | "productionTo") =>
  document.querySelector(`input[name="${name}"]`) as HTMLInputElement

const createDate = (name: "productionFrom" | "productionTo", value: string) =>
  fireEvent.change(dateInput(name), { target: { value } })

beforeEach(() => {
  vi.clearAllMocks()
  mockedBrandList.mockResolvedValue({ success: true, data: BRANDS })
  mockedModelList.mockResolvedValue({ success: true, data: MODELS })
  mockedVariantList.mockResolvedValue({ success: true, data: [] })
})

describe("Variant Master - create", () => {
  it("P0 creates a variant with model, code, name, fuel, transmission and start date", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreate.mockResolvedValue({ success: true, message: "Variant VX Petrol MT is created of model City" })

    render(<CreateVariantModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda City - CITY/i)
    await chooseOption(user, 1, /^Petrol$/i)
    await chooseOption(user, 2, /^Manual$/i)
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Petrol MT")
    createDate("productionFrom", "2024-01-01")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    await waitFor(() =>
      expect(mockedCreate).toHaveBeenCalledWith({
        modelId: "1",
        variantCode: "VX",
        variantName: "VX Petrol MT",
        fuelType: "Petrol",
        transmisstionType: "Manual",
        productionFrom: "2024-01-01T00:00:00.000Z",
        productionTo: null,
      })
    )
    expect(onCreated).toHaveBeenCalledTimes(1)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Variant VX Petrol MT is created of model City" })
  })

  it("P0 blocks saving when a required field is blank", async () => {
    const user = userEvent.setup()
    render(<CreateVariantModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    expect(screen.getByPlaceholderText("e.g. VX")).toBeRequired()
    expect(screen.getByPlaceholderText("e.g. VX Petrol MT")).toBeRequired()
    expect(dateInput("productionFrom")).toBeRequired()

    createDate("productionFrom", "2024-01-01")
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Petrol MT")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    const form = document.getElementById("variant-create-form") as HTMLFormElement
    expect(form.checkValidity()).toBe(false)
    expect(mockedCreate).not.toHaveBeenCalled()
  })

  it("P0 allows the optional production end date to be omitted", async () => {
    const user = userEvent.setup()
    mockedCreate.mockResolvedValue({ success: true, message: "created" })
    render(<CreateVariantModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda City - CITY/i)
    await chooseOption(user, 1, /^Petrol$/i)
    await chooseOption(user, 2, /^Manual$/i)
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Petrol MT")
    createDate("productionFrom", "2024-01-01")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    await waitFor(() => expect(mockedCreate).toHaveBeenCalled())
    expect(vi.mocked(mockedCreate).mock.calls[0][0]).toMatchObject({ productionTo: null })
  })

  it("P1 shows an error and does not refresh when the API rejects a duplicate variant", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreate.mockResolvedValue({ success: false, message: "Variant VX with fuel type Petrol already exists for this model." })
    render(<CreateVariantModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda City - CITY/i)
    await chooseOption(user, 1, /^Petrol$/i)
    await chooseOption(user, 2, /^Manual$/i)
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Petrol MT")
    createDate("productionFrom", "2024-01-01")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({
        type: "error",
        description: "Variant VX with fuel type Petrol already exists for this model.",
      })
    )
    expect(onCreated).not.toHaveBeenCalled()
  })

  it("P1 cancel on create does not save", async () => {
    const user = userEvent.setup()
    render(<CreateVariantModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedCreate).not.toHaveBeenCalled()
  })

  it("P1 surfaces a create request failure", async () => {
    const user = userEvent.setup()
    mockedCreate.mockRejectedValue({ response: { data: { message: "Network error" } } })
    render(<CreateVariantModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda City - CITY/i)
    await chooseOption(user, 1, /^Petrol$/i)
    await chooseOption(user, 2, /^Manual$/i)
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Petrol MT")
    createDate("productionFrom", "2024-01-01")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Network error" }))
  })

  it("P1 does not apply any client-side uniqueness check (same code can be submitted)", async () => {
    const user = userEvent.setup()
    mockedCreate.mockResolvedValue({ success: true, message: "created" })
    render(<CreateVariantModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create variant/i }))
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda City - CITY/i)
    await chooseOption(user, 1, /^Diesel$/i)
    await chooseOption(user, 2, /^Manual$/i)
    await user.type(screen.getByPlaceholderText("e.g. VX"), "VX")
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), "VX Diesel")
    createDate("productionFrom", "2024-01-01")
    await user.click(screen.getAllByRole("button", { name: /create variant/i }).at(-1)!)

    await waitFor(() => expect(mockedCreate).toHaveBeenCalledWith(expect.objectContaining({ variantCode: "VX", fuelType: "Diesel" })))
  })
})

describe("Variant Master - view and edit", () => {
  it("P1 view shows variant code, name, model, fuel, transmission, dates and status", () => {
    render(
      <ViewVariantModal
        variant={makeVariant({ variantName: "VX Petrol MT", variantCode: "VX", fuelType: "Petrol", transmissionType: "Manual", isActive: false })}
        modelName="Honda City - CITY"
        open
        onClose={vi.fn()}
      />
    )
    expect(screen.getByText("VX Petrol MT")).toBeInTheDocument()
    expect(screen.getByText("VX")).toBeInTheDocument()
    expect(screen.getByText("Honda City - CITY")).toBeInTheDocument()
    expect(screen.getByText("Petrol")).toBeInTheDocument()
    expect(screen.getByText("Manual")).toBeInTheDocument()
    expect(screen.getByText("01 Jan 2024")).toBeInTheDocument()
    expect(screen.getByText("Inactive")).toBeInTheDocument()
  })

  it("P0 edits name, fuel and transmission and refreshes", async () => {
    const user = userEvent.setup()
    const onUpdated = vi.fn()
    const onClose = vi.fn()
    mockedEdit.mockResolvedValue({ success: true, message: "Variant updated" })

    render(
      <EditVariantModal
        variant={makeVariant({ id: 7, variantName: "VX", variantCode: "VX" })}
        open
        onClose={onClose}
        onUpdated={onUpdated}
      />
    )
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    const nameInput = screen.getByPlaceholderText("e.g. VX Petrol MT")
    await user.clear(nameInput)
    await user.type(nameInput, "VX 2026")
    await chooseOption(user, 1, /^Diesel$/i)
    await chooseOption(user, 2, /^Automatic$/i)
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith(
        {
          modelId: "1",
          variantCode: "VX",
          variantName: "VX 2026",
          fuelType: "Diesel",
          transmisstionType: "Automatic",
          productionFrom: "2024-01-01T00:00:00.000Z",
          productionTo: null,
        },
        7
      )
    )
    expect(onUpdated).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it("P0 sends an unused variant code to the API when the code is edited", async () => {
    const user = userEvent.setup()
    mockedEdit.mockResolvedValue({ success: true, message: "Variant updated" })
    render(
      <EditVariantModal variant={makeVariant({ id: 7, variantCode: "VX" })} open onClose={vi.fn()} onUpdated={vi.fn()} />
    )
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    const codeInput = screen.getByPlaceholderText("e.g. VX")
    await user.clear(codeInput)
    await user.type(codeInput, "VX2")
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() => expect(mockedEdit).toHaveBeenCalledWith(expect.objectContaining({ variantCode: "VX2" }), 7))
  })

  it("P1 edits production dates and can clear the optional end date", async () => {
    const user = userEvent.setup()
    mockedEdit.mockResolvedValue({ success: true, message: "Variant updated" })
    render(
      <EditVariantModal
        variant={makeVariant({ id: 7, productionFrom: "2024-01-01T00:00:00.000Z", productionTo: "2024-12-31T00:00:00.000Z" })}
        open
        onClose={vi.fn()}
        onUpdated={vi.fn()}
      />
    )
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    createDate("productionFrom", "2024-02-01")
    createDate("productionTo", "2025-05-31")
    await user.click(screen.getByRole("button", { name: /save changes/i }))
    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith(
        expect.objectContaining({
          productionFrom: "2024-02-01T00:00:00.000Z",
          productionTo: "2025-05-31T00:00:00.000Z",
        }),
        7
      )
    )

    createDate("productionTo", "")
    await user.click(screen.getByRole("button", { name: /save changes/i }))
    await waitFor(() => expect(mockedEdit).toHaveBeenLastCalledWith(expect.objectContaining({ productionTo: null }), 7))
  })

  it("P1 currently submits an end-before-start range (rule not enforced)", async () => {
    const user = userEvent.setup()
    mockedEdit.mockResolvedValue({ success: true, message: "Variant updated" })
    render(
      <EditVariantModal variant={makeVariant({ id: 7 })} open onClose={vi.fn()} onUpdated={vi.fn()} />
    )
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())

    createDate("productionFrom", "2026-06-01")
    createDate("productionTo", "2025-01-01")
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith(
        expect.objectContaining({
          productionFrom: "2026-06-01T00:00:00.000Z",
          productionTo: "2025-01-01T00:00:00.000Z",
        }),
        7
      )
    )
  })

  it("P1 cancel on edit does not save", async () => {
    const user = userEvent.setup()
    render(<EditVariantModal variant={makeVariant({ id: 7 })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())
    await user.type(screen.getByPlaceholderText("e.g. VX Petrol MT"), " Changed")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedEdit).not.toHaveBeenCalled()
  })

  it("P1 surfaces an edit request failure", async () => {
    const user = userEvent.setup()
    mockedEdit.mockRejectedValue({ response: { data: { message: "Request failed" } } })
    render(<EditVariantModal variant={makeVariant({ id: 7 })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedModelList).toHaveBeenCalled())
    await user.click(screen.getByRole("button", { name: /save changes/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Request failed" }))
  })
})

describe("Variant Master - status", () => {
  it("P0 deactivates a variant after confirmation and refreshes", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedDeactivate.mockResolvedValue({ success: true, message: "Variant VX is deactivated" })
    render(
      <ConfirmVariantActionModal
        confirmAction={{ type: "deactivate", variantId: 7, variantName: "VX" }}
        open
        onClose={vi.fn()}
        onDone={onDone}
      />
    )
    await user.click(screen.getByRole("button", { name: /deactivate variant/i }))
    await waitFor(() => expect(mockedDeactivate).toHaveBeenCalledWith(7))
    expect(onDone).toHaveBeenCalledTimes(1)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Variant VX is deactivated" })
  })

  it("P0 reactivates a variant after confirmation and refreshes", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedActivate.mockResolvedValue({ success: true, message: "Variant VX is activated" })
    render(
      <ConfirmVariantActionModal
        confirmAction={{ type: "activate", variantId: 8, variantName: "VX" }}
        open
        onClose={vi.fn()}
        onDone={onDone}
      />
    )
    await user.click(screen.getByRole("button", { name: /activate variant/i }))
    await waitFor(() => expect(mockedActivate).toHaveBeenCalledWith(8))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it("P1 cancel on status change does not call the API", async () => {
    const user = userEvent.setup()
    render(
      <ConfirmVariantActionModal
        confirmAction={{ type: "deactivate", variantId: 7, variantName: "VX" }}
        open
        onClose={vi.fn()}
        onDone={vi.fn()}
      />
    )
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedDeactivate).not.toHaveBeenCalled()
  })

  it("P1 surfaces a status change failure", async () => {
    const user = userEvent.setup()
    mockedDeactivate.mockRejectedValue({ response: { data: { message: "Status change failed" } } })
    render(
      <ConfirmVariantActionModal
        confirmAction={{ type: "deactivate", variantId: 7, variantName: "VX" }}
        open
        onClose={vi.fn()}
        onDone={vi.fn()}
      />
    )
    await user.click(screen.getByRole("button", { name: /deactivate variant/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Status change failed" }))
  })
})

describe("Variant Master - list sorting, pagination and refresh", () => {
  it("P1 sorts by all eight columns", async () => {
    const user = userEvent.setup()
    mockedVariantList.mockResolvedValue({ success: true, data: VARIANTS })
    render(<VariantMasterListTable />)
    await waitFor(() => expect(screen.getByText("Zulu")).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /variant name/i }))
    expect(within(firstDataRow()).getByText("Alpha")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /variant name/i }))
    expect(within(firstDataRow()).getByText("Zulu")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /variant code/i }))
    expect(within(firstDataRow()).getByText("V01")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^model$/i }))
    expect(within(firstDataRow()).getByText("Honda City - CITY")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /fuel type/i }))
    expect(within(firstDataRow()).getByText("Diesel")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /transmission/i }))
    expect(within(firstDataRow()).getByText("Automatic")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /production/i }))
    expect(within(firstDataRow()).getByText("Foxtrot")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /status/i }))
    expect(within(firstDataRow()).getByText("Inactive")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /created/i }))
    expect(within(firstDataRow()).getByText("01 Jan 2026")).toBeInTheDocument()
  })

  it("P1 paginates (9 per page) and shows the expected variants", async () => {
    const user = userEvent.setup()
    mockedVariantList.mockResolvedValue({ success: true, data: VARIANTS })
    render(<VariantMasterListTable />)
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
    mockedVariantList.mockResolvedValueOnce({ success: true, data: [makeVariant({ id: 1, variantName: "VX", variantCode: "VX1" })] })
    mockedVariantList.mockResolvedValueOnce({
      success: true,
      data: [makeVariant({ id: 1, variantName: "VX", variantCode: "VX1" }), makeVariant({ id: 2, variantName: "ZX", variantCode: "ZX1" })],
    })
    const { rerender } = render(<VariantMasterListTable refreshKey={0} />)
    await waitFor(() => expect(screen.getByText("VX")).toBeInTheDocument())
    expect(screen.queryByText("ZX")).not.toBeInTheDocument()

    rerender(<VariantMasterListTable refreshKey={1} />)
    await waitFor(() => expect(screen.getByText("ZX")).toBeInTheDocument())
  })

  it("P1 shows an error toast when the list request fails", async () => {
    mockedVariantList.mockRejectedValue({ response: { data: { message: "Unable to load variants" } } })
    render(<VariantMasterListTable />)
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Unable to load variants" }))
  })

  it("P1 shows the empty state", async () => {
    mockedVariantList.mockResolvedValue({ success: true, data: [] })
    render(<VariantMasterListTable />)
    await waitFor(() => expect(screen.getByText("No variants created yet")).toBeInTheDocument())
  })
})
