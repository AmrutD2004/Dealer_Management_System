import { getVisiblePageIndices } from '@/lib/pagination'
import { activateServiceType, deactivateServiceType, getServiceCategoryList, getServiceTypeList, getServiceTypesByCategory } from '@/api/endpoints'
import { getErrorMessage } from '@/lib/utils'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationNext, PaginationPrevious } from '@/components/ui/pagination'
import { toast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import SortableTableHead from '@/components/ui/sortable-table-head'
import { useTableSort } from '@/hooks/useTableSort'
import type { serviceCategoryListType, serviceTypeListType } from '@/Types/tenantCreateType'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Check, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ViewServiceTypeModal } from '../Modals/ViewServiceTypeModal'
import { EditServiceTypeModal } from '../Modals/EditServiceTypeModal'

interface ServiceTypeListTableProps { refreshKey?: number }
const TAKE = 9

const ServiceTypeListTable = ({ refreshKey = 0 }: ServiceTypeListTableProps) => {
    const [serviceTypeList, setServiceTypeList] = useState<serviceTypeListType[]>([])
    const [totalServiceTypes, setTotalServiceTypes] = useState(0)
    const [skip, setSkip] = useState(0)
    const [categoryList, setCategoryList] = useState<serviceCategoryListType[]>([])
    const [categoryFilter, setCategoryFilter] = useState<string>('all')
    const [selected, setSelected] = useState<serviceTypeListType | null>(null)
    const [viewOpen, setViewOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => { setSkip(0) }, [categoryFilter])

    useEffect(() => {
        const load = async () => {
            try {
                const [types, categories] = await Promise.all([
                    categoryFilter === 'all' ? getServiceTypeList(skip, TAKE) : getServiceTypesByCategory(Number(categoryFilter)),
                    getServiceCategoryList(),
                ])
                if (types?.success) {
                    const list = types?.data || []
                    setServiceTypeList(list)
                    setTotalServiceTypes(categoryFilter === 'all' ? (types?.count ?? list.length) : list.length)
                }
                if (categories?.success) setCategoryList(categories?.data || [])
            } catch (err: unknown) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
        }
        load()
    }, [refreshKey, skip, reloadKey, categoryFilter])

    const getCategoryName = (categoryId: number) => categoryList.find((c) => c.id === categoryId)?.name || '-'
    const { sortedData, sortKey, sortDirection, toggleSort } = useTableSort(serviceTypeList, {
        category: (row) => row.serviceCategoryMaster?.name ?? getCategoryName(row.serviceCategoryMasterId),
    })
    const displayed = categoryFilter === 'all' ? sortedData : sortedData.slice(skip, skip + TAKE)
    const total = categoryFilter === 'all' ? totalServiceTypes : serviceTypeList.length
    const pageCount = Math.max(Math.ceil(total / TAKE), 1)

    const toggleStatus = async (row: serviceTypeListType) => {
        try {
            const data = row.isActive ? await deactivateServiceType(row.id) : await activateServiceType(row.id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message }); setReloadKey(k => k + 1) }
            else toast.add({ type: 'error', description: data?.message })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
    }

    return (
        <div className='w-full'>
            <div className='mt-4 flex items-center gap-3'>
                <div className='w-64'>
                    <Select value={categoryFilter} onValueChange={(v) => setCategoryFilter(v ?? 'all')}>
                        <SelectTrigger className="h-8 w-full rounded-none px-2 text-xs"><SelectValue placeholder="Filter by category" /></SelectTrigger>
                        <SelectContent align="start" alignItemWithTrigger={false}>
                            <SelectItem value="all">All Categories</SelectItem>
                            {categoryList.map((c) => <SelectItem key={c.id} value={String(c.id)}>{c.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                </div>
                {categoryFilter !== 'all' && <Button variant="outline" size="sm" onClick={() => setCategoryFilter('all')}>Clear</Button>}
            </div>
            <Table className='w-full mt-5'>
                <TableCaption>A list of service types.</TableCaption>
                <TableHeader>
                    <TableRow className='w-full'>
                        <TableHead className="text-left text-muted-foreground">Sr No.</TableHead>
                        <SortableTableHead label="Type Code" sortKey="code" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Type Name" sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Category" sortKey="category" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Description" sortKey="description" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Status" sortKey="isActive" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} className="text-center" />
                        <TableHead className="text-right text-muted-foreground">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {displayed.length === 0 ? (
                        <TableRow className="hover:bg-transparent"><TableCell colSpan={7} className="text-center text-muted-foreground py-8">No service types found</TableCell></TableRow>
                    ) : (
                        displayed.map((type: serviceTypeListType, idx: number) => (
                            <TableRow key={type.id}>
                                <TableCell className='text-left font-medium'>{skip + idx + 1}</TableCell>
                                <TableCell className='text-left font-medium'>{type.code}</TableCell>
                                <TableCell className='text-left font-medium'>{type.name}</TableCell>
                                <TableCell className='text-left font-medium'>{type.serviceCategoryMaster?.name ?? getCategoryName(type.serviceCategoryMasterId)}</TableCell>
                                <TableCell className='text-left font-medium'>{type.description || '-'}</TableCell>
                                <TableCell className='text-center font-medium'><Badge variant={type.isActive ? 'success' : 'destructive'}>{type.isActive ? 'Active' : 'Deactive'}</Badge></TableCell>
                                <TableCell className='flex items-center justify-end'>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${type.name}`} />}><MoreHorizontal className="h-4 w-4" /></DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => { setSelected(type); setViewOpen(true) }}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => { setSelected(type); setEditOpen(true) }}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => toggleStatus(type)} className={type.isActive ? 'text-destructive focus:text-destructive' : 'text-green-600 focus:text-green-600'}>
                                                {type.isActive ? <Trash2 className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}{type.isActive ? 'Deactivate' : 'Activate'}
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
                        <PaginationItem><Button variant="outline" disabled={skip + TAKE >= total} onClick={() => setSkip((p) => p + TAKE)}><PaginationNext /></Button></PaginationItem>
                    </PaginationContent></Pagination>
                </div>
            )}
            <ViewServiceTypeModal serviceType={selected} open={viewOpen} onClose={() => { setViewOpen(false); setSelected(null) }} />
            <EditServiceTypeModal serviceType={selected} open={editOpen} onClose={() => { setEditOpen(false); setSelected(null) }} onUpdated={() => setReloadKey(k => k + 1)} />
        </div>
    )
}

export default ServiceTypeListTable
