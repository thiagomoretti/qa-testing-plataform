import { useEffect, useMemo, useState } from 'react'
import { Plus, Search, SlidersHorizontal } from 'lucide-react'
import { api } from '../services/api'

type ModuleName = 'users' | 'customers' | 'categories' | 'products' | 'orders' | 'stock' | 'reports'

const moduleConfig: Record<ModuleName, { title: string; description: string; singular: string }> = {
  users: { title: 'Usuarios', description: 'Gerencie contas, perfis de acesso e ativacao.', singular: 'Usuario' },
  customers: { title: 'Clientes', description: 'Cadastre e consulte os clientes da plataforma.', singular: 'Cliente' },
  categories: { title: 'Categorias', description: 'Organize os produtos por categorias.', singular: 'Categoria' },
  products: { title: 'Produtos', description: 'Controle cadastro, preco e quantidade em estoque.', singular: 'Produto' },
  orders: { title: 'Pedidos', description: 'Consulte pedidos e acompanhe seu status.', singular: 'Pedido' },
  stock: { title: 'Movimentacao de estoque', description: 'Historico de entradas, saidas, ajustes e devolucoes.', singular: 'Movimentacao' },
  reports: { title: 'Relatorios', description: 'Filtros para vendas, estoque, clientes e pedidos.', singular: 'Relatorio' },
}

export function ModulePage({ module }: { module: ModuleName }) {
  const config = moduleConfig[module]
  const [search, setSearch] = useState('')
  const [status, setStatus] = useState('TODOS')
  const [showFilters, setShowFilters] = useState(false)
  const [rows, setRows] = useState<Record<string, unknown>[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [creating, setCreating] = useState(false)
  const [payloadText, setPayloadText] = useState('{}')

  const statusOptions = useMemo(
    () => module === 'orders'
      ? ['TODOS', 'PENDENTE', 'APROVADO', 'PROCESSANDO', 'CONCLUIDO', 'CANCELADO']
      : ['TODOS', 'ATIVO', 'INATIVO'],
    [module],
  )

  const endpoint = module === 'stock'
    ? '/stock/movements'
    : module === 'reports'
      ? '/reports/summary'
      : `/${module}`

  const loadRows = async () => {
    setLoading(true)
    setError('')
    try {
      const response = await api.get(endpoint, {
        params: {
          search: search || undefined,
          active: status === 'ATIVO' ? 'true' : status === 'INATIVO' ? 'false' : undefined,
        },
      })
      setRows(Array.isArray(response.data) ? response.data : (response.data.data ?? []))
    } catch (caught) {
      setError('Nao foi possivel carregar os dados deste modulo.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    void loadRows()
  }, [module, status, search])

  const createRecord = async () => {
    setError('')
    try {
      const payload = JSON.parse(payloadText)
      await api.post(endpoint, payload)
      setCreating(false)
      setPayloadText('{}')
      await loadRows()
    } catch (caught) {
      setError(caught instanceof SyntaxError
        ? 'Informe um JSON valido.'
        : 'Nao foi possivel criar o registro.')
    }
  }

  const deleteRecord = async (id: unknown) => {
    if (!id || !window.confirm('Deseja realmente excluir este registro?')) return
    try {
      await api.delete(`${endpoint}/${String(id)}`)
      await loadRows()
    } catch (caught) {
      setError('Nao foi possivel excluir. Verifique dependencias ou permissoes.')
    }
  }

  const getStatus = (row: Record<string, unknown>) =>
    row.active === true ? 'Ativo' : row.active === false ? 'Inativo' : String(row.status ?? '-')

  const getTitle = (row: Record<string, unknown>) =>
    String(row.name ?? row.number ?? row.reason ?? row.id ?? '-')

  const getSubtitle = (row: Record<string, unknown>) =>
    String(
      row.email ??
      row.sku ??
      (row.customer as Record<string, unknown> | undefined)?.name ??
      (row.product as Record<string, unknown> | undefined)?.name ??
      row.cpf ??
      '',
    )

  return (
    <div>
      <div className="page-header">
        <div>
          <span className="eyebrow">Modulo administrativo</span>
          <h1>{config.title}</h1>
          <p className="page-description">{config.description}</p>
        </div>
        {module !== 'reports' && (
          <button className="primary-button compact" type="button" onClick={() => setCreating(true)}>
            <Plus size={17} />
            Novo {config.singular}
          </button>
        )}
      </div>

      <section className="panel table-panel">
        <div className="toolbar">
          <label className="search-field">
            <Search size={17} />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={`Pesquisar ${config.title.toLowerCase()}...`}
            />
          </label>
          <button
            className={`secondary-button ${showFilters ? 'button-active' : ''}`}
            type="button"
            onClick={() => setShowFilters((current) => !current)}
          >
            <SlidersHorizontal size={16} />
            Filtros
          </button>
        </div>

        {showFilters && (
          <div className="filter-row">
            <label>
              Status
              <select value={status} onChange={(event) => setStatus(event.target.value)}>
                {statusOptions.map((option) => <option key={option}>{option}</option>)}
              </select>
            </label>
          </div>
        )}

        {error && <div className="alert alert-error module-alert" role="alert">{error}</div>}

        {creating && (
          <div className="create-panel">
            <div>
              <strong>Novo {config.singular}</strong>
              <p>Informe o JSON esperado pelo endpoint {endpoint}.</p>
            </div>
            <textarea value={payloadText} onChange={(event) => setPayloadText(event.target.value)} rows={7} />
            <div className="create-actions">
              <button className="secondary-button" type="button" onClick={() => setCreating(false)}>Cancelar</button>
              <button className="primary-button" type="button" onClick={() => void createRecord()}>Criar</button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="page-loading">Carregando registros...</div>
        ) : rows.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon"><Search size={22} /></div>
            <h2>Nenhum registro encontrado</h2>
            <p>A pesquisa atual nao retornou registros cadastrados.</p>
          </div>
        ) : (
          <div className="data-table">
            {rows.map((row, index) => (
              <div className="data-row" key={String(row.id ?? index)}>
                <div>
                  <strong>{getTitle(row)}</strong>
                  {getSubtitle(row) && <span>{getSubtitle(row)}</span>}
                </div>
                <span className={`status-badge ${getStatus(row) === 'Ativo' ? 'status-active' : ''}`}>{getStatus(row)}</span>
                {module !== 'stock' && module !== 'reports' && (
                  <button className="table-delete" type="button" onClick={() => void deleteRecord(row.id)}>
                    Excluir
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
