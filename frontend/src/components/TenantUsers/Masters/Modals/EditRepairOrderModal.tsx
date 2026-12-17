import { updateRepairOrder } from "@/api/endpoints"
import { getErrorMessage } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { toast } from "@/components/ui/toast"
import type { repairOrderListType } from "@/Types/tenantCreateType"
import { Loader2 } from "lucide-react"
import { useEffect, useState } from "react"

type Props = { repairOrder: repairOrderListType | null; open: boolean; onClose: () => void; onUpdated?: () => void }

export function EditRepairOrderModal({ repairOrder, open, onClose, onUpdated }: Props) {
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({ code : "", name: "", description: "" })

    useEffect(() => { if (repairOrder) setFormData({ code : repairOrder.code,name: repairOrder.name ?? "", description: repairOrder.description ?? "" }) }, [repairOrder])

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!repairOrder) return
        setLoading(true)
        try {
            const data = await updateRepairOrder({ code : formData.code, name: formData.name, description: formData.description }, repairOrder.id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message || 'Repair order updated' }); onUpdated?.(); onClose() }
            else toast.add({ type: 'error', description: data?.message || 'Failed to update repair order' })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
        finally { setLoading(false) }
    }

    if (!repairOrder) return null
    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-4xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader><DialogTitle>Edit Repair Order</DialogTitle><DialogDescription>Update repair order details.</DialogDescription></DialogHeader>
                <form id="edit-repair-order-form" onSubmit={handleSubmit}>
                    <div className="space-y-4 py-3">
                        <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Repair Order Details</h3></div>
                        <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Code</FieldLabel><Input disabled readOnly value={repairOrder.code ?? ""} className="h-7 rounded-none px-2 text-xs cursor-not-allowed" /></div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Name <span className="text-red-500">*</span></FieldLabel><Input required value={formData.name} onChange={(e) => setFormData(p => ({ ...p, name: e.target.value }))} className="h-7 rounded-none px-2 text-xs" /></div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1 sm:col-span-2 lg:col-span-2"><FieldLabel className="text-xs font-medium">Description</FieldLabel><Textarea value={formData.description} onChange={(e) => setFormData(p => ({ ...p, description: e.target.value }))} className="min-h-[48px] rounded-none px-2 py-1 text-xs" /></div>
                        </div>
                    </div>
                </form>
                <DialogFooter>
                    <Button type="button" onClick={onClose} variant="outline">Cancel</Button>
                    <Button form="edit-repair-order-form" type="submit" disabled={loading}>{loading ? <span className="flex items-center gap-2"><Loader2 className="h-3 w-3 animate-spin" />Saving...</span> : "Save Changes"}</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
