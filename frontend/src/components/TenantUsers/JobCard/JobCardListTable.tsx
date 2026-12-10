import { getVisiblePageIndices } from '@/lib/pagination'
import { closeJobCard, getJobCardList } from '@/api/endpoints'
import { getErrorMessage } from '@/lib/utils'
import type { jobCardListType } from '@/Types/tenantCreateType'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import SortableTableHead from '@/components/ui/sortable-table-head'
import { useTableSort } from '@/hooks/useTableSort'
import { toast } from '@/components/ui/toast'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
    Pagination,
    PaginationContent,
    PaginationItem,
    PaginationNext,
    PaginationPrevious,
    PaginationEllipsis,
} from "@/components/ui/pagination"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { AlertCircle, ClipboardList, Eye, Lock, Loader2, MoreHorizontal, Pencil, Plus } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { ViewJobCardModal } from './Modals/ViewJobCardModal'
import { EditJobCardModal } from './Modals/EditJobCardModal'

interface JobCardListTableProps {
    refreshKey?: number
}

const TAKE = 9

const JobCardListTable = ({ refreshKey = 0 }: JobCardListTableProps) => {
    const [jobCardList, setJobCardList] = useState<jobCardListType[]>([])
    const [totalJobCards, setTotalJobCards] = useState(0)
    const [skip, setSkip] = useState(0)
    const [selectedJobCard, setSelectedJobCard] = useState<jobCardListType | null>(null)
    const [viewOpen, setViewOpen] = useState(false)
    const [editOpen, setEditOpen] = useState(false)
    const [reloadKey, setReloadKey] = useState(0)
    const [loading, setLoading] = useState(true)
    const [loadError, setLoadError] = useState<string | null>(null)
    const navigate = useNavigate()
    const { id } = useParams()

    const noOfPages = Math.ceil(totalJobCards / TAKE)
    const pageCount = Math.max(noOfPages, 1)
    const { sortedData, sortKey, sortDirection, toggleSort } = useTableSort(jobCardList, {
        customerName: (jobCard) => jobCard.customer ? `${jobCard.customer.firstName} ${jobCard.customer.lastName}` : '',
        vehicleName: (jobCard) => jobCard.vehicle?.vehicleNumber || jobCard.vehicle?.chassisNumber || '',
        serviceName: (jobCard) => `${jobCard.serviceCategory?.name ?? ''} ${jobCard.serviceType?.name ?? ''}`,
        repairOrderName: (jobCard) => jobCard.repairOrderType?.name ?? '',
    })

    useEffect(() => {
        let active = true
        const load = async () => {
            setLoading(true)
            setLoadError(null)
            try {
                const data = await getJobCardList(skip, TAKE)
                if (!data?.success) {
                    throw new Error(data?.message || 'Unable to load job cards. Please try again.')
                }
                if (!active) return
                setJobCardList(data?.data ?? [])
                setTotalJobCards(data?.count ?? 0)
            } catch (err: unknown) {
                if (!active) return
                const message = getErrorMessage(err)
                setLoadError(message)
                toast.add({ type: 'error', description: message })
            } finally {
                if (active) setLoading(false)
            }
        }
        load()
        return () => { active = false }
    }, [refreshKey, skip, reloadKey])

    const openView = (jobCard: jobCardListType) => {
        setSelectedJobCard(jobCard)
        setViewOpen(true)
    }

    const openEdit = (jobCard: jobCardListType) => {
        setSelectedJobCard(jobCard)
        setEditOpen(true)
    }

    const closeModals = () => {
        setViewOpen(false)
        setEditOpen(false)
        setSelectedJobCard(null)
    }

    const handleCloseJobCard = async (jobCard: jobCardListType) => {
        if (jobCard.status !== 'OPEN') return
        if (!window.confirm(`Close job card ${jobCard.jobCardNo}?`)) return
        try {
            const data = await closeJobCard(jobCard.id)
            if (data?.success) {
                toast.add({ type: 'success', description: data?.message || 'Job card closed' })
                setReloadKey(prev => prev + 1)
            } else {
                toast.add({ type: 'error', description: data?.message || 'Failed to close job card' })
            }
        } catch (err) {
            toast.add({ type: 'error', description: getErrorMessage(err) })
        }
    }

    const handlePrevious = () => {
        setSkip((prev) => Math.max(prev - TAKE, 0))
    }

    const handleNext = () => {
        if (skip + TAKE < totalJobCards) {
            setSkip((prev) => prev + TAKE)
        }
    }

    const renderActions = (jobCard: jobCardListType) => (
        <DropdownMenu>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant='ghost'
                        size='icon'
                        aria-label={`Actions for ${jobCard.jobCardNo}`}
                    />
                }
            >
                <MoreHorizontal className='h-4 w-4' />
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => openView(jobCard)}>
                    <Eye className='mr-2 h-4 w-4' />
                    View
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openEdit(jobCard)}>
                    <Pencil className='mr-2 h-4 w-4' />
                    Edit
                </DropdownMenuItem>
                {jobCard.status === 'OPEN' && (
                    <>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleCloseJobCard(jobCard)} className="text-destructive focus:text-destructive">
                            <Lock className='mr-2 h-4 w-4' />
                            Close Job Card
                        </DropdownMenuItem>
                    </>
                )}
            </DropdownMenuContent>
        </DropdownMenu>
    )

    const emptyState = totalJobCards === 0 && skip === 0

    return (
        <div className='w-full'>
            {loading ? (
                <div role='status' aria-live='polite' className='mt-5 flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-border bg-card text-sm text-muted-foreground'>
                    <Loader2 className='h-6 w-6 animate-spin text-primary' />
                    <span>Loading job cards…</span>
                </div>
            ) : loadError ? (
                <div role='alert' className='mt-5 flex min-h-56 flex-col items-center justify-center gap-3 rounded-xl border border-destructive/30 bg-card px-5 text-center'>
                    <AlertCircle className='h-6 w-6 text-destructive' />
                    <div>
                        <p className='font-medium text-foreground'>Could not load job cards</p>
                        <p className='mt-1 text-sm text-muted-foreground'>{loadError}</p>
                    </div>
                    <Button variant='outline' onClick={() => setReloadKey(prev => prev + 1)}>Try again</Button>
                </div>
            ) : emptyState ? (
                <div className='mt-5 flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-border bg-card px-5 text-center'>
                    <div className='rounded-full bg-muted p-3'><ClipboardList className='h-6 w-6 text-muted-foreground' /></div>
                    <div>
                        <p className='font-medium text-foreground'>No job cards yet</p>
                        <p className='mt-1 text-sm text-muted-foreground'>Create a job card to start tracking a service visit.</p>
                    </div>
                    <Button onClick={() => navigate(`/tenant/${id}/job-card/create`)} className='gap-2'>
                        <Plus className='h-4 w-4' /> Create Job Card
                    </Button>
                </div>
            ) : (
              <>
            <div className='hidden mt-5 overflow-hidden rounded-xl border border-border bg-card shadow-sm md:block'>
                <Table className='w-full min-w-[960px]'>
                    <TableHeader>
                        <TableRow className='border-b bg-muted/40 hover:bg-muted/40'>
                            <TableHead className='w-16 text-center text-muted-foreground'>Sr No.</TableHead>
                            <SortableTableHead label="Job Card No." sortKey="jobCardNo" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                            <SortableTableHead label="Customer" sortKey="customerName" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                            <SortableTableHead label="Vehicle" sortKey="vehicleName" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                            <SortableTableHead label="Service" sortKey="serviceName" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                            <SortableTableHead label="Repair Order" sortKey="repairOrderName" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} />
                            <SortableTableHead label="Vehicle Status" sortKey="vehicleStatus" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} className="text-center" />
                            <SortableTableHead label="Status" sortKey="status" activeKey={sortKey} direction={sortDirection} onSort={toggleSort} className="text-center" />
                            {/* <TableHead className='text-muted-foreground'>Est. Close</TableHead> */}
                            <TableHead className='w-20 text-right text-muted-foreground'>Action</TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {jobCardList.length === 0 ? (
                            <TableRow className='hover:bg-transparent'>
                                <TableCell colSpan={9} className='py-12 text-center text-muted-foreground'>
                                    No job cards on this page.
                                </TableCell>
                            </TableRow>
                        ) : (
                            sortedData.map((jobCard, idx) => (
                                <TableRow key={jobCard.id} className='hover:bg-muted/40'>
                                    <TableCell className='text-center font-medium text-muted-foreground'>{skip + idx + 1}</TableCell>
                                    <TableCell className='font-semibold text-foreground'>{jobCard.jobCardNo}</TableCell>
                                    <TableCell>
                                        <div className='flex flex-col'>
                                            <span className='font-medium text-foreground'>
                                                {jobCard.customer ? `${jobCard.customer.firstName} ${jobCard.customer.lastName}` : '-'}
                                            </span>
                                            <span className='text-xs text-muted-foreground'>{jobCard.customer?.mobileNo || '-'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex flex-col'>
                                            <span className='font-medium text-foreground'>
                                                {jobCard.vehicle?.vehicleNumber || jobCard.vehicle?.chassisNumber || '-'}
                                            </span>
                                            <span className='text-xs text-muted-foreground'>
                                                {jobCard.vehicle ? `${jobCard.vehicle.brand.brandName} ${jobCard.vehicle.model.modelName}` : '-'}
                                            </span>
                                        </div>
                                    </TableCell>
                                    <TableCell>
                                        <div className='flex flex-col'>
                                            <span className='font-medium text-foreground'>{jobCard.serviceCategory?.name || '-'}</span>
                                            <span className='text-xs text-muted-foreground'>{jobCard.serviceType?.name || '-'}</span>
                                        </div>
                                    </TableCell>
                                    <TableCell className='font-medium text-foreground'>{jobCard.repairOrderType?.name || '-'}</TableCell>
                                    <TableCell className='text-center'>
                                        <Badge variant={jobCard.vehicleStatus === 'MOBILIZE' ? 'success' : 'destructive'}>
                                            {jobCard.vehicleStatus === 'MOBILIZE' ? 'Mobilize' : 'Immobilize'}
                                        </Badge>
                                    </TableCell>
                                    <TableCell className='text-center'>
                                        <Badge variant={jobCard.status === 'OPEN' ? 'success' : 'outline'}>
                                            {jobCard.status === 'OPEN' ? 'Open' : 'Closed'}
                                        </Badge>
                                    </TableCell>
                                    
                                    <TableCell className='text-right'>
                                        {renderActions(jobCard)}
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                    <TableCaption className='pb-4'>A list of job cards.</TableCaption>
                </Table>
            </div>
            <div className='mt-5 space-y-3 md:hidden'>
                {sortedData.map((jobCard, idx) => (
                    <article key={jobCard.id} className='rounded-xl border border-border bg-card p-4 shadow-sm'>
                        <div className='flex items-start justify-between gap-3'>
                            <div className='min-w-0'>
                                <p className='text-xs font-medium text-muted-foreground'>Job Card #{skip + idx + 1}</p>
                                <h2 className='mt-1 truncate font-semibold text-foreground'>{jobCard.jobCardNo}</h2>
                            </div>
                            {renderActions(jobCard)}
                        </div>
                        <div className='mt-4 space-y-3 text-sm'>
                            <div>
                                <p className='text-xs text-muted-foreground'>Customer</p>
                                <p className='font-medium'>{jobCard.customer ? `${jobCard.customer.firstName} ${jobCard.customer.lastName}` : '-'}</p>
                                {jobCard.customer?.mobileNo && <p className='text-xs text-muted-foreground'>{jobCard.customer.mobileNo}</p>}
                            </div>
                            <div>
                                <p className='text-xs text-muted-foreground'>Vehicle</p>
                                <p className='font-medium'>{jobCard.vehicle?.vehicleNumber || jobCard.vehicle?.chassisNumber || '-'}</p>
                                <p className='text-xs text-muted-foreground'>{jobCard.vehicle ? `${jobCard.vehicle.brand.brandName} ${jobCard.vehicle.model.modelName}` : '-'}</p>
                            </div>
                            <div className='flex flex-wrap gap-2'>
                                <Badge variant={jobCard.vehicleStatus === 'MOBILIZE' ? 'success' : 'destructive'}>
                                    {jobCard.vehicleStatus === 'MOBILIZE' ? 'Mobilize' : 'Immobilize'}
                                </Badge>
                                <Badge variant={jobCard.status === 'OPEN' ? 'success' : 'outline'}>
                                    {jobCard.status === 'OPEN' ? 'Open' : 'Closed'}
                                </Badge>
                            </div>
                            <div>
                                <p className='text-xs text-muted-foreground'>Service</p>
                                <p className='font-medium'>{jobCard.serviceCategory?.name || '-'}</p>
                                <p className='text-xs text-muted-foreground'>{jobCard.serviceType?.name || '-'}</p>
                            </div>
                            <div>
                                <p className='text-xs text-muted-foreground'>Repair order</p>
                                <p className='font-medium'>{jobCard.repairOrderType?.name || '-'}</p>
                            </div>
                        </div>
                    </article>
                ))}
            </div>
            {totalJobCards > 0 && (
                <div className="mt-6 flex w-full items-center justify-center gap-4">
                    <Pagination>
                        <PaginationContent>
                            <PaginationItem>
                                <Button
                                    variant="outline"
                                    disabled={skip === 0}
                                    onClick={handlePrevious}
                                >
                                    <PaginationPrevious />
                                </Button>
                            </PaginationItem>
                            {getVisiblePageIndices(skip, TAKE, pageCount).map((i) => {
                                const pageNext = i * TAKE
                                return (
                                    <PaginationItem key={i}>
                                        <Button  onClick={() => setSkip(pageNext)} variant={skip === pageNext ? 'default' : 'outline'} >{i + 1}</Button>
                                    </PaginationItem>
                                )
                            })}
                            <PaginationItem>
                                <PaginationEllipsis />
                            </PaginationItem>
                            <PaginationItem>
                                <Button
                                    variant="outline"
                                    disabled={skip + TAKE >= totalJobCards}
                                    onClick={handleNext}
                                >
                                    <PaginationNext />
                                </Button>
                            </PaginationItem>
                        </PaginationContent>
                    </Pagination>
                </div>
            )}
              </>
            )}
            <ViewJobCardModal jobCard={selectedJobCard} open={viewOpen} onClose={closeModals} />
            <EditJobCardModal jobCard={selectedJobCard} open={editOpen} onClose={closeModals} onUpdated={() => setReloadKey(prev => prev + 1)} />
        </div>
    )
}

export default JobCardListTable
