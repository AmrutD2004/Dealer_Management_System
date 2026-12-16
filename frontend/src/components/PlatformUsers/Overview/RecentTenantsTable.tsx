import { Badge } from '@/components/ui/badge'
import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import type { tenantType } from '@/Types/tenantCreateType'

type Props = { tenants: tenantType[]; loading?: boolean }

const RecentTenantsTable = ({ tenants, loading }: Props) => {
    return (
        <div className='w-full'>
            <Table className='w-full mt-5'>
                <TableCaption>Recently added tenants on the DMS platform.</TableCaption>
                <TableHeader>
                    <TableRow className='w-full'>
                        <TableHead className="text-left">Tenants</TableHead>
                        <TableHead className='text-left font-medium'>Code</TableHead>
                        <TableHead className='text-center'>Contact</TableHead>
                        <TableHead className='text-center'>Plan</TableHead>
                        <TableHead className="text-center">Status</TableHead>
                        <TableHead className="text-center">Created</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {loading ? (
                        <TableRow className="hover:bg-transparent"><TableCell colSpan={6} className="text-center text-muted-foreground py-8">Loading tenants...</TableCell></TableRow>
                    ) : tenants.length === 0 ? (
                        <TableRow className="hover:bg-transparent"><TableCell colSpan={6} className="text-center text-muted-foreground py-8">No tenants found</TableCell></TableRow>
                    ) : tenants.map((t) => (
                        <TableRow key={t.id}>
                            <TableCell className="text-left font-medium">{t.tenantName}</TableCell>
                            <TableCell className='text-left'>{t.tenantCode}</TableCell>
                            <TableCell className='text-center'>{t.phone || t.email}</TableCell>
                            <TableCell className='text-center'>{t.subscriptionPlan}</TableCell>
                            <TableCell className="text-center"><Badge variant={t.isActive ? 'success' : 'destructive'}>{t.isActive ? 'Active' : 'Deactive'}</Badge></TableCell>
                            <TableCell className="text-center">{new Date(t.createdAt).toLocaleDateString()}</TableCell>
                        </TableRow>
                    ))}
                </TableBody>
            </Table>
        </div>
    )
}

export default RecentTenantsTable
