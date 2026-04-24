import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ArrowLeft, Calendar, FileText } from 'lucide-react-taro'

interface DictationError {
  word: string
  pinyin: string
  subject: string
  type?: string
  addedAt: string
}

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

export default function HistoryDetailPage() {
  const [historyItem, setHistoryItem] = useState<DictationHistoryItem | null>(null)
  const [errorWords, setErrorWords] = useState<Set<string>>(new Set())

  // 页面加载时读取历史详情
  useEffect(() => {
    loadDetail()
    loadErrorBook()
  }, [])

  // 读取历史详情
  const loadDetail = () => {
    try {
      const detail = Taro.getStorageSync('historyDetail')
      if (detail) {
        setHistoryItem(detail)
      } else {
        Taro.showToast({
          title: '数据加载失败',
          icon: 'none'
        })
        setTimeout(() => {
          Taro.navigateBack()
        }, 1500)
      }
    } catch (error) {
      console.error('读取历史详情失败:', error)
      Taro.showToast({
        title: '数据加载失败',
        icon: 'none'
      })
    }
  }

  // 读取错词本
  const loadErrorBook = () => {
    try {
      const errorList: DictationError[] = Taro.getStorageSync('dictationErrors') || []
      // 创建一个 Set 来快速判断词是否在错词本中
      const errorWordSet = new Set(errorList.map(item => item.word))
      setErrorWords(errorWordSet)
      console.log('错词本词数:', errorWordSet.size)
    } catch (error) {
      console.error('读取错词本失败:', error)
    }
  }

  // 格式化时间显示
  const formatTime = (dateString: string) => {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hours = date.getHours().toString().padStart(2, '0')
    const minutes = date.getMinutes().toString().padStart(2, '0')
    return `${year}-${month}-${day} ${hours}:${minutes}`
  }

  // 返回
  const handleBack = () => {
    Taro.navigateBack()
  }

  if (!historyItem) {
    return (
      <View className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Text className="block text-sm text-gray-400">加载中...</Text>
      </View>
    )
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标题栏 */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <View onClick={handleBack} className="cursor-pointer">
            <ArrowLeft size={24} color="#333" />
          </View>
          <Text className="block text-lg font-bold text-gray-900">听写详情</Text>
        </View>
      </View>

      {/* 信息卡片 */}
      <Card className="m-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex items-center gap-3 mb-3">
            <View className="bg-blue-100 rounded-lg p-2">
              <FileText size={20} color="#4A90D9" />
            </View>
            <View>
              <Text className="block text-base font-semibold text-gray-900">
                {formatUnitInfo(historyItem)}
              </Text>
            </View>
          </View>
          <View className="flex items-center gap-2">
            <Calendar size={16} color="#999" />
            <Text className="block text-sm text-gray-600">
              {formatTime(historyItem.date)}
            </Text>
          </View>
          <View className="mt-3 pt-3 border-t border-gray-200">
            <Text className="block text-sm text-gray-600">
              共听写 <Text className="text-blue-500 font-semibold">{historyItem.totalWords}</Text> 个词
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 词单列表 */}
      <Card className="mx-4 mb-4 shadow-sm">
        <CardHeader>
          <CardTitle className="text-base">
            词单列表
            {errorWords.size > 0 && (
              <Text className="text-xs text-red-500 ml-2 font-normal">
                红色标记为已加入错词本
              </Text>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
            {historyItem.words.map((word, index) => {
              const isErrorWord = errorWords.has(word)
              return (
                <View
                  key={index}
                  className={`rounded-lg px-4 py-3 ${isErrorWord ? 'bg-red-50 border-2 border-red-200' : 'bg-gray-50'}`}
                >
                  <Text className={`text-base ${isErrorWord ? 'text-red-500 font-semibold' : 'text-gray-900'}`}>
                    {word}
                  </Text>
                  {isErrorWord && (
                    <Text className="block text-xs text-red-400 mt-1">
                      已加入错词本
                    </Text>
                  )}
                </View>
              )
            })}
          </View>
        </CardContent>
      </Card>

      {/* 底部提示 */}
      <View className="mx-4 mb-8">
        <View className="bg-blue-50 rounded-lg p-4">
          <Text className="block text-sm text-blue-600">
            💡 提示：您可以返回首页，重新听写这些词语
          </Text>
        </View>
      </View>
    </View>
  )
}
