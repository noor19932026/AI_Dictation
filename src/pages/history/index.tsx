import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Clock, ChevronRight, FileText } from 'lucide-react-taro'

interface DictationHistoryItem {
  id: string
  date: string
  subject: 'chinese' | 'english'
  words: string[]
  unit?: string
  totalWords: number
  grade?: string
  semester?: string
}

// 格式化单元信息显示
const formatUnitInfo = (item: DictationHistoryItem): string => {
  const subjectText = item.subject === 'chinese' ? '语文' : '英语'

  // 检查是否为自定义模式（自选词或错词听写）
  if (item.grade === 'custom' || !item.unit) {
    return `${subjectText} 自选听写`
  }

  // 年级显示
  const gradeText = item.grade ? `${item.grade}年级` : ''

  // 学期显示
  const semesterText = item.semester === 'up' ? '上' : item.semester === 'down' ? '下' : ''

  // 单元显示
  let unitText = ''
  if (item.unit) {
    // 检查是否包含逗号（多单元）
    if (item.unit.includes(',')) {
      unitText = `${item.unit}单元`
    } else {
      unitText = `第${item.unit}单元`
    }
  }

  // 组合显示
  const parts = [subjectText, gradeText, semesterText, unitText].filter(p => p)
  return parts.join(' ')
}

export default function HistoryPage() {
  const [historyList, setHistoryList] = useState<DictationHistoryItem[]>([])
  const [selectedTab, setSelectedTab] = useState('today')

  // 时间分类标签
  const tabs = [
    { key: 'today', label: '今日听写' },
    { key: 'yesterday', label: '昨日听写' },
    { key: 'week', label: '近一周' },
    { key: 'month', label: '近一个月' },
    { key: 'more', label: '更多' }
  ]

  // 页面加载时读取历史记录
  useEffect(() => {
    loadHistory()
  }, [])

  // 切换标签时重新筛选
  useEffect(() => {
    filterHistory(selectedTab)
  }, [selectedTab])

  // 读取历史记录
  const loadHistory = () => {
    try {
      const historyData = Taro.getStorageSync('dictationHistory') || []
      setHistoryList(historyData)
      filterHistory(selectedTab)
    } catch (error) {
      console.error('读取历史记录失败:', error)
    }
  }

  // 按时间筛选历史记录
  const filterHistory = (tab: string) => {
    try {
      const allHistory = Taro.getStorageSync('dictationHistory') || []
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000)
      const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)
      const monthStart = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000)

      let filtered: DictationHistoryItem[] = []

      switch (tab) {
        case 'today':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate >= todayStart && itemDate < new Date(todayStart.getTime() + 24 * 60 * 60 * 1000)
          })
          break
        case 'yesterday':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate >= yesterdayStart && itemDate < todayStart
          })
          break
        case 'week':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate >= weekStart && itemDate < todayStart
          })
          break
        case 'month':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate >= monthStart && itemDate < todayStart
          })
          break
        case 'more':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate < monthStart
          })
          break
      }

      setHistoryList(filtered)
    } catch (error) {
      console.error('筛选历史记录失败:', error)
    }
  }

  // 格式化时间显示
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${hours}:${minutes}`
  }

  // 格式化日期显示
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${month}-${day}`
  }

  // 查看历史记录详情
  const viewDetail = (item: DictationHistoryItem) => {
    // 将词单信息存储，跳转到详情页面
    Taro.setStorageSync('historyDetail', item)

    Taro.navigateTo({
      url: '/pages/history-detail/index'
    })
  }

  // 清空历史记录
  const clearHistory = () => {
    Taro.showModal({
      title: '提示',
      content: `确定要清空${tabs.find(t => t.key === selectedTab)?.label}的记录吗？`,
      success: (res) => {
        if (res.confirm) {
          try {
            const allHistory = Taro.getStorageSync('dictationHistory') || []

            // 根据当前标签，只清空对应时间段的历史
            let remainingHistory: DictationHistoryItem[] = []
            const now = new Date()
            const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
            const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000)
            const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)
            const monthStart = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000)

            switch (selectedTab) {
              case 'today':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return !(itemDate >= todayStart && itemDate < new Date(todayStart.getTime() + 24 * 60 * 60 * 1000))
                })
                break
              case 'yesterday':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return !(itemDate >= yesterdayStart && itemDate < todayStart)
                })
                break
              case 'week':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return !(itemDate >= weekStart && itemDate < todayStart)
                })
                break
              case 'month':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return !(itemDate >= monthStart && itemDate < todayStart)
                })
                break
              case 'more':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return !(itemDate < monthStart)
                })
                break
            }

            Taro.setStorageSync('dictationHistory', remainingHistory)
            loadHistory()

            Taro.showToast({
              title: '已清空',
              icon: 'success'
            })
          } catch (error) {
            console.error('清空历史记录失败:', error)
            Taro.showToast({
              title: '清空失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标题栏 */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <Text className="block text-lg font-bold text-gray-900">听写历史</Text>
      </View>

      {/* 时间分类标签 */}
      <View className="bg-white px-2 py-3 mb-4">
        <View style={{ display: 'flex', flexDirection: 'row', gap: '8px', overflowX: 'auto' }}>
          {tabs.map((tab) => (
            <View
              key={tab.key}
              className={`px-4 py-2 rounded-full flex-shrink-0 ${
                selectedTab === tab.key
                  ? 'bg-blue-500'
                  : 'bg-gray-100'
              }`}
              onClick={() => setSelectedTab(tab.key)}
            >
              <Text
                className={`text-sm ${
                  selectedTab === tab.key
                    ? 'text-white font-semibold'
                    : 'text-gray-600'
                }`}
              >
                {tab.label}
              </Text>
            </View>
          ))}
        </View>
      </View>

      {/* 历史记录列表 */}
      {historyList.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <Clock size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">暂无记录</Text>
        </View>
      ) : (
        <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {historyList.map((item) => (
            <Card
              key={item.id}
              className="shadow-sm cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => viewDetail(item)}
            >
              <CardContent className="p-4">
                <View className="flex items-center justify-between">
                  <View style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                    <View className="bg-blue-100 rounded-lg p-2 mt-1">
                      <FileText size={20} color="#4A90D9" />
                    </View>
                    <View>
                      <Text className="block text-base font-semibold text-gray-900 mb-1">
                        {formatUnitInfo(item)}
                      </Text>
                      <Text className="block text-xs text-gray-500 mb-1">
                        {formatDate(item.date)} {formatTime(item.date)}
                      </Text>
                      <View style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <Text className="block text-xs text-gray-600">
                          {item.totalWords} 个词
                        </Text>
                      </View>
                    </View>
                  </View>
                  <ChevronRight size={20} color="#999" />
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      )}

      {/* 底部操作按钮 */}
      {historyList.length > 0 && (
        <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6">
          <Button
            variant="outline"
            className="w-full h-12"
            onClick={clearHistory}
          >
            <Text className="block text-sm text-red-500">清空{tabs.find(t => t.key === selectedTab)?.label}</Text>
          </Button>
        </View>
      )}

      {/* 占位，避免内容被底部按钮遮挡 */}
      {historyList.length > 0 && <View className="h-20" />}
    </View>
  )
}
