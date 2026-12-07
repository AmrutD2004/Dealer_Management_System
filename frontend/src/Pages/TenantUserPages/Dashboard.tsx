import { getCustomerList, getJobCardList, getMRNList, getServiceAppointmentList, getVehicleList } from '@/api/endpoints'
import TenantDashboardLayout from '@/components/layout/TenantLayout/DashboardLayout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from '@/components/ui/toast'
import { getErrorMessage } from '@/lib/utils'
import { CalendarClock, Car, ClipboardList, FileText, Users } from 'lucide-react'
import { useEffect, useState } from 'react'

const Dashboard = () => {
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ customers: 0, vehicles: 0, jobCards: 0, openJobCards: 0, appointments: 0, mrns: 0 })

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      try {
        const [customers, vehicles, jobCards, appointments, mrns] = await Promise.all([
          getCustomerList(0, 100),
          getVehicleList(0, 100),
          getJobCardList(0, 100),
          getServiceAppointmentList(),
          getMRNList(),
        ])
        const jobCardList = jobCards?.data || []
        const openJobCards = jobCardList.filter((j: { status?: string }) => j.status === 'OPEN').length
        setStats({
          customers: customers?.count ?? (customers?.data?.length ?? 0),
          vehicles: vehicles?.count ?? (vehicles?.data?.length ?? 0),
          jobCards: jobCards?.count ?? jobCardList.length,
          openJobCards,
          appointments: appointments?.count ?? (appointments?.data?.length ?? 0),
          mrns: mrns?.count ?? (mrns?.data?.length ?? 0),
        })
      } catch (err) {
        toast.add({ type: 'error', description: getErrorMessage(err) })
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const cards = [
    { label: 'Customers', value: stats.customers, icon: Users },
    { label: 'Vehicles', value: stats.vehicles, icon: Car },
    { label: 'Job Cards', value: stats.jobCards, icon: ClipboardList },
    { label: 'Open Job Cards', value: stats.openJobCards, icon: ClipboardList },
    { label: 'Service Appointments', value: stats.appointments, icon: CalendarClock },
    { label: 'MRNs', value: stats.mrns, icon: FileText },
  ]

  return (
    <TenantDashboardLayout>
      <div className='max-w-7xl mx-auto px-7 py-5 space-y-5'>
        <div>
          <h1 className='font-semibold tracking-tight text-2xl text-foreground'>Dashboard</h1>
          <p className='text-muted-foreground font-medium text-sm'>Overview of key tenant operations.</p>
        </div>
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 w-full'>
          {cards.map(({ label, value, icon: Icon }) => (
            <Card key={label}>
              <CardHeader className='flex flex-row items-center justify-between'>
                <CardTitle className='text-muted-foreground font-medium'>{label}</CardTitle>
                <Icon className='text-muted-foreground h-5 w-5' />
              </CardHeader>
              <CardContent className='flex items-end gap-3'>
                <span className='text-3xl font-semibold tracking-tight'>{loading ? '...' : value}</span>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </TenantDashboardLayout>
  )
}

export default Dashboard
