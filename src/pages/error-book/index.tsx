import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BookOpen, Trash2, Play, ArrowLeft } from 'lucide-react-taro'

interface DictationError {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  type?: string
  addedAt: string
}

export default function ErrorBook() {
  const [errors, setErrors] = useState<DictationError[]>([])
  const [selectedErrors, setSelectedErrors] = useState<Set<number>>(new Set())
  const [selectedTab, setSelectedTab] = useState<'chinese' | 'english'>('chinese')

  // 页面加载时读取错词本
  useEffect(() => {
    loadErrors()
  }, [selectedTab])

  // 加载错词本
  const loadErrors = () => {
    const errorList: DictationError[] = Taro.getStorageSync('dictationErrors') || []
    console.log('从本地存储读取的完整错词本:', errorList)
    console.log('当前选中的 tab:', selectedTab)

    // 根据选中的tab过滤
    const filteredErrors = errorList.filter(error => error.subject === selectedTab)
    console.log(`${selectedTab}错词本过滤后数据:`, filteredErrors)

    setErrors(filteredErrors)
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
          // 从所有错词中过滤掉选中的
          const allErrors: DictationError[] = Taro.getStorageSync('dictationErrors') || []
          const filteredErrors = allErrors.filter(error => {
            // 保持不同科目的错词
            if (error.subject !== selectedTab) return true
            // 删除当前科目中选中的错词
            const index = allErrors.filter(e => e.subject === selectedTab).indexOf(error)
            return !selectedErrors.has(index)
          })

          // 保存到本地存储
          Taro.setStorageSync('dictationErrors', filteredErrors)

          // 重新加载当前tab的错词
          loadErrors()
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
    if (errors.length === 0) {
      Taro.showToast({
        title: '错词本为空',
        icon: 'none'
      })
      return
    }

    Taro.showModal({
      title: '确认清空',
      content: `确定要清空所有${selectedTab === 'chinese' ? '语文' : '英语'}错词吗？此操作不可恢复。`,
      success: (res) => {
        if (res.confirm) {
          // 清空当前科目的错词
          const allErrors: DictationError[] = Taro.getStorageSync('dictationErrors') || []
          const filteredErrors = allErrors.filter(error => error.subject !== selectedTab)

          // 保存到本地存储
          Taro.setStorageSync('dictationErrors', filteredErrors)

          // 重新加载当前tab的错词
          loadErrors()
          setSelectedErrors(new Set())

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
    if (errors.length === 0) {
      Taro.showToast({
        title: '错词本为空',
        icon: 'none'
      })
      return
    }

    // 将错词转换为词单格式，添加 subject 字段
    const wordList = errors.map(error => ({
      word: error.word,
      pinyin: error.pinyin,
      phonetic: error.phonetic,
      translation: error.translation,
      type: error.type,
      subject: error.subject // 添加 subject 字段
    }))

    console.log('错词本播放（带subject）:', wordList)

    // 序列化词单
    const wordsParam = encodeURIComponent(JSON.stringify(wordList))

    // 跳转到听写播放页
    Taro.redirectTo({
      url: `/pages/dictation-play/index?subject=${errors[0].subject}&mode=custom&words=${wordsParam}`
    })
  }

  // 返回首页
  const goBack = () => {
    Taro.reLaunch({
      url: '/pages/index/index'
    })
  }

  return (
    <View className="min-h-screen bg-gray-50 p-4">
      {/* 标题 */}
      <Card className="mb-4 shadow-sm">
        <CardHeader>
          <View className="flex items-center gap-2">
            <BookOpen size={24} color="#4A90D9" />
            <CardTitle className="text-lg">错词本</CardTitle>
          </View>
        </CardHeader>
        <CardContent>
          {/* Tab 切换 */}
          <Tabs value={selectedTab} onValueChange={(value: any) => setSelectedTab(value)}>
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="chinese">
                <Text className="text-sm">语文错词</Text>
              </TabsTrigger>
              <TabsTrigger value="english">
                <Text className="text-sm">英语错词</Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <View className="flex items-center justify-between mt-3">
            <Text className="block text-sm text-gray-600">
              共收录 {errors.length} 个{selectedTab === 'chinese' ? '语文' : '英语'}错词
            </Text>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setSelectedErrors(new Set(errors.map((_, i) => i)))
              }}
            >
              <Text className="block text-xs text-gray-600">全选</Text>
            </Button>
          </View>
        </CardContent>
      </Card>

      {/* 错词列表 */}
      {errors.length === 0 ? (
        <Card className="shadow-sm">
          <CardContent className="p-8 text-center">
            <BookOpen size={48} color="#999" className="mx-auto mb-4" />
            <Text className="block text-lg text-gray-500 mb-2">错词本为空</Text>
            <Text className="block text-sm text-gray-400">
              听写完成后可以选择错词收录到这里
            </Text>
          </CardContent>
        </Card>
      ) : (
        <View className="mb-24">
          {errors.map((error, index) => {
            const isSelected = selectedErrors.has(index)
            return (
              <Card
                key={index}
                className={`shadow-sm cursor-pointer ${isSelected ? 'border-2 border-blue-500' : ''}`}
                style={{ marginBottom: '12px' }}
                onClick={() => toggleSelection(index)}
              >
                <CardContent className="p-4">
                  <View className="flex items-center justify-between">
                    <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <View className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                        {isSelected && (
                          <View style={{ width: '10px', height: '10px', backgroundColor: 'white', borderRadius: '50%' }} />
                        )}
                      </View>
                      <View>
                        <Text className={`block text-lg font-semibold ${isSelected ? 'text-blue-500' : 'text-gray-900'}`}>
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
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6">
        <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          {/* 删除和清空按钮 */}
          {errors.length > 0 && (
            <View className="flex gap-3">
              <Button
                variant="outline"
                className="flex-1 h-12"
                onClick={clearAll}
              >
                <Text className="block text-sm text-gray-600">清空</Text>
              </Button>
              <Button
                variant="outline"
                className={`flex-1 h-12 ${selectedErrors.size > 0 ? 'border-red-500' : ''}`}
                onClick={deleteSelected}
              >
                <Text className={`block text-sm ${selectedErrors.size > 0 ? 'text-red-500' : 'text-gray-600'}`}>
                  删除 ({selectedErrors.size})
                </Text>
              </Button>
            </View>
          )}

          {/* 开始听写按钮 */}
          <Button
            className="w-full h-12 bg-blue-500 hover:bg-blue-600 flex items-center justify-center gap-2"
            onClick={startDictation}
          >
            <Play size={18} color="white" />
            <Text className="block text-sm text-white font-semibold">
              开始错词听写
            </Text>
          </Button>

          {/* 返回按钮 */}
          <Button
            variant="outline"
            className="w-full h-12"
            onClick={goBack}
          >
            <ArrowLeft size={18} color="#666" className="mr-2" />
            <Text className="block text-sm text-gray-600">返回首页</Text>
          </Button>
        </View>
      </View>
    </View>
  )
}
