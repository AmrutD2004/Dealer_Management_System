import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import type { repairOrderListType } from "@/Types/tenantCreateType"

type Props = { repairOrder: repairOrderListType | null; open: boolean; onClose: () => void }

export function ViewRepairOrderModal({ repairOrder, open, onClose }: Props) {
    if (!repairOrder) return null
    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-4xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader><DialogTitle>View Repair Order</DialogTitle><DialogDescription>Repair order details.</DialogDescription></DialogHeader>
                <div className="space-y-4 py-3">
                    <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Repair Order Details</h3></div>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Code</FieldLabel><Input readOnly value={repairOrder.code ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Name</FieldLabel><Input readOnly value={repairOrder.name ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1 sm:col-span-2 lg:col-span-2"><FieldLabel className="text-xs font-medium">Description</FieldLabel><Textarea readOnly value={repairOrder.description ?? ""} className="min-h-[48px] rounded-none px-2 py-1 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Status</FieldLabel><div><Badge variant={repairOrder.isActive ? 'success' : 'destructive'}>{repairOrder.isActive ? 'Active' : 'Deactive'}</Badge></div></div>
                    </div>
                </div>
                <DialogFooter><Button type="button" onClick={onClose} variant="outline">Close</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
