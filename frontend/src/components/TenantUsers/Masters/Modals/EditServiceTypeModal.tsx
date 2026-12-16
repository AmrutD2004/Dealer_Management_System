import { getServiceCategoryList, updateServiceType } from "@/api/endpoints"
import { getErrorMessage } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { toast } from "@/components/ui/toast"
import type { serviceCategoryListType, serviceTypeListType } from "@/Types/tenantCreateType"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"

type Props = { serviceType: serviceTypeListType | null; open: boolean; onClose: () => void; onUpdated?: () => void }

export function EditServiceTypeModal({ serviceType, open, onClose, onUpdated }: Props) {
    const [loading, setLoading] = useState(false)
    const [categoryList, setCategoryList] = useState<serviceCategoryListType[]>([])
    const [formData, setFormData] = useState({ serviceCategoryId: "", name: "", description: "" })

    useEffect(() => {
        if (serviceType) setFormData({ serviceCategoryId: String(serviceType.serviceCategoryMasterId ?? ""), name: serviceType.name ?? "", description: serviceType.description ?? "" })
    }, [serviceType])

    useEffect(() => {
        if (!open) return
        getServiceCategoryList().then((d) => { if (d?.success) setCategoryList(d?.data || []) }).catch(() => {})
    }, [open])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!serviceType) return
        setLoading(true)
        try {
            const data = await updateServiceType({ serviceCategoryId: Number(formData.serviceCategoryId), name: formData.name, description: formData.description }, serviceType.id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message || 'Service type updated' }); onUpdated?.(); onClose() }
            else toast.add({ type: 'error', description: data?.message || 'Failed to update service type' })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
        finally { setLoading(false) }
    }

    if (!serviceType) return null
    const categoryItems = categoryList.map((c) => ({ value: String(c.id), label: c.name }))

    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-3xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader><DialogTitle>Edit Service Type</DialogTitle><DialogDescription>Update service type details.</DialogDescription></DialogHeader>
                <form id="edit-service-type-form" onSubmit={handleSubmit}>
                    <div className="space-y-4 py-3">
                        <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Type Details</h3></div>
                        <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                <FieldLabel className="text-xs font-medium">Service Category <span className="text-red-500">*</span></FieldLabel>
                                <Select items={categoryItems} value={formData.serviceCategoryId || null} onValueChange={(v) => setFormData(p => ({ ...p, serviceCategoryId: v ?? "" }))} required>
                                    <SelectTrigger className="h-7 w-full rounded-none px-2 text-xs"><SelectValue placeholder="Select a category" /></SelectTrigger>
                                    <SelectContent align="start" alignItemWithTrigger={false}>{categoryList.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}</SelectContent>
                                </Select>
                            </div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Type Code</FieldLabel><Input readOnly value={serviceType.code ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Type Name <span className="text-red-500">*</span></FieldLabel><Input required value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} className="h-7 rounded-none px-2 text-xs" /></div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Description</FieldLabel><Input value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} className="h-7 rounded-none px-2 text-xs" /></div>
                        </div>
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" onClick={onClose} variant="outline">Cancel</Button>
                    <Button form="edit-service-type-form" type="submit" disabled={loading}>{loading ? <span className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Saving...</span> : "Save Changes"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
