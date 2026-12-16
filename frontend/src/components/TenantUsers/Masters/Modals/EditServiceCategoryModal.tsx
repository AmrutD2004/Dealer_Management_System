import { updateServiceCategory } from "@/api/endpoints"
import { getErrorMessage } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { serviceCategoryListType } from "@/Types/tenantCreateType"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"

type Props = {
    category: serviceCategoryListType | null
    open: boolean
    onClose: () => void
    onUpdated?: () => void
}

export function EditServiceCategoryModal({ category, open, onClose, onUpdated }: Props) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({ name: "", description: "" })

    useEffect(() => {
        if (category) {
            setFormData({ name: category.name ?? "", description: category.description ?? "" })
        }
    }, [category])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!category) return
        setLoading(true)
        try {
            const data = await updateServiceCategory({ name: formData.name, description: formData.description }, category.id)
            if (data?.success) {
                toast.add({ type: "success", description: data?.message || "Service category updated" })
                onUpdated?.()
                onClose()
            } else {
                toast.add({ type: "error", description: data?.message || "Failed to update service category" })
            }
        } catch (err) {
            toast.add({ type: "error", description: getErrorMessage(err) })
        } finally {
            setLoading(false)
        }
    }

    if (!category) return null

    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-2xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader>
                    <DialogTitle>Edit Service Category</DialogTitle>
                    <DialogDescription>Update service category details.</DialogDescription>
                </DialogHeader>
                <form id="edit-service-category-form" onSubmit={handleSubmit}>
                    <div className="space-y-4 py-3">
                        <div>
                            <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Category Details</h3></div>
                            <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                                <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                    <FieldLabel className="text-xs font-medium">Category Code</FieldLabel>
                                    <Input readOnly value={category.code ?? ""} className="h-7 rounded-none px-2 text-xs" />
                                </div>
                                <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                    <FieldLabel className="text-xs font-medium">Category Name <span className="text-red-500">*</span></FieldLabel>
                                    <Input required value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} className="h-7 rounded-none px-2 text-xs" />
                                </div>
                                <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1 sm:col-span-2 lg:col-span-2">
                                    <FieldLabel className="text-xs font-medium">Description</FieldLabel>
                                    <Textarea value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} className="min-h-[48px] rounded-none px-2 py-1 text-xs" />
                                </div>
                            </div>
                        </div>
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" onClick={onClose} variant="outline">Cancel</Button>
                    <Button form="edit-service-category-form" type="submit" disabled={loading}>
                        {loading && <span className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Saving...</span>}
                        {!loading && "Save Changes"}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
