import { View, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { ArrowLeft, BookOpen } from 'lucide-react-taro'
import { Network } from '@/network'

interface DictationWord {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  accent?: string
  type?: string
}

export default function WordSelectPage() {
  const router = useRouter()
  const [allWords, setAllWords] = useState<DictationWord[]>([])
  const [selectedWords, setSelectedWords] = useState<Set<number>>(new Set())
  const [loading, setLoading] = useState(true)
  const [subject, setSubject] = useState('chinese')

  // 页面加载时获取参数和词单
  useEffect(() => {
    const params = router.params || {}

    console.log('词单选择参数:', params)

    // 设置科目
    setSubject(params.subject || 'chinese')

    // 获取所有词（不限制数量）
    fetchAllWords(params)
  }, [router])

  // 获取所有词
  const fetchAllWords = async (params: any) => {
    try {
      setLoading(true)

      // 构建请求参数（不传 count，获取所有词）
      const queryParams: any = {
        subject: params.subject || 'chinese',
        grade: params.grade || '1',
        semester: params.semester || 'up',
        type: params.type || 'type1',
        version: params.version || 'pep',
        accent: params.accent || 'us'
      }

      // 优先使用 units 参数（多单元），兼容旧的 unit 参数（单单元）
      if (params.units) {
        queryParams.units = params.units
      } else {
        queryParams.unit = params.unit || '1'
      }

      console.log('获取所有词请求参数:', queryParams)

      // 从后端获取词单数据
      const response = await Network.request({
        url: '/api/dictation/words',
        method: 'GET',
        data: queryParams
      })

      console.log('词单接口响应:', response)

      if (response.data && response.data.data && Array.isArray(response.data.data)) {
        setAllWords(response.data.data)
        console.log('获取所有词成功:', response.data.data.length, '个')
      } else {
        console.error('词单数据格式错误:', response.data)
        Taro.showToast({
          title: '获取词单失败',
          icon: 'none'
        })
      }
    } catch (error) {
      console.error('获取词单失败:', error)
      Taro.showToast({
        title: '获取词单失败',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 切换词的选择
  const toggleWord = (index: number) => {
    setSelectedWords(prev => {
      const newSet = new Set(prev)
      if (newSet.has(index)) {
        newSet.delete(index)
      } else {
        newSet.add(index)
      }
      return newSet
    })
  }

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedWords.size === allWords.length) {
      // 取消全选
      setSelectedWords(new Set())
    } else {
      // 全选
      setSelectedWords(new Set(allWords.map((_, index) => index)))
    }
  }

  // 开始听写
  const startDictation = () => {
    if (selectedWords.size === 0) {
      Taro.showToast({
        title: '请至少选择一个词',
        icon: 'none'
      })
      return
    }

    // 获取选中的词
    const selectedWordList = allWords
      .filter((_, index) => selectedWords.has(index))
      .map(word => ({
        ...word,
        subject: subject // 添加 subject 字段
      }))

    console.log('选中的词单（带subject）:', selectedWordList)

    // 将词单保存到本地存储
    Taro.setStorageSync('dictationResultWords', selectedWordList)

    // 跳转到听写播放页面
    const params = router.params || {}
    Taro.redirectTo({
      url: `/pages/dictation-play/index?subject=${params.subject || 'chinese'}&grade=${params.grade || '1'}&semester=${params.semester || 'up'}&type=${params.type || 'type1'}&version=${params.version || 'pep'}&accent=${params.accent || 'us'}${params.units ? `&units=${params.units}` : `&unit=${params.unit || '1'}`}&mode=custom&source=custom`
    })
  }

  // 返回
  const handleBack = () => {
    Taro.navigateBack()
  }

  // 类型名称
  const getTypeName = (type?: string) => {
    return type === 'type1' ? '写字表' : '识字表'
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标题栏 */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <View onClick={handleBack} className="cursor-pointer">
            <ArrowLeft size={24} color="#333" />
          </View>
          <Text className="block text-lg font-bold text-gray-900">选择听写词单</Text>
        </View>
      </View>

      {/* 加载状态 */}
      {loading && (
        <View className="flex flex-col items-center justify-center h-96">
          <Text className="block text-sm text-gray-500">加载中...</Text>
        </View>
      )}

      {/* 词单列表 */}
      {!loading && allWords.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <BookOpen size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">暂无词单</Text>
        </View>
      ) : (
        !loading && (
          <>
            {/* 全选按钮 */}
            <Card className="m-4 shadow-sm">
              <CardContent className="p-4">
                <View className="flex items-center justify-between">
                  <View className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedWords.size === allWords.length}
                      onCheckedChange={toggleSelectAll}
                    />
                    <Text className="block text-sm text-gray-700">
                      {selectedWords.size === allWords.length ? '取消全选' : '全选'}
                    </Text>
                  </View>
                  <Text className="block text-sm text-blue-500 font-semibold">
                    已选 {selectedWords.size} / {allWords.length} 个
                  </Text>
                </View>
              </CardContent>
            </Card>

            {/* 词单列表 */}
            <View className="px-4 pb-40">
              <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {allWords.map((word, index) => {
                  const isSelected = selectedWords.has(index)
                  return (
                    <Card
                      key={index}
                      className={`shadow-sm cursor-pointer transition-all ${isSelected ? 'border-2 border-blue-500' : 'border border-gray-200'}`}
                      onClick={() => toggleWord(index)}
                    >
                      <CardContent className="p-4">
                        <View className="flex items-center justify-between">
                          <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                            <Checkbox checked={isSelected} onCheckedChange={() => toggleWord(index)} />
                            <View>
                              <Text className={`block text-lg font-semibold ${isSelected ? 'text-blue-500' : 'text-gray-900'}`}>
                                {word.word}
                              </Text>
                              {subject === 'chinese' && word.pinyin && (
                                <Text className="block text-xs text-gray-500 mt-1">
                                  {word.pinyin}
                                </Text>
                              )}
                              {subject === 'english' && (
                                <>
                                  {word.phonetic && (
                                    <Text className="block text-xs text-gray-500 mt-1">
                                      {word.phonetic}
                                    </Text>
                                  )}
                                  {word.translation && (
                                    <Text className="block text-xs text-gray-600 mt-1">
                                      {word.translation}
                                    </Text>
                                  )}
                                </>
                              )}
                            </View>
                          </View>
                          {word.type && subject === 'chinese' && (
                            <View className="bg-gray-100 rounded-full px-3 py-1">
                              <Text className="block text-xs text-gray-600 font-semibold">
                                {getTypeName(word.type)}
                              </Text>
                            </View>
                          )}
                          {subject === 'english' && word.accent && (
                            <View className="bg-gray-100 rounded-full px-3 py-1">
                              <Text className="block text-xs text-gray-600 font-semibold">
                                {word.accent === 'us' ? '美式' : '英式'}
                              </Text>
                            </View>
                          )}
                        </View>
                      </CardContent>
                    </Card>
                  )
                })}
              </View>
            </View>

            {/* 底部操作按钮 */}
            <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6">
              <Button
                className={`w-full h-12 ${selectedWords.size > 0 ? 'bg-blue-500 hover:bg-blue-600' : 'bg-gray-300'}`}
                onClick={startDictation}
                disabled={selectedWords.size === 0}
              >
                <Text className="block text-sm text-white font-semibold">
                  开始听写 ({selectedWords.size})
                </Text>
              </Button>
            </View>
          </>
        )
      )}
    </View>
  )
}
