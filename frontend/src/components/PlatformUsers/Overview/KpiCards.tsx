import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Building2, Users, UserCheck } from 'lucide-react'

type Props = { totalTenants?: number | null; activeTenants?: number | null; platformUsers?: number | null; loading?: boolean }

const KpiCards = ({ totalTenants = null, activeTenants = null, platformUsers = null, loading }: Props) => {
    const fmt = (v: number | null) => loading ? '...' : (v ?? '--')
    return (
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full'>
            <Card>
                <CardHeader className='flex flex-row items-center justify-between'>
                    <CardTitle className='text-muted-foreground font-medium'>Total Tenants</CardTitle>
                    <Building2 className='text-muted-foreground h-5 w-5' />
                </CardHeader>
                <CardContent className='flex items-end gap-3'>
                    <span className='text-3xl font-semibold tracking-tight'>{fmt(totalTenants)}</span>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className='flex flex-row items-center justify-between'>
                    <CardTitle className='text-muted-foreground font-medium'>Active Tenants</CardTitle>
                    <UserCheck className='text-muted-foreground h-5 w-5' />
                </CardHeader>
                <CardContent className='flex items-end gap-3'>
                    <span className='text-3xl font-semibold tracking-tight'>{fmt(activeTenants)}</span>
                </CardContent>
            </Card>

            <Card>
                <CardHeader className='flex flex-row items-center justify-between'>
                    <CardTitle className='text-muted-foreground font-medium'>Platform Users</CardTitle>
                    <Users className='text-muted-foreground h-5 w-5' />
                </CardHeader>
                <CardContent className='flex items-end gap-3'>
                    <span className='text-3xl font-semibold tracking-tight'>{fmt(platformUsers)}</span>
                </CardContent>
            </Card>
        </div>
    )
}

export default KpiCards
