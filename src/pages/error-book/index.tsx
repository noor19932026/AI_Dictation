import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { BookOpen, Trash2, Play, List, LayoutGrid, Calendar } from 'lucide-react-taro'

interface DictationError {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  type?: string
  addedAt: string
}

interface ErrorRecord {
  date: string
  subject: 'chinese' | 'english'
  errors: DictationError[]
  totalCount: number
}

interface ErrorStats {
  total: number
  chinese: number
  english: number
}

export default function ErrorBook() {
  const [allErrors, setAllErrors] = useState<DictationError[]>([])
  const [filteredErrors, setFilteredErrors] = useState<DictationError[]>([])
  const [selectedTab, setSelectedTab] = useState('more')
  const [displayMode, setDisplayMode] = useState<'record' | 'word'>('word')  // 展示方式：听写记录/单词卡片
  const [stats, setStats] = useState<ErrorStats>({
    total: 0,
    chinese: 0,
    english: 0
  })
  const [selectedErrors, setSelectedErrors] = useState<Set<number>>(new Set())
  const [selectedTabType, setSelectedTabType] = useState<'chinese' | 'english'>('chinese')

  // 时间分类标签
  const timeTabs = [
    { key: 'more', label: '全部' },
    { key: 'today', label: '今日' },
    { key: 'yesterday', label: '昨日' },
    { key: 'week', label: '近一周' }
  ]

  // 页面加载时读取错词本
  useEffect(() => {
    loadErrors()
  }, [])

  // 切换时间标签时重新筛选
  useEffect(() => {
    filterErrorsByTime(selectedTab)
  }, [selectedTab])

  // 切换科目标签时重新筛选
  useEffect(() => {
    filterErrorsBySubject(selectedTabType)
  }, [selectedTabType])

  // 读取错词本
  const loadErrors = () => {
    try {
      const errorList: DictationError[] = Taro.getStorageSync('dictationErrors') || []
      console.log('从本地存储读取的完整错词本:', errorList)
      setAllErrors(errorList)
      filterErrorsByTime(selectedTab)
      filterErrorsBySubject(selectedTabType)
      calculateStats(errorList)
    } catch (error) {
      console.error('读取错词本失败:', error)
    }
  }

  // 计算统计数据
  const calculateStats = (errors: DictationError[]) => {
    const total = errors.length
    const chinese = errors.filter(e => e.subject === 'chinese').length
    const english = errors.filter(e => e.subject === 'english').length
    setStats({ total, chinese, english })
  }

  // 按时间筛选错词
  const filterErrorsByTime = (tab: string) => {
    try {
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())
      const yesterdayStart = new Date(todayStart.getTime() - 24 * 60 * 60 * 1000)
      const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)

      let filtered: DictationError[] = []

      switch (tab) {
        case 'today':
          filtered = allErrors.filter((item: DictationError) => {
            const itemDate = new Date(item.addedAt)
            return itemDate >= todayStart
          })
          break
        case 'yesterday':
          filtered = allErrors.filter((item: DictationError) => {
            const itemDate = new Date(item.addedAt)
            return itemDate >= yesterdayStart && itemDate < todayStart
          })
          break
        case 'week':
          filtered = allErrors.filter((item: DictationError) => {
            const itemDate = new Date(item.addedAt)
            return itemDate >= weekStart
          })
          break
        case 'more':
          filtered = allErrors  // "全部" 显示所有记录
          break
      }

      setFilteredErrors(filtered)
    } catch (error) {
      console.error('筛选错词失败:', error)
    }
  }

  // 按科目筛选错词
  const filterErrorsBySubject = (subject: 'chinese' | 'english') => {
    const subjectFiltered = filteredErrors.filter(error => error.subject === subject)
    setFilteredErrors(subjectFiltered)
  }

  // 按日期分组错词（听写记录展示方式）
  const groupErrorsByDate = (errors: DictationError[]): ErrorRecord[] => {
    const grouped = new Map<string, DictationError[]>()

    errors.forEach(error => {
      const date = new Date(error.addedAt)
      const dateKey = `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`

      if (!grouped.has(dateKey)) {
        grouped.set(dateKey, [])
      }
      grouped.get(dateKey)!.push(error)
    })

    // 转换为数组，按日期降序排列
    return Array.from(grouped.entries())
      .map(([date, errs]) => ({
        date,
        subject: errs[0].subject,
        errors: errs,
        totalCount: errs.length
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
  }

  // 格式化日期显示
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${month}-${day}`
  }

  // 切换选择
  const toggleSelection = (index: number) => {
    setSelectedErrors(prev => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  // 删除选中的错词
  const deleteSelected = () => {
    if (selectedErrors.size === 0) {
      Taro.showToast({
        title: '请选择要删除的错词',
        icon: 'none'
      })
      return
    }

    Taro.showModal({
      title: '确认删除',
      content: `确定删除选中的 ${selectedErrors.size} 个错词吗？`,
      success: (res) => {
        if (res.confirm) {
          const updatedErrors = filteredErrors.filter((_, index) => !selectedErrors.has(index))
          // 更新全部错词列表
          const allErrorsUpdated = allErrors.filter(err =>
            !updatedErrors.some(updated => updated.word === err.word && updated.subject === err.subject)
          )

          Taro.setStorageSync('dictationErrors', allErrorsUpdated)
          setAllErrors(allErrorsUpdated)
          setFilteredErrors(updatedErrors)
          calculateStats(allErrorsUpdated)
          setSelectedErrors(new Set())

          Taro.showToast({
            title: '删除成功',
            icon: 'success'
          })
        }
      }
    })
  }

  // 清空错词本
  const clearAll = () => {
    if (currentErrors.length === 0) {
      Taro.showToast({
        title: '错词本为空',
        icon: 'none'
      })
      return
    }

    Taro.showModal({
      title: '确认清空',
      content: `确定要清空当前显示的所有错词吗？此操作不可恢复。`,
      success: (res) => {
        if (res.confirm) {
          // 清空当前科目的错词
          const allErrorsUpdated = allErrors.filter(error => error.subject !== selectedTabType)

          Taro.setStorageSync('dictationErrors', allErrorsUpdated)
          setAllErrors(allErrorsUpdated)
          setFilteredErrors([])
          calculateStats(allErrorsUpdated)

          Taro.showToast({
            title: '已清空错词本',
            icon: 'success'
          })
        }
      }
    })
  }

  // 开始错词听写
  const startDictation = () => {
    if (currentErrors.length === 0) {
      Taro.showToast({
        title: '错词本为空',
        icon: 'none'
      })
      return
    }

    // 将错词转换为词单格式，添加 subject 字段
    const wordList = currentErrors.map(error => ({
      word: error.word,
      pinyin: error.pinyin,
      phonetic: error.phonetic,
      translation: error.translation,
      type: error.type,
      subject: error.subject
    }))

    console.log('错词本播放（带subject）:', wordList)

    // 序列化词单
    const wordsParam = encodeURIComponent(JSON.stringify(wordList))

    // 跳转到听写播放页
    Taro.redirectTo({
      url: `/pages/dictation-play/index?subject=${currentErrors[0].subject}&mode=custom&words=${wordsParam}`
    })
  }

  // 处理科目标签切换
  const handleSubjectTabChange = (value: 'chinese' | 'english') => {
    setSelectedTabType(value)
    setSelectedTab('more')  // 重置时间标签为全部
    setSelectedErrors(new Set())
  }

  // 处理时间标签切换
  const handleTimeTabChange = (tab: string) => {
    setSelectedTab(tab)
    setSelectedErrors(new Set())
  }

  // 处理展示方式切换
  const handleDisplayModeChange = (mode: 'record' | 'word') => {
    setDisplayMode(mode)
    setSelectedErrors(new Set())
  }

  // 获取当前显示的错词列表（用于展示）
  const getDisplayErrors = () => {
    return filteredErrors.filter(error => error.subject === selectedTabType)
  }

  const currentErrors = getDisplayErrors()

  return (
    <View className="min-h-screen bg-gray-50 p-4">
      {/* 标题栏 */}
      <View className="bg-white border-b border-gray-200 px-4 py-4 mb-4">
        <View className="flex items-center gap-3">
          <BookOpen size={24} color="#4A90D9" />
          <Text className="text-lg font-bold text-gray-900">错词本</Text>
        </View>
      </View>

      {/* 统计卡片 */}
      <Card className="mx-0 mb-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex justify-around">
            <View className="text-center">
              <Text className="block text-2xl font-bold text-blue-500">
                {stats.total}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">总数</Text>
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

      {/* 科目和时间标签 */}
      <Card className="mx-0 mb-4 shadow-sm">
        <CardContent className="p-4">
          {/* 科目标签 */}
          <View style={{ display: 'flex', flexDirection: 'row', gap: '8px', marginBottom: '12px' }}>
            <View
              className={`px-4 py-2 rounded-full flex-1 ${selectedTabType === 'chinese' ? 'bg-green-500' : 'bg-gray-100'}`}
              onClick={() => handleSubjectTabChange('chinese')}
            >
              <Text className={`text-sm ${selectedTabType === 'chinese' ? 'text-white font-semibold' : 'text-gray-600'}`}>
                语文
              </Text>
            </View>
            <View
              className={`px-4 py-2 rounded-full flex-1 ${selectedTabType === 'english' ? 'bg-orange-500' : 'bg-gray-100'}`}
              onClick={() => handleSubjectTabChange('english')}
            >
              <Text className={`text-sm ${selectedTabType === 'english' ? 'text-white font-semibold' : 'text-gray-600'}`}>
                英语
              </Text>
            </View>
          </View>

          {/* 时间标签 */}
          <View style={{ display: 'flex', flexDirection: 'row', gap: '8px' }}>
            {timeTabs.map((tab) => (
              <View
                key={tab.key}
                className={`px-3 py-1 rounded-full flex-1 ${selectedTab === tab.key ? 'bg-blue-500' : 'bg-gray-100'}`}
                onClick={() => handleTimeTabChange(tab.key)}
              >
                <Text className={`text-xs ${selectedTab === tab.key ? 'text-white font-semibold' : 'text-gray-600'}`}>
                  {tab.label}
                </Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {/* 展示方式切换 */}
      {currentErrors.length > 0 && (
        <Card className="mx-0 mb-4 shadow-sm">
          <CardContent className="p-4">
            <View className="flex justify-center">
              <ToggleGroup type="single" value={displayMode} onValueChange={(value: any) => value && handleDisplayModeChange(value)}>
                <ToggleGroupItem value="record" className="flex-1">
                  <List size={16} color="#666" />
                  <Text className="block text-sm ml-2">按日期</Text>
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

      {/* 错词列表 */}
      {currentErrors.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <BookOpen size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">暂无错词</Text>
        </View>
      ) : displayMode === 'record' ? (
        // 按日期展示（听写记录方式）
        <View className="mb-24">
          {groupErrorsByDate(currentErrors).map((record, index) => (
            <Card key={index} className="mb-4 shadow-sm">
              {/* 卡片顶部：日期和科目 */}
              <View className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                <View className="flex flex-wrap gap-2">
                  <View className={selectedTabType === 'chinese' ? 'bg-green-100 rounded-full px-2 py-1' : 'bg-orange-100 rounded-full px-2 py-1'}>
                    <Text className={`block text-xs ${selectedTabType === 'chinese' ? 'text-green-700' : 'text-orange-700'}`}>
                      {selectedTabType === 'chinese' ? '语文' : '英语'}
                    </Text>
                  </View>
                  <View className="bg-blue-100 rounded-full px-2 py-1">
                    <Text className="block text-xs text-blue-700">
                      {record.totalCount}词
                    </Text>
                  </View>
                </View>
              </View>

              {/* 卡片内容：错词列表 */}
              <CardContent className="p-4">
                <View className="flex flex-wrap gap-2">
                  {record.errors.map((error, wordIndex) => {
                    const globalIndex = filteredErrors.findIndex(e => e.word === error.word)
                    const isSelected = selectedErrors.has(globalIndex)
                    return (
                      <View
                        key={wordIndex}
                        onClick={() => toggleSelection(globalIndex)}
                        className={`rounded-lg px-3 py-2 cursor-pointer ${
                          isSelected ? 'bg-red-50 border-2 border-red-500' : 'bg-gray-100'
                        }`}
                      >
                        <Text className={`block text-sm font-medium ${isSelected ? 'text-red-700' : 'text-gray-900'}`}>
                          {error.word}
                        </Text>
                        {error.subject === 'chinese' && error.pinyin && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {error.pinyin}
                          </Text>
                        )}
                        {error.subject === 'english' && error.phonetic && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {error.phonetic}
                          </Text>
                        )}
                        {error.subject === 'english' && error.translation && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {error.translation}
                          </Text>
                        )}
                      </View>
                    )
                  })}
                </View>
              </CardContent>

              {/* 卡片底部：日期 */}
              <View className="bg-gray-50 px-4 py-2 border-t border-gray-200">
                <View className="flex items-center gap-1">
                  <Calendar size={12} color="#999" />
                  <Text className="block text-xs text-gray-400">
                    {formatDate(record.date)}
                  </Text>
                </View>
              </View>
            </Card>
          ))}
        </View>
      ) : (
        // 单词卡片展示方式
        <View className="mb-24 px-0">
          {currentErrors.map((error, index) => {
            const globalIndex = filteredErrors.findIndex(e => e.word === error.word)
            const isSelected = selectedErrors.has(globalIndex)
            return (
              <Card
                key={index}
                className={`shadow-sm cursor-pointer ${isSelected ? 'border-2 border-red-500' : ''}`}
                style={{ marginBottom: '12px' }}
                onClick={() => toggleSelection(globalIndex)}
              >
                <CardContent className="p-4">
                  <View className="flex items-center justify-between">
                    <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <View className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-red-500 border-red-500' : 'border-gray-300'}`}>
                        {isSelected && (
                          <View style={{ width: '10px', height: '10px', backgroundColor: 'white', borderRadius: '50%' }} />
                        )}
                      </View>
                      <View>
                        <Text className={`block text-lg font-semibold ${isSelected ? 'text-red-500' : 'text-gray-900'}`}>
                          {error.word}
                        </Text>
                        {error.subject === 'chinese' && error.pinyin && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {error.pinyin}
                          </Text>
                        )}
                        {error.subject === 'english' && (
                          <>
                            {error.phonetic && (
                              <Text className="block text-xs text-gray-500 mt-1">
                                {error.phonetic}
                              </Text>
                            )}
                            {error.translation && (
                              <Text className="block text-xs text-gray-600 mt-1">
                                {error.translation}
                              </Text>
                            )}
                          </>
                        )}
                      </View>
                    </View>
                    {isSelected && (
                      <Trash2 size={18} color="#EF4444" />
                    )}
                  </View>
                </CardContent>
              </Card>
            )
          })}
        </View>
      )}

      {/* 底部操作按钮 */}
      {currentErrors.length > 0 && (
        <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6">
          <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* 全选和删除按钮 */}
            <View style={{ display: 'flex', gap: '12px' }}>
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={() => {
                  if (selectedErrors.size === currentErrors.length) {
                    setSelectedErrors(new Set())
                  } else {
                    const allIndices = currentErrors.map((_, i) => {
                      return filteredErrors.findIndex(e => e.word === currentErrors[i].word)
                    })
                    setSelectedErrors(new Set(allIndices))
                  }
                }}
              >
                <Text className="block text-sm text-gray-600">
                  {selectedErrors.size === currentErrors.length ? '取消全选' : '全选'}
                </Text>
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={deleteSelected}
                disabled={selectedErrors.size === 0}
              >
                <Text className="block text-sm text-red-500">
                  删除选中 ({selectedErrors.size})
                </Text>
              </Button>
            </View>

            {/* 开始听写和清空按钮 */}
            <View style={{ display: 'flex', gap: '12px' }}>
              <Button
                className="flex-1 h-12"
                onClick={startDictation}
              >
                <View className="flex items-center gap-2">
                  <Play size={16} color="#fff" />
                  <Text className="block text-sm">开始听写</Text>
                </View>
              </Button>
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={clearAll}
              >
                <Text className="block text-sm text-red-500">清空错词本</Text>
              </Button>
            </View>
          </View>
        </View>
      )}

      {/* 占位，避免内容被底部按钮遮挡 */}
      {currentErrors.length > 0 && <View className="h-40" />}
    </View>
  )
}
