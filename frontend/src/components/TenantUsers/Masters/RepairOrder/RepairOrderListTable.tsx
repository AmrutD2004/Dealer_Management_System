import { getVisiblePageIndices } from '@/lib/pagination'
import { activateRepairOrder, deactivateRepairOrder, getRepairOrderList } from '@/api/endpoints'
import { getErrorMessage } from '@/lib/utils'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import SortableTableHead from '@/components/ui/sortable-table-head'
import { useTableSort } from '@/hooks/useTableSort'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { toast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { type repairOrderListType } from '@/Types/tenantCreateType'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Check, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ViewRepairOrderModal } from '../Modals/ViewRepairOrderModal'
import { EditRepairOrderModal } from '../Modals/EditRepairOrderModal'

interface RepairOrderListTableProps { refreshKey?: number }
const TAKE = 9

const RepairOrderListTable = ({ refreshKey = 0 }: RepairOrderListTableProps) => {
    const [repairOrderList, setRepairOrderList] = useState<repairOrderListType[]>([])
    const [skip, setSkip] = useState(0)
    const [selected, setSelected] = useState<repairOrderListType | null>(null)
    const [viewOpen, setViewOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getRepairOrderList()
                if (data?.success) setRepairOrderList(data?.data || [])
            } catch (err: unknown) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
        }
        load()
    }, [refreshKey, reloadKey])

    const totalRepairOrders = repairOrderList.length
    const pageCount = Math.max(Math.ceil(totalRepairOrders / TAKE), 1)
    const { sortedData, sortKey, sortDirection, toggleSort } = useTableSort(repairOrderList)
    const pagedRepairOrders = sortedData.slice(skip, skip + TAKE)

    const toggleStatus = async (row: repairOrderListType) => {
        try {
            const data = row.isActive ? await deactivateRepairOrder(row.id) : await activateRepairOrder(row.id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message }); setReloadKey(k => k + 1) }
            else toast.add({ type: 'error', description: data?.message })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
    }

    return (
        <div className='w-full'>
            <Table className='w-full mt-5'>
                <TableCaption>A list of repair orders.</TableCaption>
                <TableHeader>
                    <TableRow className='w-full'>
                        <TableHead className="text-left text-muted-foreground">Sr No.</TableHead>
                        <SortableTableHead label="Repair Order Code" sortKey="code" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Repair Order Name" sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Description" sortKey="description" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Status" sortKey="isActive" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} className="text-center" />
                        <TableHead className="text-right text-muted-foreground">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pagedRepairOrders.length === 0 ? (
                        <TableRow className="hover:bg-transparent"><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No repair orders created yet</TableCell></TableRow>
                    ) : (
                        pagedRepairOrders.map((repairOrder: repairOrderListType, idx: number) => (
                            <TableRow key={repairOrder.id}>
                                <TableCell className='text-left font-medium'>{skip + idx + 1}</TableCell>
                                <TableCell className='text-left font-medium'>{repairOrder.code}</TableCell>
                                <TableCell className='text-left font-medium'>{repairOrder.name}</TableCell>
                                <TableCell className='text-left font-medium'>{repairOrder.description || '-'}</TableCell>
                                <TableCell className='text-center font-medium'><Badge variant={repairOrder.isActive ? 'success' : 'destructive'}>{repairOrder.isActive ? 'Active' : 'Deactive'}</Badge></TableCell>
                                <TableCell className='flex items-center justify-end'>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${repairOrder.name}`} />}><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => { setSelected(repairOrder); setViewOpen(true) }}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => { setSelected(repairOrder); setEditOpen(true) }}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => toggleStatus(repairOrder)} className={repairOrder.isActive ? 'text-destructive focus:text-destructive' : 'text-green-600 focus:text-green-600'}>
                                                {repairOrder.isActive ? <Trash2 className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}{repairOrder.isActive ? 'Deactivate' : 'Activate'}
                                            </DropdownMenuItem>
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
            {pageCount > 0 && (
                <div className="w-full flex items-center justify-center gap-4 mt-10">
                    <Pagination><PaginationContent>
                        <PaginationItem><Button variant="outline" disabled={skip === 0} onClick={() => setSkip((p) => Math.max(p - TAKE, 0))}><PaginationPrevious /></Button></PaginationItem>
                        {getVisiblePageIndices(skip, TAKE, pageCount).map((i) => { const pageNext = i * TAKE; return <PaginationItem key={i}><Button onClick={() => setSkip(pageNext)} variant={skip === pageNext ? 'default' : 'outline'}>{i + 1}</Button></PaginationItem> })}
                        <PaginationItem><PaginationEllipsis /></PaginationItem>
                        <PaginationItem><Button variant="outline" disabled={skip + TAKE >= totalRepairOrders} onClick={() => setSkip((p) => p + TAKE)}><PaginationNext /></Button></PaginationItem>
                    </PaginationContent></Pagination>
                </div>
            )}
            <ViewRepairOrderModal repairOrder={selected} open={viewOpen} onClose={() => { setViewOpen(false); setSelected(null) }} />
            <EditRepairOrderModal repairOrder={selected} open={editOpen} onClose={() => { setEditOpen(false); setSelected(null) }} onUpdated={() => setReloadKey(k => k + 1)} />
        </div>
    )
}

export default RepairOrderListTable
