import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import type { serviceCategoryListType } from "@/Types/tenantCreateType"

type Props = {
    category: serviceCategoryListType | null
    open: boolean
    onClose: () => void
}

export function ViewServiceCategoryModal({ category, open, onClose }: Props) {
    if (!category) return null
    return (
        <Dialog open={open}>
            <DialogContent showCloseButton={false} className="max-w-sm lg:max-w-2xl w-full md:max-w-xl max-h-[90vh] overflow-y-auto scrollbarHide">
                <DialogHeader>
                    <DialogTitle>View Service Category</DialogTitle>
                    <DialogDescription>Service category details.</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-3">
                    <div>
                        <div className="mb-2 bg-muted/40 px-2 py-1"><h3 className="text-xs font-semibold uppercase tracking-wide text-foreground">Category Details</h3></div>
                        <div className="grid grid-cols-1 gap-x-4 gap-y-1 lg:grid-cols-2">
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                <FieldLabel className="text-xs font-medium">Category Code</FieldLabel>
                                <Input readOnly value={category.code ?? ""} className="h-7 rounded-none px-2 text-xs" />
                            </div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                <FieldLabel className="text-xs font-medium">Category Name</FieldLabel>
                                <Input readOnly value={category.name ?? ""} className="h-7 rounded-none px-2 text-xs" />
                            </div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1 sm:col-span-2 lg:col-span-2">
                                <FieldLabel className="text-xs font-medium">Description</FieldLabel>
                                <Textarea readOnly value={category.description ?? ""} className="min-h-[48px] rounded-none px-2 py-1 text-xs" />
                            </div>
                            <div className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-x-2 gap-y-1">
                                <FieldLabel className="text-xs font-medium">Status</FieldLabel>
                                <div><Badge variant={category.isActive ? 'success' : 'destructive'}>{category.isActive ? 'Active' : 'Deactive'}</Badge></div>
                            </div>
                        </div>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={onClose} variant="outline">Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}
