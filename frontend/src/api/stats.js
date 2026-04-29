import request from './request'

export async function getStats() {
  const [overviewRes, categoryRes] = await Promise.all([
    request.get('/stats/overview'),
    request.get('/stats/by-category'),
  ])
  const overview = overviewRes.data || {}
  const categories = categoryRes.data || []

  // 获取物品列表用于状态分布和排行
  const itemsRes = await request.get('/items', { params: { pageSize: 100 } })
  const items = itemsRes.data?.list || []

  // 统计状态分布
  const statusMap = {}
  items.forEach(item => {
    const s = item.status || '在用'
    statusMap[s] = (statusMap[s] || 0) + 1
  })
  const statusCounts = Object.entries(statusMap).map(([name, count]) => ({ name, count }))

  // 价值排行 TOP 5
  const topItems = [...items]
    .sort((a, b) => (b.price || 0) - (a.price || 0))
    .slice(0, 5)

  return {
    code: 0,
    data: {
      totalCount: overview.totalItems || 0,
      totalValue: overview.totalValue || 0,
      categories: categories.map(c => ({ name: c.category, count: c.count, value: c.value })),
      statusCounts,
      topItems,
    },
  }
}
