import { useEffect, useState } from 'react'
import {
  Boxes,
  Package,
  ShoppingCart,
  TrendingUp,
  TriangleAlert,
  Users,
  Warehouse,
  RefreshCw,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { api } from '../services/api'

interface DashboardData {
  users: number
  customers: number
  products: number
  categories: number
  orders: number
  lowStockProducts: number
  totalSales: number
}

export function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const loadData = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get<DashboardData>('/dashboard')
      setData(response.data)
    } catch {
      setError('Nao foi possivel carregar os indicadores.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadData()
  }, [])

  const cards = data ? [
    { label: 'Usuarios', value: data.users, icon: Users, tone: 'blue' },
    { label: 'Clientes', value: data.customers, icon: Boxes, tone: 'purple' },
    { label: 'Produtos', value: data.products, icon: Package, tone: 'green' },
    { label: 'Pedidos', value: data.orders, icon: ShoppingCart, tone: 'orange' },
  ] : []

  const chartData = data ? [
    { name: 'Usuarios', valor: data.users },
    { name: 'Clientes', valor: data.customers },
    { name: 'Produtos', valor: data.products },
    { name: 'Pedidos', valor: data.orders },
  ] : []

  return (
    <div className="dashboard">
      <div className="page-header">
        <div>
          <span className="eyebrow">Visao geral</span>
          <h1>Dashboard</h1>
        </div>
        <button className="secondary-button" type="button" onClick={() => void loadData()}>
          <RefreshCw size={16} />
          Atualizar
        </button>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      {loading ? (
        <div className="page-loading">Carregando indicadores...</div>
      ) : data ? (
        <>
          <section className="metric-grid">
            {cards.map(({ label, value, icon: Icon, tone }) => (
              <article className="metric-card" key={label}>
                <div className={`metric-icon metric-icon-${tone}`}><Icon size={20} /></div>
                <div>
                  <span>{label}</span>
                  <strong>{value}</strong>
                </div>
              </article>
            ))}
          </section>

          <section className="dashboard-grid">
            <article className="panel">
              <div className="panel-header">
                <div>
                  <span className="eyebrow">Indicadores</span>
                  <h2>Dados cadastrados</h2>
                </div>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} />
                    <XAxis dataKey="name" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="valor" fill="#4f46e5" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </article>

            <div className="summary-column">
              <article className="summary-card">
                <div className="summary-icon success"><TrendingUp size={20} /></div>
                <div>
                  <span>Vendas concluidas</span>
                  <strong>R$ {data.totalSales.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</strong>
                </div>
              </article>
              <article className="summary-card">
                <div className="summary-icon warning"><TriangleAlert size={20} /></div>
                <div>
                  <span>Estoque baixo</span>
                  <strong>{data.lowStockProducts} produtos</strong>
                </div>
              </article>
              <article className="summary-card">
                <div className="summary-icon neutral"><Warehouse size={20} /></div>
                <div>
                  <span>Categorias</span>
                  <strong>{data.categories}</strong>
                </div>
              </article>
            </div>
          </section>
        </>
      ) : null}
    </div>
  )
}
