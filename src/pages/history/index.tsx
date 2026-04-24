import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Clock, ChevronRight, FileText, List, LayoutGrid, Calendar, History } from 'lucide-react-taro'

interface DictationHistoryItem {
  id: string
  date: string
  subject: 'chinese' | 'english'
  words: string[]
  wordDetails?: Array<{
    word: string
    pinyin?: string
    phonetic?: string
    translation?: string
  }>
  unit?: string
  totalWords: number
  grade?: string
  semester?: string
  version?: string
}

interface WordCard {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  grade: string
  semester: string
  version?: string
  unit: string
  createdAt: string
  historyId: string
}

interface DictationStats {
  total: number
  chinese: number
  english: number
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
  const [selectedTab, setSelectedTab] = useState('more')
  const [displayMode, setDisplayMode] = useState<'history' | 'word'>('history')  // 展示方式：听写记录/单词卡片
  const [stats, setStats] = useState<DictationStats>({
    total: 0,
    chinese: 0,
    english: 0
  })

  // 时间分类标签
  const tabs = [
    { key: 'more', label: '全部' },
    { key: 'today', label: '今日听写' },
    { key: 'yesterday', label: '昨日听写' },
    { key: 'week', label: '近一周' }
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
      calculateStats(historyData)
    } catch (error) {
      console.error('读取历史记录失败:', error)
    }
  }

  // 计算统计数据
  const calculateStats = (allHistory: DictationHistoryItem[]) => {
    const total = allHistory.length
    const chinese = allHistory.filter(item => item.subject === 'chinese').length
    const english = allHistory.filter(item => item.subject === 'english').length
    setStats({ total, chinese, english })
  }

  // 按时间筛选历史记录
  const filterHistory = (tab: string) => {
    try {
      const allHistory = Taro.getStorageSync('dictationHistory') || []
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000)
      const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)

      let filtered: DictationHistoryItem[] = []

      switch (tab) {
        case 'today':
          filtered = allHistory.filter((item: DictationHistoryItem) => {
            const itemDate = new Date(item.date)
            return itemDate >= todayStart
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
            return itemDate >= weekStart
          })
          break
        case 'more':
          filtered = allHistory  // "全部" 显示所有记录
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

  // 格式化年级
  const formatGrade = (grade: string): string => {
    if (grade === 'custom') return '自选'
    return `${grade}年级`
  }

  // 格式化单元
  const formatUnit = (unit: string): string => {
    if (!unit) return ''
    if (unit.includes(',')) {
      return `${unit}单元`
    }
    return `第${unit}单元`
  }

  // 格式化教材版本
  const formatVersion = (version?: string): string => {
    if (!version) return ''
    const versionMap: Record<string, string> = {
      'pep': '人教版',
      'sujiao': '苏教版',
      'beishi': '北师版'
    }
    return versionMap[version] || version
  }

  // 将历史记录转换为单词卡片格式
  const convertToWordCards = (history: DictationHistoryItem[]): WordCard[] => {
    const wordCards: WordCard[] = []

    history.forEach(item => {
      // 如果有详细信息（wordDetails），使用详细信息
      if (item.wordDetails && item.wordDetails.length > 0) {
        item.wordDetails.forEach(detail => {
          wordCards.push({
            word: detail.word,
            pinyin: detail.pinyin,
            phonetic: detail.phonetic,
            translation: detail.translation,
            subject: item.subject,
            grade: item.grade || 'custom',
            semester: item.semester || 'up',
            version: item.version,
            unit: item.unit || '',
            createdAt: item.date,
            historyId: item.id
          })
        })
      } else {
        // 如果没有详细信息，只使用单词数组
        item.words.forEach(word => {
          wordCards.push({
            word: word,
            subject: item.subject,
            grade: item.grade || 'custom',
            semester: item.semester || 'up',
            version: item.version,
            unit: item.unit || '',
            createdAt: item.date,
            historyId: item.id
          })
        })
      }
    })

    // 按创建时间倒序排列
    return wordCards.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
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

            switch (selectedTab) {
              case 'today':
                remainingHistory = allHistory.filter((item: DictationHistoryItem) => {
                  const itemDate = new Date(item.date)
                  return itemDate < todayStart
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
                  return itemDate < weekStart
                })
                break
              case 'more':
                remainingHistory = []  // "全部" 清空所有记录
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
        <View className="flex items-center gap-3">
          <History size={24} color="#4A90D9" />
          <Text className="text-lg font-bold text-gray-900">听写历史</Text>
        </View>
        <Text className="text-sm text-gray-500 mt-1">
          查看你的听写记录
        </Text>
      </View>

      {/* 统计卡片 */}
      <Card className="m-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex justify-around">
            <View className="text-center">
              <Text className="block text-2xl font-bold text-blue-500">
                {stats.total}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">总次数</Text>
            </View>
            <View className="text-center">
              <Text className="block text-2xl font-bold text-green-500">
                {stats.chinese}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">语文</Text>
            </View>
            <View className="text-center">
              <Text className="block text-2xl font-bold text-orange-500">
                {stats.english}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">英语</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 时间分类标签 */}
      <Card className="mx-4 mb-4 shadow-sm">
        <CardContent className="p-4">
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
        </CardContent>
      </Card>

      {/* 展示方式切换（仅"全部"分类显示） */}
      {selectedTab === 'more' && historyList.length > 0 && (
        <Card className="mx-4 mb-4 shadow-sm">
          <CardContent className="p-4">
            <View className="flex justify-center">
              <ToggleGroup type="single" value={displayMode} onValueChange={(value: any) => value && setDisplayMode(value)}>
                <ToggleGroupItem value="history" className="flex-1">
                  <List size={16} color="#666" />
                  <Text className="block text-sm ml-2">听写记录</Text>
                </ToggleGroupItem>
                <ToggleGroupItem value="word" className="flex-1">
                  <LayoutGrid size={16} color="#666" />
                  <Text className="block text-sm ml-2">单词卡片</Text>
                </ToggleGroupItem>
              </ToggleGroup>
            </View>
          </CardContent>
        </Card>
      )}

      {/* 历史记录列表 */}
      {historyList.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <Clock size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">暂无记录</Text>
        </View>
      ) : selectedTab === 'more' && displayMode === 'word' ? (
        // 单词卡片展示方式（仅"全部"分类）
        <View className="px-4 pb-4">
          {convertToWordCards(historyList).map((wordCard, index) => (
            <Card key={index} className="mb-3 shadow-sm">
              <CardContent className="p-4">
                <View className="flex items-start justify-between">
                  <View className="flex-1">
                    {/* 单词 */}
                    <Text className="block text-lg font-bold text-gray-900 mb-1">
                      {wordCard.word}
                    </Text>

                    {/* 拼音/音标 */}
                    {wordCard.subject === 'chinese' && wordCard.pinyin && (
                      <Text className="block text-sm text-gray-500 mb-2">
                        {wordCard.pinyin}
                      </Text>
                    )}
                    {wordCard.subject === 'english' && wordCard.phonetic && (
                      <Text className="block text-sm text-gray-500 mb-2">
                        {wordCard.phonetic}
                      </Text>
                    )}

                    {/* 翻译（英语） */}
                    {wordCard.subject === 'english' && wordCard.translation && (
                      <Text className="block text-sm text-gray-600 mb-2">
                        {wordCard.translation}
                      </Text>
                    )}

                    {/* 详细信息 */}
                    <View className="flex flex-wrap gap-2 mt-2">
                      {/* 科目 */}
                      <View className="bg-blue-100 rounded-full px-2 py-1">
                        <Text className="block text-xs text-blue-700">
                          {wordCard.subject === 'chinese' ? '语文' : '英语'}
                        </Text>
                      </View>

                      {/* 年级 */}
                      <View className="bg-gray-100 rounded-full px-2 py-1">
                        <Text className="block text-xs text-gray-600">
                          {formatGrade(wordCard.grade)}
                        </Text>
                      </View>

                      {/* 学期 */}
                      <View className="bg-gray-100 rounded-full px-2 py-1">
                        <Text className="block text-xs text-gray-600">
                          {wordCard.semester === 'up' ? '上册' : '下册'}
                        </Text>
                      </View>

                      {/* 教材 */}
                      {wordCard.version && (
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {formatVersion(wordCard.version)}
                          </Text>
                        </View>
                      )}

                      {/* 单元 */}
                      {wordCard.unit && (
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {formatUnit(wordCard.unit)}
                          </Text>
                        </View>
                      )}
                    </View>

                    {/* 学习时间 */}
                    <View className="flex items-center gap-1 mt-3">
                      <Calendar size={14} color="#999" />
                      <Text className="block text-xs text-gray-400">
                        {formatDate(wordCard.createdAt)}
                      </Text>
                    </View>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      ) : (
        // 听写记录展示方式（默认方式）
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
