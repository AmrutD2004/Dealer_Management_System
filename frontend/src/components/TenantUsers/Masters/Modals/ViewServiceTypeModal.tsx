import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import type { serviceTypeListType } from "@/Types/tenantCreateType"

type Props = { serviceType: serviceTypeListType | null; open: boolean; onClose: () => void }

export function ViewServiceTypeModal({ serviceType, open, onClose }: Props) {
    if (!serviceType) return null
    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-3xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader>
                    <DialogTitle>View Service Type</DialogTitle>
                    <DialogDescription>Service type details.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-3">
                    <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Type Details</h3></div>
                    <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Category</FieldLabel><Input readOnly value={serviceType.serviceCategoryMaster?.name ?? String(serviceType.serviceCategoryMasterId ?? "")} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Type Code</FieldLabel><Input readOnly value={serviceType.code ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Type Name</FieldLabel><Input readOnly value={serviceType.name ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Description</FieldLabel><Input readOnly value={serviceType.description ?? ""} className="h-7 rounded-none px-2 text-xs" /></div>
                        <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1"><FieldLabel className="text-xs font-medium">Status</FieldLabel><div><Badge variant={serviceType.isActive ? 'success' : 'destructive'}>{serviceType.isActive ? 'Active' : 'Deactive'}</Badge></div></div>
                    </div>
                </div>
                <DialogFooter><Button type="button" onClick={onClose} variant="outline">Close</Button></DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
