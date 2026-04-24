import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Languages, Notebook, FileText, History, ChevronRight, Clock } from 'lucide-react-taro'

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

export default function Index() {
  const [recentHistory, setRecentHistory] = useState<DictationHistoryItem[]>([])

  // 页面加载时读取最近的历史记录
  useEffect(() => {
    loadRecentHistory()
  }, [])

  // 读取最近的历史记录（最多3条）
  const loadRecentHistory = () => {
    try {
      const allHistory = Taro.getStorageSync('dictationHistory') || []
      setRecentHistory(allHistory.slice(0, 3))
    } catch (error) {
      console.error('读取历史记录失败:', error)
    }
  }

  // 跳转到语文听写选择页
  const goToChineseSelect = () => {
    Taro.navigateTo({
      url: '/pages/chinese-select/index'
    })
  }

  // 跳转到英语听写选择页
  const goToEnglishSelect = () => {
    Taro.navigateTo({
      url: '/pages/english-select/index'
    })
  }

  // 跳转到设置页
  const goToSettings = () => {
    Taro.navigateTo({
      url: '/pages/settings/index'
    })
  }

  // 跳转到错词本
  const goToErrorBook = () => {
    Taro.navigateTo({
      url: '/pages/error-book/index'
    })
  }

  // 跳转到历史记录
  const goToHistory = () => {
    Taro.navigateTo({
      url: '/pages/history/index'
    })
  }

  // 跳转到自建词库
  const goToCustomLexicon = () => {
    Taro.navigateTo({
      url: '/pages/custom-lexicon/index'
    })
  }

  // 格式化时间
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    return `${month}-${day} ${hours}:${minutes}`
  }

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-6">
      {/* 顶部标题 */}
      <View className="mb-6">
        <Text className="block text-2xl font-bold text-gray-900 text-center">
          听写小助手
        </Text>
        <Text className="block text-sm text-gray-500 text-center mt-2">
          让孩子自主练习，家长省心
        </Text>
      </View>

      {/* 科目入口卡片 */}
      <View className="grid grid-cols-2 gap-4 mb-6">
        {/* 语文听写卡片 */}
        <Card
          className="bg-blue-50 border-blue-100 cursor-pointer"
          onClick={goToChineseSelect}
        >
          <CardContent className="p-6 flex flex-col items-center justify-center gap-3">
            <BookOpen size={48} color="#4A90D9" />
            <Text className="block text-lg font-bold text-gray-900">
              语文听写
            </Text>
            <Text className="block text-xs text-gray-500">
              识字表 · 写字表
            </Text>
          </CardContent>
        </Card>

        {/* 英语听写卡片 */}
        <Card
          className="bg-orange-50 border-orange-100 cursor-pointer"
          onClick={goToEnglishSelect}
        >
          <CardContent className="p-6 flex flex-col items-center justify-center gap-3">
            <Languages size={48} color="#E6A23C" />
            <Text className="block text-lg font-bold text-gray-900">
              英语听写
            </Text>
            <Text className="block text-xs text-gray-500">
              课本词汇 · 单词
            </Text>
          </CardContent>
        </Card>
      </View>

      {/* 快捷功能入口 */}
      <View className="mb-6">
        <Text className="block text-base font-semibold text-gray-900 mb-3">
          快捷功能
        </Text>
        <View className="flex gap-3">
          {/* 错词本按钮 */}
          <Button
            className="flex-1 h-24 bg-white border border-gray-200 text-gray-700"
            onClick={goToErrorBook}
          >
            <View className="flex flex-col items-center gap-2">
              <Notebook size={32} color="#EF4444" />
              <Text className="block text-sm">错词本</Text>
            </View>
          </Button>

          {/* 自建词库按钮 */}
          <Button
            className="flex-1 h-24 bg-white border border-gray-200 text-gray-700"
            onClick={goToCustomLexicon}
          >
            <View className="flex flex-col items-center gap-2">
              <FileText size={32} color="#67C23A" />
              <Text className="block text-sm">自建词库</Text>
            </View>
          </Button>
        </View>
      </View>

      {/* 最近听写 */}
      <View className="mb-6">
        <View className="flex justify-between items-center mb-3">
          <Text className="block text-base font-semibold text-gray-900">
            最近听写
          </Text>
          <Button
            variant="ghost"
            size="sm"
            onClick={goToHistory}
          >
            <View className="flex items-center gap-1">
              <Text className="block text-xs text-gray-500">查看全部</Text>
              <ChevronRight size={14} color="#999" />
            </View>
          </Button>
        </View>

        {/* 历史记录列表 */}
        {recentHistory.length === 0 ? (
          <Card className="border border-gray-200">
            <CardContent className="p-6">
              <View className="flex flex-col items-center gap-2">
                <Clock size={48} color="#e5e7eb" />
                <Text className="block text-sm text-gray-400">暂无听写记录</Text>
              </View>
            </CardContent>
          </Card>
        ) : (
          <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {recentHistory.map((item) => (
              <Card
                key={item.id}
                className="border border-gray-200 cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => {
                  // 将词单信息存储，跳转到详情页面
                  Taro.setStorageSync('historyDetail', item)
                  Taro.navigateTo({
                    url: '/pages/history-detail/index'
                  })
                }}
              >
                <CardContent className="p-4">
                  <View className="flex justify-between items-center">
                    <View>
                      <Text className="block text-sm font-medium text-gray-900 mb-1">
                        {formatUnitInfo(item)}
                      </Text>
                      <Text className="block text-xs text-gray-500">
                        {formatTime(item.date)}
                      </Text>
                    </View>
                    <View className="flex flex-col items-end">
                      <Text className="block text-lg font-bold text-blue-500">
                        {item.totalWords}
                      </Text>
                      <Text className="block text-xs text-gray-500">
                        个词
                      </Text>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))}
          </View>
        )}
      </View>

      {/* 设置入口 */}
      <View className="mt-auto pt-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={goToSettings}
        >
          <View className="flex items-center gap-2">
            <History size={18} color="#4A90D9" />
            <Text className="block">听写设置</Text>
          </View>
        </Button>
      </View>
    </View>
  )
}
