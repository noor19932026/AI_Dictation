import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Trash2, Play, List, LayoutGrid, Calendar, Volume2, Eye, EyeOff, X, Type, Check } from 'lucide-react-taro'

interface DictationError {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  type?: string
  addedAt: string
  timestamp: string
  reviewedCount?: number
  errorCount?: number
  grade?: string           // 年级
  volume?: string          // 上下册
  textbookVersion?: string // 教材版本
  unit?: string           // 单元
  paramCount?: number     // 参数数量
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
  chineseMastery: number  // 语文掌握率
  englishMastery: number  // 英语掌握率
}

export default function ErrorBook() {
  const [allErrors, setAllErrors] = useState<DictationError[]>([])
  const [filteredErrors, setFilteredErrors] = useState<DictationError[]>([])
  const [selectedTab, setSelectedTab] = useState('more')
  const [displayMode, setDisplayMode] = useState<'record' | 'word'>('word')  // 展示方式：听写记录/单词卡片
  const [stats, setStats] = useState<ErrorStats>({
    total: 0,
    chinese: 0,
    english: 0,
    chineseMastery: 0,
    englishMastery: 0
  })
  const [selectedErrors, setSelectedErrors] = useState<Set<number>>(new Set())
  const [selectedTabType, setSelectedTabType] = useState<'chinese' | 'english'>('chinese')
  const [hideTranslations, setHideTranslations] = useState(false)  // 遮盖模式
  const [playingWord, setPlayingWord] = useState<string | null>(null)  // 当前播放的单词
  const [tempShowWord, setTempShowWord] = useState<string | null>(null)  // 临时显示翻译的单词

  /**
   * 掌握率进度条组件
   * @param percent 掌握百分比 (0-100)
   * @param themeColor 主题色 (用于进度填充)
   */
  const MasteryProgress = ({ percent, themeColor }: { percent: number; themeColor: string }) => {
    return (
      <View className="w-full mt-2">
        <View className="flex justify-between items-center mb-1">
          <Text className="text-xs text-gray-400">掌握率</Text>
          <Text className="text-xs font-bold" style={{ color: themeColor }}>{percent}%</Text>
        </View>
        {/* 进度条轨道 */}
        <View style={{ height: '6px', width: '100%', backgroundColor: '#f3f4f6', borderRadius: '9999px', overflow: 'hidden' }}>
          {/* 进度填充 - 带有 CSS 过渡动画 */}
          <View
            style={{
              height: '100%',
              borderRadius: '9999px',
              width: `${percent}%`,
              backgroundColor: themeColor,
              boxShadow: percent > 0 ? `0 0 4px ${themeColor}40` : 'none',
              transition: 'all 0.5s ease-in-out'
            }}
          />
        </View>
      </View>
    )
  }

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

    // 计算语文掌握率：已掌握单词数 / 总错词数
    const chineseErrors = errors.filter(e => e.subject === 'chinese')
    const chineseMasteredCount = chineseErrors.filter(e => (e.reviewedCount || 0) >= 2).length // 复习2次以上视为已掌握
    const chineseMastery = chinese > 0 ? Math.round((chineseMasteredCount / chinese) * 100) : 0

    // 计算英语掌握率：已掌握单词数 / 总错词数
    const englishErrors = errors.filter(e => e.subject === 'english')
    const englishMasteredCount = englishErrors.filter(e => (e.reviewedCount || 0) >= 2).length // 复习2次以上视为已掌握
    const englishMastery = english > 0 ? Math.round((englishMasteredCount / english) * 100) : 0

    setStats({ total, chinese, english, chineseMastery, englishMastery })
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

  // 播放单词发音
  const playWordSound = async (word: string, subject: 'chinese' | 'english') => {
    try {
      if (playingWord === word) {
        // 如果正在播放，则停止
        setPlayingWord(null)
        return
      }

      setPlayingWord(word)

      // 创建InnerAudioContext播放音频（使用有道词典TTS）
      const innerAudioContext = Taro.createInnerAudioContext()
      innerAudioContext.src = `https://dict.youdao.com/dictvoice?audio=${encodeURIComponent(word)}&type=${subject === 'chinese' ? 1 : 2}`

      innerAudioContext.onEnded(() => {
        setPlayingWord(null)
        innerAudioContext.destroy()
      })

      innerAudioContext.onError(() => {
        setPlayingWord(null)
        innerAudioContext.destroy()
        Taro.showToast({
          title: '播放失败',
          icon: 'none'
        })
      })

      innerAudioContext.play()
    } catch (error) {
      setPlayingWord(null)
      Taro.showToast({
        title: '播放失败',
        icon: 'none'
      })
    }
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

  // 清除今日错词
  const clearTodayErrors = () => {
    const todayErrors = filteredErrors.filter(error => {
      const errorDate = new Date(error.timestamp)
      const today = new Date()
      return (
        errorDate.getFullYear() === today.getFullYear() &&
        errorDate.getMonth() === today.getMonth() &&
        errorDate.getDate() === today.getDate()
      )
    })

    if (todayErrors.length === 0) {
      Taro.showToast({
        title: '今日暂无错词',
        icon: 'none'
      })
      return
    }

    Taro.showModal({
      title: '确认清除',
      content: `确定要清除今日的 ${todayErrors.length} 个错词吗？`,
      success: (res) => {
        if (res.confirm) {
          const updatedErrors = allErrors.filter(error => {
            const errorDate = new Date(error.timestamp)
            const today = new Date()
            return !(
              errorDate.getFullYear() === today.getFullYear() &&
              errorDate.getMonth() === today.getMonth() &&
              errorDate.getDate() === today.getDate()
            )
          })

          setAllErrors(updatedErrors)
          Taro.setStorageSync('errorBook', updatedErrors)
          setSelectedErrors(new Set())

          Taro.showToast({
            title: '清除成功',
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

      {/* 统计卡片 - 可点击选择科目 */}
      <Card className="mx-0 mb-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex gap-4">
            {/* 语文卡片 - 可点击 */}
            <View
              className={`flex-1 p-4 rounded-2xl border cursor-pointer transition-all ${
                selectedTabType === 'chinese'
                  ? 'bg-slate-100 border-slate-400 border-2 shadow-md'
                  : 'bg-slate-50 border-slate-100'
              }`}
              onClick={() => handleSubjectTabChange('chinese')}
            >
              <View className="flex items-center mb-2">
                <View className="p-2 bg-slate-800 rounded-lg mr-2">
                  <BookOpen size={16} color="#ffffff" />
                </View>
                <Text className="text-slate-800 font-bold">语文</Text>
                {selectedTabType === 'chinese' && <Check size={14} color="#1e293b" className="ml-auto" />}
              </View>
              <Text className="text-2xl font-black text-slate-900">{stats.chinese}</Text>
              {/* 引入掌握率组件 */}
              <MasteryProgress percent={stats.chineseMastery} themeColor="#1e293b" />
            </View>

            {/* 英语卡片 - 可点击 */}
            <View
              className={`flex-1 p-4 rounded-2xl border cursor-pointer transition-all ${
                selectedTabType === 'english'
                  ? 'bg-blue-100 border-blue-400 border-2 shadow-md'
                  : 'bg-blue-50 border-blue-100'
              }`}
              onClick={() => handleSubjectTabChange('english')}
            >
              <View className="flex items-center mb-2">
                <View className="p-2 bg-blue-500 rounded-lg mr-2">
                  <Type size={16} color="#ffffff" />
                </View>
                <Text className="text-blue-600 font-bold">英语</Text>
                {selectedTabType === 'english' && <Check size={14} color="#3b82f6" className="ml-auto" />}
              </View>
              <Text className="text-2xl font-black text-blue-700">{stats.english}</Text>
              {/* 引入掌握率组件 */}
              <MasteryProgress percent={stats.englishMastery} themeColor="#3b82f6" />
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 时间标签 */}
      <Card className="mx-0 mb-4 shadow-sm">
        <CardContent className="p-4">
          <View style={{ display: 'flex', flexDirection: 'row', gap: '6px' }}>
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
            {selectedTab === 'today' && currentErrors.length > 0 && (
              <View
                className="px-2 py-1 bg-red-100 rounded-full cursor-pointer"
                onClick={clearTodayErrors}
              >
                <X size={14} color="#EF4444" />
              </View>
            )}
          </View>
        </CardContent>
      </Card>

      {/* 展示方式切换 */}
      {currentErrors.length > 0 && (
        <Card className="mx-0 mb-4 shadow-sm">
          <CardContent className="p-3">
            <View style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '8px' }}>
              {/* 展示方式Tab */}
              <View style={{ display: 'flex', flexDirection: 'row', gap: '6px', flex: 1 }}>
                <View
                  className={`px-3 py-2 rounded-lg flex-1 text-center ${displayMode === 'record' ? 'bg-blue-500' : 'bg-gray-100'}`}
                  onClick={() => handleDisplayModeChange('record')}
                >
                  <View className="flex items-center justify-center gap-1">
                    <List size={16} color={displayMode === 'record' ? '#fff' : '#666'} />
                    <Text className={`text-xs ${displayMode === 'record' ? 'text-white font-semibold' : 'text-gray-600'}`}>
                      按日期
                    </Text>
                  </View>
                </View>
                <View
                  className={`px-3 py-2 rounded-lg flex-1 text-center ${displayMode === 'word' ? 'bg-blue-500' : 'bg-gray-100'}`}
                  onClick={() => handleDisplayModeChange('word')}
                >
                  <View className="flex items-center justify-center gap-1">
                    <LayoutGrid size={16} color={displayMode === 'word' ? '#fff' : '#666'} />
                    <Text className={`text-xs ${displayMode === 'word' ? 'text-white font-semibold' : 'text-gray-600'}`}>
                      单词卡片
                    </Text>
                  </View>
                </View>
              </View>

              {/* 遮盖模式切换 */}
              <View
                className={`px-3 py-2 rounded-lg cursor-pointer ${hideTranslations ? 'bg-purple-500' : 'bg-gray-100'}`}
                onClick={() => setHideTranslations(!hideTranslations)}
              >
                <View className="flex items-center justify-center gap-1">
                  {hideTranslations ? <Eye size={14} color="#fff" /> : <EyeOff size={14} color="#666" />}
                  <Text className={`text-xs ${hideTranslations ? 'text-white font-semibold' : 'text-gray-600'}`}>
                    {hideTranslations ? '显示' : '遮盖'}
                  </Text>
                </View>
              </View>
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
                    const errorCount = error.errorCount || 1

                    // 根据错误次数设置边框颜色和背景色
                    let borderColor = isSelected ? 'border-2 border-red-500' : 'border border-gray-200'
                    let bgColor = isSelected ? 'bg-red-50' : 'bg-gray-100'
                    if (!isSelected && errorCount >= 3) {
                      borderColor = 'border border-orange-400'
                      bgColor = 'bg-orange-50'
                    } else if (!isSelected && errorCount === 2) {
                      borderColor = 'border border-yellow-400'
                      bgColor = 'bg-yellow-50'
                    }

                    return (
                      <View
                        key={wordIndex}
                        onClick={() => toggleSelection(globalIndex)}
                        className={`rounded-lg px-3 py-2 cursor-pointer ${borderColor} ${bgColor}`}
                      >
                        <View className="flex items-start justify-between gap-2">
                          <View style={{ flex: 1 }}>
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
                              <>
                                {!hideTranslations && (
                                  <Text className="block text-xs text-gray-600 mt-1">
                                    {error.translation}
                                  </Text>
                                )}
                                {hideTranslations && (
                                  <View className="flex items-center gap-1 mt-1">
                                    {tempShowWord === error.word ? (
                                      <>
                                        <Text className="block text-xs text-blue-600">
                                          {error.translation}
                                        </Text>
                                        <View
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            setTempShowWord(null)
                                          }}
                                          className="cursor-pointer"
                                        >
                                          <EyeOff size={12} color="#666" />
                                        </View>
                                      </>
                                    ) : (
                                      <>
                                        <Text className="block text-xs text-gray-400 italic">
                                          已遮盖
                                        </Text>
                                        <View
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            setTempShowWord(error.word)
                                          }}
                                          className="cursor-pointer"
                                        >
                                          <Eye size={12} color="#4A90D9" />
                                        </View>
                                      </>
                                    )}
                                  </View>
                                )}
                              </>
                            )}
                            {/* 错误次数标记 */}
                            {errorCount > 1 && (
                              <View className="mt-1">
                                <Text className="block text-xs text-orange-500">
                                  错 {errorCount} 次
                                </Text>
                              </View>
                            )}
                          </View>
                          {/* 发音按钮 */}
                          <View
                            onClick={(e) => {
                              e.stopPropagation()
                              playWordSound(error.word, error.subject)
                            }}
                            className="cursor-pointer"
                          >
                            <Volume2 size={16} color={playingWord === error.word ? '#4A90D9' : '#999'} />
                          </View>
                        </View>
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
            const errorCount = error.errorCount || 1

            // 根据错误次数设置边框颜色和背景色
            let borderColor = isSelected ? 'border-2 border-red-500' : 'border border-gray-200'
            let bgColor = isSelected ? 'bg-red-50' : 'bg-white'
            if (!isSelected && errorCount >= 3) {
              borderColor = 'border-2 border-orange-400'
              bgColor = 'bg-orange-50'
            } else if (!isSelected && errorCount === 2) {
              borderColor = 'border-2 border-yellow-400'
              bgColor = 'bg-yellow-50'
            }

            return (
              <Card
                key={index}
                className={`shadow-sm cursor-pointer mx-auto ${borderColor} ${bgColor}`}
                style={{ marginBottom: '12px', maxWidth: '600px' }}
                onClick={() => toggleSelection(globalIndex)}
              >
                <CardContent className="p-3">
                  {/* 顶部信息：中英文、年级、上下册、教材版本、单元、参数数量 */}
                  <View className="mb-2 pb-2 border-b border-gray-100">
                    <View className="flex flex-wrap items-center gap-2 text-xs">
                      {/* 科目标签 */}
                      <View className={`px-2 py-1 rounded ${error.subject === 'chinese' ? 'bg-slate-800 text-white' : 'bg-blue-500 text-white'}`}>
                        <Text className="block text-white font-medium">
                          {error.subject === 'chinese' ? '语文' : '英语'}
                        </Text>
                      </View>
                      {/* 年级 */}
                      {error.grade && (
                        <Text className="text-gray-500">
                          {error.grade}
                        </Text>
                      )}
                      {/* 上下册 */}
                      {error.volume && (
                        <Text className="text-gray-500">
                          {error.volume}
                        </Text>
                      )}
                      {/* 教材版本 */}
                      {error.textbookVersion && (
                        <Text className="text-gray-500">
                          {error.textbookVersion}
                        </Text>
                      )}
                      {/* 单元 */}
                      {error.unit && (
                        <Text className="text-gray-500">
                          {error.unit}
                        </Text>
                      )}
                      {/* 参数数量 */}
                      {error.paramCount !== undefined && error.paramCount > 0 && (
                        <Text className="text-gray-500">
                          {error.paramCount}词
                        </Text>
                      )}
                    </View>
                  </View>

                  <View className="flex items-center justify-between gap-3">
                    {/* 左侧：选择框 + 单词 */}
                    <View style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                      <View className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-red-500 border-red-500' : 'border-gray-300'}`}>
                        {isSelected && (
                          <View style={{ width: '10px', height: '10px', backgroundColor: 'white', borderRadius: '50%' }} />
                        )}
                      </View>
                      <View className="flex items-center gap-1">
                        <Text className={`block text-base font-semibold ${isSelected ? 'text-red-500' : 'text-gray-900'}`}>
                          {error.word}
                        </Text>
                        {/* 发音按钮 */}
                        <View
                          onClick={(e) => {
                            e.stopPropagation()
                            playWordSound(error.word, error.subject)
                          }}
                          className="cursor-pointer"
                        >
                          <Volume2 size={16} color={playingWord === error.word ? '#4A90D9' : '#999'} />
                        </View>
                      </View>
                    </View>

                    {/* 右侧：音标 + 翻译 + 图标 */}
                    <View style={{ flex: 1, textAlign: 'right' }}>
                      {error.subject === 'chinese' && error.pinyin && (
                        <Text className="block text-xs text-gray-500">
                          {error.pinyin}
                        </Text>
                      )}
                      {error.subject === 'english' && error.phonetic && (
                        <Text className="block text-xs text-gray-500">
                          {error.phonetic}
                        </Text>
                      )}
                      {error.subject === 'english' && error.translation && (
                        <>
                          {!hideTranslations && (
                            <Text className="block text-xs text-gray-600">
                              {error.translation}
                            </Text>
                          )}
                          {hideTranslations && (
                            <View className="flex items-center justify-end gap-1">
                              {tempShowWord === error.word ? (
                                <>
                                  <Text className="block text-xs text-blue-600">
                                    {error.translation}
                                  </Text>
                                  <View
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setTempShowWord(null)
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <EyeOff size={12} color="#666" />
                                  </View>
                                </>
                              ) : (
                                <>
                                  <Text className="block text-xs text-gray-400 italic">
                                    已遮盖
                                  </Text>
                                  <View
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      setTempShowWord(error.word)
                                    }}
                                    className="cursor-pointer"
                                  >
                                    <Eye size={12} color="#4A90D9" />
                                  </View>
                                </>
                              )}
                            </View>
                          )}
                        </>
                      )}
                      {/* 错误次数标记 */}
                      {errorCount > 1 && (
                        <View className="mt-1">
                          <Text className="block text-xs text-orange-500">
                            错 {errorCount} 次
                          </Text>
                        </View>
                      )}
                      {isSelected && (
                        <View className="mt-1">
                          <Trash2 size={18} color="#EF4444" />
                        </View>
                      )}
                    </View>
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
