import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Clock, ChevronRight, List, Grid3x3 } from 'lucide-react-taro'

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

interface MyWord {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  grade: string
  semester: 'up' | 'down'
  version: string
  unit: string
  createdAt: string
  type?: string
  accent?: string
  historyId: string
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
  const [viewMode, setViewMode] = useState<'history' | 'words'>('history')
  const [allWords, setAllWords] = useState<MyWord[]>([])
  const [wordSubjectTab, setWordSubjectTab] = useState<'all' | 'chinese' | 'english'>('all')
  const [wordDisplayMode, setWordDisplayMode] = useState<'card' | 'record'>('card')
  const [selectedDate, setSelectedDate] = useState<string>('all')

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
    loadAllWords()
  }, [])

  // 切换标签时重新筛选
  useEffect(() => {
    filterHistory(selectedTab)
  }, [selectedTab])

  // 切换到"全部"标签时重置视图模式
  const handleTabChange = (key: string) => {
    setSelectedTab(key)
    if (key === 'more') {
      setViewMode('history')
    }
  }

  // 读取所有单词
  const loadAllWords = () => {
    try {
      const wordsData = Taro.getStorageSync('myWords') || []
      setAllWords(wordsData)
    } catch (error) {
      console.error('读取我的单词失败:', error)
    }
  }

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
          // "全部"显示所有历史记录
          filtered = allHistory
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

  // 获取筛选后的单词列表
  const getFilteredWords = (): MyWord[] => {
    let filtered = [...allWords]

    // 按科目筛选
    if (wordSubjectTab !== 'all') {
      filtered = filtered.filter(word => word.subject === wordSubjectTab)
    }

    // 按日期筛选
    if (selectedDate !== 'all') {
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

      if (selectedDate === 'today') {
        filtered = filtered.filter(word => {
          const wordDate = new Date(word.createdAt)
          return wordDate >= todayStart
        })
      } else if (selectedDate === 'week') {
        const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)
        filtered = filtered.filter(word => {
          const wordDate = new Date(word.createdAt)
          return wordDate >= weekStart
        })
      }
    }

    // 按创建时间倒序排序
    filtered.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return filtered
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
                // "全部"清空所有历史记录
                remainingHistory = []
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
              onClick={() => handleTabChange(tab.key)}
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

      {/* "全部"Tab 下的视图模式切换 */}
      {selectedTab === 'more' && (
        <View className="bg-white px-4 py-3 mb-4">
          <View className="flex items-center justify-between mb-3">
            <Text className="block text-sm font-medium text-gray-700">视图模式</Text>
            <ToggleGroup
              type="single"
              value={viewMode}
              onValueChange={(value: 'history' | 'words') => {
                if (value) setViewMode(value)
              }}
            >
              <ToggleGroupItem value="history" aria-label="历史记录">
                <List size={16} color={viewMode === 'history' ? '#1890ff' : '#666'} />
                <Text className="text-xs ml-1" style={{ color: viewMode === 'history' ? '#1890ff' : '#666' }}>历史记录</Text>
              </ToggleGroupItem>
              <ToggleGroupItem value="words" aria-label="单词列表">
                <Grid3x3 size={16} color={viewMode === 'words' ? '#1890ff' : '#666'} />
                <Text className="text-xs ml-1" style={{ color: viewMode === 'words' ? '#1890ff' : '#666' }}>单词列表</Text>
              </ToggleGroupItem>
            </ToggleGroup>
          </View>
        </View>
      )}

      {/* 单词列表视图 */}
      {selectedTab === 'more' && viewMode === 'words' && (
        <View>
          {/* 统计信息 */}
          <View className="bg-white px-4 py-4 mb-3">
            <View style={{ display: 'flex', justifyContent: 'space-around' }}>
              <View className="text-center">
                <Text className="block text-2xl font-bold text-blue-600">{allWords.length}</Text>
                <Text className="block text-xs text-gray-500 mt-1">总词数</Text>
              </View>
              <View className="text-center">
                <Text className="block text-2xl font-bold text-green-600">
                  {allWords.filter(w => w.subject === 'chinese').length}
                </Text>
                <Text className="block text-xs text-gray-500 mt-1">中文</Text>
              </View>
              <View className="text-center">
                <Text className="block text-2xl font-bold text-purple-600">
                  {allWords.filter(w => w.subject === 'english').length}
                </Text>
                <Text className="block text-xs text-gray-500 mt-1">英文</Text>
              </View>
            </View>
          </View>

          {/* 科目切换 */}
          <View className="bg-white px-2 py-3 mb-3">
            <View style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
              {[
                { key: 'all', label: '全部' },
                { key: 'chinese', label: '语文' },
                { key: 'english', label: '英语' }
              ].map(tab => (
                <View
                  key={tab.key}
                  className={`px-4 py-2 rounded-full flex-1 text-center ${
                    wordSubjectTab === tab.key ? 'bg-blue-500' : 'bg-gray-100'
                  }`}
                  onClick={() => setWordSubjectTab(tab.key as any)}
                >
                  <Text className={`text-sm ${wordSubjectTab === tab.key ? 'text-white font-medium' : 'text-gray-600'}`}>
                    {tab.label}
                  </Text>
                </View>
              ))}
            </View>
          </View>

          {/* 筛选条件 */}
          <View className="bg-white px-4 py-3 mb-3">
            <View className="flex flex-wrap gap-2">
              {[
                { key: 'all', label: '全部时间' },
                { key: 'today', label: '今天' },
                { key: 'week', label: '近一周' }
              ].map(option => (
                <View
                  key={option.key}
                  className={`px-3 py-1 rounded-full text-xs ${
                    selectedDate === option.key ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
                  }`}
                  onClick={() => setSelectedDate(option.key)}
                >
                  <Text>{option.label}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* 展示方式切换 */}
          <View className="bg-white px-4 py-3 mb-3">
            <View className="flex items-center justify-between">
              <Text className="block text-sm font-medium text-gray-700">展示方式</Text>
              <ToggleGroup
                type="single"
                value={wordDisplayMode}
                onValueChange={(value: 'card' | 'record') => {
                  if (value) setWordDisplayMode(value)
                }}
              >
                <ToggleGroupItem value="card" aria-label="单词卡片">
                  <Grid3x3 size={16} color={wordDisplayMode === 'card' ? '#1890ff' : '#666'} />
                  <Text className="text-xs ml-1" style={{ color: wordDisplayMode === 'card' ? '#1890ff' : '#666' }}>单词卡片</Text>
                </ToggleGroupItem>
                <ToggleGroupItem value="record" aria-label="听写记录">
                  <List size={16} color={wordDisplayMode === 'record' ? '#1890ff' : '#666'} />
                  <Text className="text-xs ml-1" style={{ color: wordDisplayMode === 'record' ? '#1890ff' : '#666' }}>听写记录</Text>
                </ToggleGroupItem>
              </ToggleGroup>
            </View>
          </View>

          {/* 单词卡片视图 */}
          {wordDisplayMode === 'card' && (
            <View className="px-4 pb-4">
              {getFilteredWords().map((word, index) => (
                <Card key={index} className="shadow-sm mb-3">
                  <CardContent className="p-4">
                    <Text className="block text-lg font-bold text-gray-900 mb-2">{word.word}</Text>
                    {word.pinyin && (
                      <Text className="block text-sm text-gray-500 mb-1">{word.pinyin}</Text>
                    )}
                    {word.phonetic && (
                      <Text className="block text-sm text-gray-500 mb-1">{word.phonetic}</Text>
                    )}
                    {word.translation && (
                      <Text className="block text-sm text-gray-600 mb-2">{word.translation}</Text>
                    )}
                    <View className="flex flex-wrap gap-2 mt-3">
                      <Text className="block text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                        {word.grade}年级
                      </Text>
                      <Text className="block text-xs bg-green-100 text-green-600 px-2 py-1 rounded">
                        {word.semester === 'up' ? '上' : '下'}学期
                      </Text>
                      <Text className="block text-xs bg-purple-100 text-purple-600 px-2 py-1 rounded">
                        {word.version}
                      </Text>
                      <Text className="block text-xs bg-orange-100 text-orange-600 px-2 py-1 rounded">
                        第{word.unit}单元
                      </Text>
                    </View>
                  </CardContent>
                </Card>
              ))}
              {getFilteredWords().length === 0 && (
                <View className="text-center py-12">
                  <Text className="block text-sm text-gray-400">暂无单词记录</Text>
                </View>
              )}
            </View>
          )}

          {/* 听写记录视图 */}
          {wordDisplayMode === 'record' && (
            <View className="px-4 pb-4">
              {(() => {
                const filteredWords = getFilteredWords()
                const groupedByHistory = new Map<string, MyWord[]>()

                filteredWords.forEach(word => {
                  if (!groupedByHistory.has(word.historyId)) {
                    groupedByHistory.set(word.historyId, [])
                  }
                  groupedByHistory.get(word.historyId)!.push(word)
                })

                return Array.from(groupedByHistory.entries()).map(([historyId, words]) => {
                  const firstWord = words[0]
                  return (
                    <Card key={historyId} className="shadow-sm mb-3">
                      <CardContent className="p-4">
                        <View className="flex items-center justify-between mb-3">
                          <Text className="block text-sm font-semibold text-gray-700">
                            {firstWord.grade}年级 {firstWord.semester === 'up' ? '上' : '下'}学期
                          </Text>
                          <Text className="block text-xs text-gray-400">
                            {new Date(firstWord.createdAt).toLocaleString()}
                          </Text>
                        </View>
                        <View className="flex flex-wrap gap-2 mb-3">
                          <Text className="block text-xs bg-blue-100 text-blue-600 px-2 py-1 rounded">
                            {firstWord.version}
                          </Text>
                          <Text className="block text-xs bg-green-100 text-green-600 px-2 py-1 rounded">
                            第{firstWord.unit}单元
                          </Text>
                        </View>
                        <View style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {words.map((word, index) => (
                            <View
                              key={index}
                              className="bg-gray-100 px-3 py-2 rounded-lg"
                            >
                              <Text className="block text-sm text-gray-900">{word.word}</Text>
                              {word.translation && (
                                <Text className="block text-xs text-gray-500">{word.translation}</Text>
                              )}
                            </View>
                          ))}
                        </View>
                      </CardContent>
                    </Card>
                  )
                })
              })()}
              {getFilteredWords().length === 0 && (
                <View className="text-center py-12">
                  <Text className="block text-sm text-gray-400">暂无单词记录</Text>
                </View>
              )}
            </View>
          )}
        </View>
      )}

      {/* 历史记录列表视图 */}
      {(selectedTab !== 'more' || (selectedTab === 'more' && viewMode === 'history')) && (
        <>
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
                          <Clock size={20} color="#4A90D9" />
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
        </>
      )}
    </View>
  )
}
