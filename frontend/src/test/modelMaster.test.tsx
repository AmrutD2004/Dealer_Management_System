import { CreateModelModal } from "@/components/ModelMaster/Modals/CreateModelModal"
import { EditModelModal } from "@/components/ModelMaster/Modals/EditModelModal"
import { ViewModelModal } from "@/components/ModelMaster/Modals/ViewModelModal"
import { ConfirmModelActionModal } from "@/components/ModelMaster/Modals/ConfirmModelActionModal"
import ModelMasterListTable from "@/components/ModelMaster/ModelMasterListTable"
import { toast } from "@/components/ui/toast"
import type { BrandListType } from "@/Types/brandMasterType"
import type { ModelListType } from "@/Types/modelMasterType"
import { render, screen, waitFor, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { beforeEach, describe, expect, it, vi } from "vitest"

vi.mock("@/api/endpoints", () => ({
  createModel: vi.fn(),
  editModel: vi.fn(),
  deactivateModel: vi.fn(),
  activateModel: vi.fn(),
  getModelListWithoutPagination: vi.fn(),
  getBrandListWithoutPagination: vi.fn(),
}))

vi.mock("@/components/ui/toast", () => ({
  toast: { add: vi.fn() },
}))

import {
  activateModel,
  createModel,
  deactivateModel,
  editModel,
  getBrandListWithoutPagination,
  getModelListWithoutPagination,
} from "@/api/endpoints"

const mockedCreate = vi.mocked(createModel)
const mockedEdit = vi.mocked(editModel)
const mockedDeactivate = vi.mocked(deactivateModel)
const mockedActivate = vi.mocked(activateModel)
const mockedModelList = vi.mocked(getModelListWithoutPagination)
const mockedBrandList = vi.mocked(getBrandListWithoutPagination)
const mockedToast = vi.mocked(toast.add)

const makeBrand = (id: number, brandName: string, brandCode: string, isActive = true): BrandListType => ({
  id, brandName, brandCode, isActive, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z",
})

const BRANDS = [makeBrand(1, "Honda", "HONDA"), makeBrand(2, "Toyota", "TOYOTA"), makeBrand(3, "Tata Motors", "TATA")]

const makeModel = (over: Partial<ModelListType>): ModelListType => ({
  id: 1, brandId: 1, modelCode: "MODEL", modelName: "Model", bodyType: "SEDAN",
  isActive: true, createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z", ...over,
})

const NAMES = ["Zulu", "Alpha", "Mike", "Bravo", "Yankee", "Charlie", "Xray", "Delta", "Whiskey", "Echo", "Victor", "Foxtrot"]
const MODELS: ModelListType[] = NAMES.map((name, i) =>
  makeModel({
    id: i + 1,
    modelName: name,
    modelCode: `M${String(i + 1).padStart(2, "0")}`,
    brandId: BRANDS[i % BRANDS.length].id,
    bodyType: i % 2 === 0 ? "SEDAN" : "HATCHBACK",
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

beforeEach(() => {
  vi.clearAllMocks()
  mockedBrandList.mockResolvedValue({ success: true, data: BRANDS })
  mockedModelList.mockResolvedValue({ success: true, data: [] })
})

describe("Model Master - create", () => {
  it("P0 creates a model with brand, body type, code and name and refreshes", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreate.mockResolvedValue({ success: true, message: "Model City is created of brand Honda" })

    render(<CreateModelModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda - HONDA/i)
    await chooseOption(user, 1, /^Sedan$/i)
    await user.type(screen.getByPlaceholderText("e.g. CITY"), "CITY")
    await user.type(screen.getByPlaceholderText("e.g. Honda City"), "Honda City")
    await user.click(screen.getAllByRole("button", { name: /create model/i }).at(-1)!)

    await waitFor(() =>
      expect(mockedCreate).toHaveBeenCalledWith({ brandId: "1", modelCode: "CITY", modelName: "Honda City", bodyType: "SEDAN" })
    )
    expect(onCreated).toHaveBeenCalledTimes(1)
    expect(mockedToast).toHaveBeenCalledWith({ type: "success", description: "Model City is created of brand Honda" })
  })

  it("P0 requires code and name (native required) and guards missing selects", async () => {
    const user = userEvent.setup()
    render(<CreateModelModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    expect(screen.getByPlaceholderText("e.g. CITY")).toBeRequired()
    expect(screen.getByPlaceholderText("e.g. Honda City")).toBeRequired()
    expect((screen.getByPlaceholderText("e.g. CITY") as HTMLInputElement).checkValidity()).toBe(false)

    await user.type(screen.getByPlaceholderText("e.g. CITY"), "CITY")
    await user.type(screen.getByPlaceholderText("e.g. Honda City"), "Honda City")
    await user.click(screen.getAllByRole("button", { name: /create model/i }).at(-1)!)

    const form = document.getElementById("model-create-form") as HTMLFormElement
    expect(form.checkValidity()).toBe(false)
    expect(mockedCreate).not.toHaveBeenCalled()
  })

  it("P1 currently offers inactive brands in the brand dropdown (rule not enforced)", async () => {
    const user = userEvent.setup()
    mockedBrandList.mockResolvedValue({
      success: true,
      data: [...BRANDS, makeBrand(9, "Dormant Motors", "DORMANT", false)],
    })
    render(<CreateModelModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    const comboboxes = screen.getAllByRole("combobox")
    await user.click(comboboxes[0])
    expect(await screen.findByRole("option", { name: /Dormant Motors - DORMANT/i })).toBeInTheDocument()
  })

  it("P1 shows a duplicate-code error and does not refresh", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreate.mockResolvedValue({ success: false, message: "Model already exists with name City of brand Honda" })
    render(<CreateModelModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda - HONDA/i)
    await chooseOption(user, 1, /^Sedan$/i)
    await user.type(screen.getByPlaceholderText("e.g. CITY"), "CITY")
    await user.type(screen.getByPlaceholderText("e.g. Honda City"), "Honda City")
    await user.click(screen.getAllByRole("button", { name: /create model/i }).at(-1)!)

    await waitFor(() =>
      expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Model already exists with name City of brand Honda" })
    )
    expect(onCreated).not.toHaveBeenCalled()
  })

  it("P1 cancel does not save", async () => {
    const user = userEvent.setup()
    render(<CreateModelModal onCreated={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())
    await user.type(screen.getByPlaceholderText("e.g. CITY"), "CITY")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedCreate).not.toHaveBeenCalled()
  })

  it("P1 surfaces a create request failure", async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()
    mockedCreate.mockRejectedValue({ response: { data: { message: "Network error" } } })
    render(<CreateModelModal onCreated={onCreated} />)
    await user.click(screen.getByRole("button", { name: /create model/i }))
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    await chooseOption(user, 0, /Honda - HONDA/i)
    await chooseOption(user, 1, /^Sedan$/i)
    await user.type(screen.getByPlaceholderText("e.g. CITY"), "CITY")
    await user.type(screen.getByPlaceholderText("e.g. Honda City"), "Honda City")
    await user.click(screen.getAllByRole("button", { name: /create model/i }).at(-1)!)

    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Network error" }))
    expect(onCreated).not.toHaveBeenCalled()
  })
})

describe("Model Master - view and edit", () => {
  it("P1 view shows correct brand, code, name and body type", () => {
    render(
      <ViewModelModal
        model={makeModel({ modelName: "Honda City", modelCode: "CITY", brandId: 1, bodyType: "SEDAN", isActive: false })}
        brandName="Honda"
        open
        onClose={vi.fn()}
      />
    )
    expect(screen.getByText("Honda City")).toBeInTheDocument()
    expect(screen.getByText("CITY")).toBeInTheDocument()
    expect(screen.getByText("Honda")).toBeInTheDocument()
    expect(screen.getByText("Sedan")).toBeInTheDocument()
    expect(screen.getByText("Inactive")).toBeInTheDocument()
  })

  it("P0 edits model name and body type and refreshes", async () => {
    const user = userEvent.setup()
    const onUpdated = vi.fn()
    const onClose = vi.fn()
    mockedEdit.mockResolvedValue({ success: true, message: "Model updated" })

    render(<EditModelModal model={makeModel({ id: 7, modelName: "City", modelCode: "CITY" })} open onClose={onClose} onUpdated={onUpdated} />)
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    const nameInput = screen.getByPlaceholderText("e.g. Honda City")
    await user.clear(nameInput)
    await user.type(nameInput, "City 2026")
    await chooseOption(user, 1, /^Hatchback$/i)
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith({ brandId: "1", modelCode: "CITY", modelName: "City 2026", bodyType: "HATCHBACK" }, 7)
    )
    expect(onUpdated).toHaveBeenCalledTimes(1)
    await waitFor(() => expect(onClose).toHaveBeenCalled())
  })

  it("P0 sends an unused model code to the API when the code is edited", async () => {
    const user = userEvent.setup()
    mockedEdit.mockResolvedValue({ success: true, message: "Model updated" })
    render(<EditModelModal model={makeModel({ id: 7, modelName: "City", modelCode: "CITY" })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    const codeInput = screen.getByPlaceholderText("e.g. CITY")
    await user.clear(codeInput)
    await user.type(codeInput, "CITY2")
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith({ brandId: "1", modelCode: "CITY2", modelName: "City", bodyType: "SEDAN" }, 7)
    )
  })

  it("P0 allows selecting another brand in the edit form (UI does not block the change)", async () => {
    const user = userEvent.setup()
    mockedEdit.mockResolvedValue({ success: true, message: "Model updated" })
    render(<EditModelModal model={makeModel({ id: 7, modelName: "City", modelCode: "CITY", brandId: 1 })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())

    await chooseOption(user, 0, /Toyota - TOYOTA/i)
    await user.click(screen.getByRole("button", { name: /save changes/i }))

    await waitFor(() =>
      expect(mockedEdit).toHaveBeenCalledWith({ brandId: "2", modelCode: "CITY", modelName: "City", bodyType: "SEDAN" }, 7)
    )
  })

  it("P1 cancel on edit does not save", async () => {
    const user = userEvent.setup()
    render(<EditModelModal model={makeModel({ id: 7 })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())
    await user.type(screen.getByPlaceholderText("e.g. Honda City"), " Changed")
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedEdit).not.toHaveBeenCalled()
  })

  it("P1 surfaces an edit request failure", async () => {
    const user = userEvent.setup()
    mockedEdit.mockRejectedValue({ response: { data: { message: "Request failed" } } })
    render(<EditModelModal model={makeModel({ id: 7 })} open onClose={vi.fn()} onUpdated={vi.fn()} />)
    await waitFor(() => expect(mockedBrandList).toHaveBeenCalled())
    await user.click(screen.getByRole("button", { name: /save changes/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Request failed" }))
  })
})

describe("Model Master - status", () => {
  it("P0 deactivates a model after confirmation", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedDeactivate.mockResolvedValue({ success: true, message: "Model City is deactivated" })
    render(<ConfirmModelActionModal confirmAction={{ type: "deactivate", modelId: 7, modelName: "City" }} open onClose={vi.fn()} onDone={onDone} />)
    await user.click(screen.getByRole("button", { name: /deactivate model/i }))
    await waitFor(() => expect(mockedDeactivate).toHaveBeenCalledWith(7))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it("P0 reactivates a model after confirmation", async () => {
    const user = userEvent.setup()
    const onDone = vi.fn()
    mockedActivate.mockResolvedValue({ success: true, message: "Model City is activated" })
    render(<ConfirmModelActionModal confirmAction={{ type: "activate", modelId: 7, modelName: "City" }} open onClose={vi.fn()} onDone={onDone} />)
    await user.click(screen.getByRole("button", { name: /activate model/i }))
    await waitFor(() => expect(mockedActivate).toHaveBeenCalledWith(7))
    expect(onDone).toHaveBeenCalledTimes(1)
  })

  it("P1 cancel on status change does not call the API", async () => {
    const user = userEvent.setup()
    render(<ConfirmModelActionModal confirmAction={{ type: "deactivate", modelId: 7, modelName: "City" }} open onClose={vi.fn()} onDone={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /cancel/i }))
    expect(mockedDeactivate).not.toHaveBeenCalled()
  })

  it("P1 surfaces a status change failure", async () => {
    const user = userEvent.setup()
    mockedDeactivate.mockRejectedValue({ response: { data: { message: "Status change failed" } } })
    render(<ConfirmModelActionModal confirmAction={{ type: "deactivate", modelId: 7, modelName: "City" }} open onClose={vi.fn()} onDone={vi.fn()} />)
    await user.click(screen.getByRole("button", { name: /deactivate model/i }))
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Status change failed" }))
  })
})

describe("Model Master - list sorting, pagination and refresh", () => {
  it("P1 sorts by model name, code, brand, body type, status and date", async () => {
    const user = userEvent.setup()
    mockedModelList.mockResolvedValue({ success: true, data: MODELS })
    render(<ModelMasterListTable />)
    await waitFor(() => expect(screen.getByText("Zulu")).toBeInTheDocument())

    await user.click(screen.getByRole("button", { name: /model name/i }))
    expect(within(firstDataRow()).getByText("Alpha")).toBeInTheDocument()
    await user.click(screen.getByRole("button", { name: /model name/i }))
    expect(within(firstDataRow()).getByText("Zulu")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /model code/i }))
    expect(within(firstDataRow()).getByText("M01")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /^brand$/i }))
    expect(within(firstDataRow()).getByText("Honda")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /body type/i }))
    expect(within(firstDataRow()).getByText("Hatchback")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /status/i }))
    expect(within(firstDataRow()).getByText("Inactive")).toBeInTheDocument()

    await user.click(screen.getByRole("button", { name: /created/i }))
    expect(within(firstDataRow()).getByText("01 Jan 2026")).toBeInTheDocument()
  })

  it("P1 paginates (9 per page) and shows the expected models", async () => {
    const user = userEvent.setup()
    mockedModelList.mockResolvedValue({ success: true, data: MODELS })
    render(<ModelMasterListTable />)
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
    mockedModelList.mockResolvedValueOnce({ success: true, data: [makeModel({ id: 1, modelName: "City", modelCode: "CITY" })] })
    mockedModelList.mockResolvedValueOnce({
      success: true,
      data: [makeModel({ id: 1, modelName: "City", modelCode: "CITY" }), makeModel({ id: 2, modelName: "Corolla", modelCode: "COROLLA" })],
    })
    const { rerender } = render(<ModelMasterListTable refreshKey={0} />)
    await waitFor(() => expect(screen.getByText("City")).toBeInTheDocument())
    expect(screen.queryByText("Corolla")).not.toBeInTheDocument()

    rerender(<ModelMasterListTable refreshKey={1} />)
    await waitFor(() => expect(screen.getByText("Corolla")).toBeInTheDocument())
  })

  it("P1 shows an error toast when the list request fails", async () => {
    mockedModelList.mockRejectedValue({ response: { data: { message: "Unable to load models" } } })
    render(<ModelMasterListTable />)
    await waitFor(() => expect(mockedToast).toHaveBeenCalledWith({ type: "error", description: "Unable to load models" }))
  })

  it("P1 shows the empty state", async () => {
    mockedModelList.mockResolvedValue({ success: true, data: [] })
    render(<ModelMasterListTable />)
    await waitFor(() => expect(screen.getByText("No models created yet")).toBeInTheDocument())
  })
})
