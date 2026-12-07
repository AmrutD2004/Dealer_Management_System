import { getVisiblePageIndices } from '@/lib/pagination'
import { activateServiceCategory, deactivateServiceCategory, getServiceCategoryList } from '@/api/endpoints'
import { getErrorMessage } from '@/lib/utils'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import {
    Pagination,
    PaginationContent,
    PaginationEllipsis,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
} from '@/components/ui/pagination'
import { toast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import SortableTableHead from '@/components/ui/sortable-table-head'
import { useTableSort } from '@/hooks/useTableSort'
import { type serviceCategoryListType } from '@/Types/tenantCreateType'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Check, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { ViewServiceCategoryModal } from '../Modals/ViewServiceCategoryModal'
import { EditServiceCategoryModal } from '../Modals/EditServiceCategoryModal'

interface ServiceCategoryListTableProps {
    refreshKey?: number
}

const TAKE = 9

const ServiceCategoryListTable = ({ refreshKey = 0 }: ServiceCategoryListTableProps) => {
    const [serviceCategoryList, setServiceCategoryList] = useState<serviceCategoryListType[]>([])
    const [skip, setSkip] = useState(0)
    const [selected, setSelected] = useState<serviceCategoryListType | null>(null)
    const [viewOpen, setViewOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        const load = async () => {
            try {
                const data = await getServiceCategoryList()
                if (data?.success) setServiceCategoryList(data?.data || [])
            } catch (err: unknown) {
                toast.add({ type: 'error', description: getErrorMessage(err) })
            }
        }
        load()
    }, [refreshKey, reloadKey])

    const totalCategories = serviceCategoryList.length
    const pageCount = Math.max(Math.ceil(totalCategories / TAKE), 1)
    const { sortedData, sortKey, sortDirection, toggleSort } = useTableSort(serviceCategoryList)
    const pagedCategories = sortedData.slice(skip, skip + TAKE)

    const handleDeactivate = async (id: number) => {
        try {
            const data = await deactivateServiceCategory(id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message }); setReloadKey(k => k + 1) }
            else toast.add({ type: 'error', description: data?.message })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
    }

    const handleActivate = async (id: number) => {
        try {
            const data = await activateServiceCategory(id)
            if (data?.success) { toast.add({ type: 'success', description: data?.message }); setReloadKey(k => k + 1) }
            else toast.add({ type: 'error', description: data?.message })
        } catch (err) { toast.add({ type: 'error', description: getErrorMessage(err) }) }
    }

    return (
        <div className='w-full'>
            <Table className='w-full mt-5'>
                <TableCaption>A list of service categories.</TableCaption>
                <TableHeader>
                    <TableRow className='w-full'>
                        <TableHead className="text-left text-muted-foreground">Sr No.</TableHead>
                        <SortableTableHead label="Category Code" sortKey="code" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Category Name" sortKey="name" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Description" sortKey="description" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                        <SortableTableHead label="Status" sortKey="isActive" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} className="text-center" />
                        <TableHead className="text-right text-muted-foreground">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {pagedCategories.length === 0 ? (
                        <TableRow className="hover:bg-transparent">
                            <TableCell colSpan={6} className="text-center text-muted-foreground py-8">No service categories created yet</TableCell>
                        </TableRow>
                    ) : (
                        pagedCategories.map((category: serviceCategoryListType, idx: number) => (
                            <TableRow key={category.id}>
                                <TableCell className='text-left font-medium'>{skip + idx + 1}</TableCell>
                                <TableCell className='text-left font-medium'>{category.code}</TableCell>
                                <TableCell className='text-left font-medium'>{category.name}</TableCell>
                                <TableCell className='text-left font-medium'>{category.description || '-'}</TableCell>
                                <TableCell className='text-center font-medium'><Badge variant={category.isActive ? 'success' : 'destructive'}>{category.isActive ? 'Active' : 'Deactive'}</Badge></TableCell>
                                <TableCell className='flex items-center justify-end'>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger render={<Button variant="ghost" size="icon" aria-label={`Actions for ${category.name}`} />}>
                                            <MoreHorizontal className="h-4 w-4" />
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent align="end">
                                            <DropdownMenuItem onClick={() => { setSelected(category); setViewOpen(true) }}><Eye className="mr-2 h-4 w-4" />View</DropdownMenuItem>
                                            <DropdownMenuItem onClick={() => { setSelected(category); setEditOpen(true) }}><Pencil className="mr-2 h-4 w-4" />Edit</DropdownMenuItem>
                                            <DropdownMenuSeparator />
                                            <DropdownMenuItem onClick={() => category.isActive ? handleDeactivate(category.id) : handleActivate(category.id)} className={category.isActive ? 'text-destructive focus:text-destructive' : 'text-green-600 focus:text-green-600'}>
                                                {category.isActive ? <Trash2 className="mr-2 h-4 w-4" /> : <Check className="mr-2 h-4 w-4" />}
                                                {category.isActive ? 'Deactivate' : 'Activate'}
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
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem><Button variant="outline" disabled={skip === 0} onClick={() => setSkip((p) => Math.max(p - TAKE, 0))}><PaginationPrevious /></Button></PaginationItem>
                            {getVisiblePageIndices(skip, TAKE, pageCount).map((i) => {
                                const pageNext = i * TAKE
                                return <PaginationItem key={i}><Button onClick={() => setSkip(pageNext)} variant={skip === pageNext ? 'default' : 'outline'}>{i + 1}</Button></PaginationItem>
                            })}
                            <PaginationItem><PaginationEllipsis /></PaginationItem>
                            <PaginationItem><Button variant="outline" disabled={skip + TAKE >= totalCategories} onClick={() => setSkip((p) => p + TAKE)}><PaginationNext /></Button></PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}
            <ViewServiceCategoryModal category={selected} open={viewOpen} onClose={() => { setViewOpen(false); setSelected(null) }} />
            <EditServiceCategoryModal category={selected} open={editOpen} onClose={() => { setEditOpen(false); setSelected(null) }} onUpdated={() => setReloadKey(k => k + 1)} />
        </div>
    )
}

export default ServiceCategoryListTable
