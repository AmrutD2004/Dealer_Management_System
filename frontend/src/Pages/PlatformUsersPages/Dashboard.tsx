import { getPlatformUserList, getTenantList } from '@/api/endpoints'
import DashboardLayout from '@/components/layout/PlatformLayout/DashboardLayout'
import KpiCards from '@/components/PlatformUsers/Overview/KpiCards'
import OverviewHeader from '@/components/PlatformUsers/Overview/OverviewHeader'
import RecentTenants from '@/components/PlatformUsers/Overview/RecentTenants'
import { getErrorMessage } from '@/lib/utils'
import { toast } from '@/components/ui/toast'
import type { tenantType } from '@/Types/tenantCreateType'
import { useEffect, useState } from 'react'

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [totalTenants, setTotalTenants] = useState<number | null>(null)
  const [activeTenants, setActiveTenants] = useState<number | null>(null)
  const [platformUsers, setPlatformUsers] = useState<number | null>(null)
  const [recentTenants, setRecentTenants] = useState<tenantType[]>([])

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [tenantsRes, usersRes] = await Promise.all([getTenantList(0, 100), getPlatformUserList(0, 1)])
        const tenants: tenantType[] = tenantsRes?.data?.tenants || []
        const count = tenantsRes?.data?.count ?? tenants.length
        setTotalTenants(count)
        setActiveTenants(tenants.filter((t) => t.isActive).length)
        setPlatformUsers(usersRes?.data?.count ?? (usersRes?.data?.user?.length ?? 0))
        setRecentTenants([...tenants].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()).slice(0, 5))
      } catch (err) {
        toast.add({ type: 'error', description: getErrorMessage(err) })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  return (
    <DashboardLayout>
      <div className='px-7 pt-6 pb-5 space-y-5'>
        <OverviewHeader />
        <KpiCards totalTenants={totalTenants} activeTenants={activeTenants} platformUsers={platformUsers} loading={loading} />
        <RecentTenants tenants={recentTenants} loading={loading} />
      </div>
    </DashboardLayout>
  )
}

export default Dashboard
