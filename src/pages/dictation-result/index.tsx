import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Check, BookOpen, ChevronRight } from 'lucide-react-taro'

interface DictationWord {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  type?: string
  subject?: 'chinese' | 'english'
}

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
  errorWords?: string[]  // 加入错题本的单词列表
  unit?: string
  totalWords: number
  grade?: string
  semester?: string
  version?: string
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
}

export default function DictationResult() {
  const [words, setWords] = useState<DictationWord[]>([])
  const [selectedErrors, setSelectedErrors] = useState<Set<number>>(new Set())
  const [subject, setSubject] = useState('chinese')
  // 存储元数据（年级、上下册、教材版本、单元）
  const [metadata, setMetadata] = useState<{
    grade?: string
    semester?: string
    version?: string
    unit?: string
  }>({})

  // 页面加载时获取参数
  useEffect(() => {
    const pages = Taro.getCurrentPages()
    const currentPage = pages[pages.length - 1]
    const params = (currentPage as any).options || {}

    console.log('听写结果页面参数:', params)

    // 解析词语列表（优先从本地存储读取）
    let wordList: DictationWord[] = []
    const storageWords = Taro.getStorageSync('dictationResultWords')
    if (storageWords) {
      wordList = storageWords
      console.log('从本地存储读取词单:', wordList)

      // 清理本地存储
      Taro.removeStorageSync('dictationResultWords')
    } else if (params.words) {
      // 兼容 URL 参数传递（老版本）
      try {
        // 使用 decodeURIComponent 解码 URL 参数
        wordList = JSON.parse(decodeURIComponent(params.words))
      } catch (error) {
        console.error('解析词单失败:', error)
      }
    }

    setWords(wordList)

    // 确定 subject（优先从词单中获取，其次从 URL 参数获取）
    let finalSubject: 'chinese' | 'english' = 'chinese'
    if (wordList.length > 0 && wordList[0].subject) {
      finalSubject = wordList[0].subject
      console.log('使用词单中的 subject:', finalSubject)
    } else if (params.subject) {
      finalSubject = params.subject as 'chinese' | 'english'
      console.log('使用 URL 参数中的 subject:', finalSubject)
    }

    // 设置 subject 状态
    setSubject(finalSubject)
    console.log('设置的 subject 状态:', finalSubject)

    // 保存元数据（年级、上下册、教材版本、单元）
    const currentUnitInfo = Taro.getStorageSync('currentUnit') || {}
    const isCustomDictationMode = params.mode === 'custom'
    const textbookVersion = params.version || 'pep'
    setMetadata({
      grade: isCustomDictationMode ? undefined : (currentUnitInfo.grade || '1'),
      semester: isCustomDictationMode ? undefined : (currentUnitInfo.semester || 'up'),
      version: isCustomDictationMode ? undefined : textbookVersion,
      unit: isCustomDictationMode ? undefined : (currentUnitInfo.units || currentUnitInfo.unit || '')
    })

    // 保存历史记录
    if (wordList.length > 0) {
      try {
        // 获取单元信息（从本地存储）
        const unitInfo = Taro.getStorageSync('currentUnit') || {}

        // 检查是否为自定义听写模式（自选词、错词听写）
        const isCustomMode = params.mode === 'custom'

        // 获取 URL 参数中的其他信息（需要提前获取以便在 historyItem 中使用）
        const routerParams = (currentPage as any).options || {}
        const version = routerParams.version || 'pep'

        // 创建历史记录项，直接使用 finalSubject（避免闭包问题）
        const historyItem: DictationHistoryItem = {
          id: `history_${Date.now()}`,
          date: new Date().toISOString(),
          subject: finalSubject,
          words: wordList.map(w => w.word),
          wordDetails: wordList.map(w => ({
            word: w.word,
            pinyin: w.pinyin,
            phonetic: w.phonetic,
            translation: w.translation
          })),
          errorWords: [],  // 初始为空，保存错词时更新
          unit: isCustomMode ? undefined : (unitInfo.units || unitInfo.unit || ''),  // 自定义模式不显示单元
          totalWords: wordList.length,
          grade: isCustomMode ? undefined : (unitInfo.grade || '1'),  // 自定义模式不显示年级
          semester: isCustomMode ? undefined : (unitInfo.semester || 'up'),  // 自定义模式不显示学期
          version: isCustomMode ? undefined : version
        }

        console.log('保存历史记录:', historyItem)
        console.log('历史记录 subject 值:', historyItem.subject)

        // 读取现有历史记录
        const existingHistory = Taro.getStorageSync('dictationHistory') || []

        // 添加新记录（按时间倒序排列）
        const newHistory = [historyItem, ...existingHistory]

        // 保存到本地存储
        Taro.setStorageSync('dictationHistory', newHistory)

        // 保存当前历史记录ID，用于更新errorWords
        Taro.setStorageSync('currentHistoryId', historyItem.id)

        console.log('历史记录已保存，总数:', newHistory.length)

        // 保存单词到"我的单词"
        try {
          // 获取 URL 参数中的其他信息
          const accent = routerParams.accent || 'us'

          // 转换为"我的单词"格式
          const myWords: MyWord[] = wordList.map(w => ({
            word: w.word,
            pinyin: w.pinyin,
            phonetic: w.phonetic,
            translation: w.translation,
            subject: finalSubject,
            grade: isCustomMode ? 'custom' : (unitInfo.grade || '1'),  // 自定义模式标记为 'custom'
            semester: isCustomMode ? 'up' : (unitInfo.semester || 'up'),
            version: isCustomMode ? 'custom' : version,  // 自定义模式标记为 'custom'
            unit: isCustomMode ? 'custom' : (unitInfo.units || unitInfo.unit || ''),  // 自定义模式标记为 'custom'
            createdAt: new Date().toISOString(),
            type: w.type,
            accent: finalSubject === 'english' ? accent : undefined,
            historyId: historyItem.id  // 关联听写历史记录 ID
          }))

          console.log('准备保存到我的单词:', myWords)

          // 读取现有的"我的单词"
          const existingMyWords: MyWord[] = Taro.getStorageSync('myWords') || []

          // 去重：根据单词和科目判断是否已存在
          const newMyWords = myWords.filter(newWord => {
            const exists = existingMyWords.find(
              existingWord => existingWord.word === newWord.word && existingWord.subject === newWord.subject
            )
            return !exists
          })

          console.log('新增的单词（去重后）:', newMyWords.length)

          // 合并并保存
          const mergedMyWords = [...newMyWords, ...existingMyWords]
          Taro.setStorageSync('myWords', mergedMyWords)

          console.log('我的单词已保存，总数:', mergedMyWords.length)
        } catch (error) {
          console.error('保存到我的单词失败:', error)
        }
      } catch (error) {
        console.error('保存历史记录失败:', error)
      }
    }
  }, [])

  // 切换错词选择
  const toggleError = (index: number) => {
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

  // 保存错词
  const saveErrors = () => {
    if (selectedErrors.size === 0) {
      Taro.showToast({
        title: '请选择错词',
        icon: 'none'
      })
      return
    }

    // 获取错词列表，包含元数据
    const errorWords = words
      .filter((_, index) => selectedErrors.has(index))
      .map(word => ({
        ...word,
        subject: subject as 'chinese' | 'english', // 强制使用当前页面的subject，确保分类正确
        addedAt: new Date().toISOString(),
        // 添加元数据
        grade: metadata.grade,
        volume: metadata.semester,
        textbookVersion: metadata.version,
        unit: metadata.unit,
        paramCount: words.length
      }))

    console.log('准备保存的错词列表:', errorWords)
    console.log('当前页面的 subject:', subject)

    // 读取现有错词本
    const existingErrors = Taro.getStorageSync('dictationErrors') || []
    console.log('现有错词本:', existingErrors)

    // 合并错词（去重）
    const mergedErrors = [...existingErrors, ...errorWords]
    const uniqueErrors = mergedErrors.reduce((acc, current) => {
      const exists = acc.find(
        item => item.word === current.word && item.subject === current.subject
      )
      if (!exists) {
        acc.push(current)
      }
      return acc
    }, [] as any[])

    // 保存到本地存储
    Taro.setStorageSync('dictationErrors', uniqueErrors)

    // 更新历史记录的 errorWords 字段
    try {
      const existingHistory = Taro.getStorageSync('dictationHistory') || []
      const currentHistoryId = Taro.getStorageSync('currentHistoryId')

      if (currentHistoryId) {
        const updatedHistory = existingHistory.map((item: DictationHistoryItem) => {
          if (item.id === currentHistoryId) {
            return {
              ...item,
              errorWords: errorWords.map(w => w.word)
            }
          }
          return item
        })

        Taro.setStorageSync('dictationHistory', updatedHistory)
        console.log('历史记录已更新，错词数量:', errorWords.length)
      }

      // 清理临时存储
      Taro.removeStorageSync('currentHistoryId')
    } catch (error) {
      console.error('更新历史记录失败:', error)
    }

    console.log('保存错词:', errorWords.length, '个')
    console.log('保存后的错词本:', uniqueErrors)

    Taro.showToast({
      title: `已收录 ${errorWords.length} 个错词`,
      icon: 'success',
      duration: 2000
    })

    // 延迟跳转到错词本
    setTimeout(() => {
      Taro.redirectTo({
        url: '/pages/error-book/index'
      })
    }, 2000)
  }

  // 跳过保存
  const skipSave = () => {
    Taro.showModal({
      title: '提示',
      content: '确定不保存错词吗？',
      success: (res) => {
        if (res.confirm) {
          // 返回首页
          Taro.reLaunch({
            url: '/pages/index/index'
          })
        }
      }
    })
  }

  // 全选/取消全选
  const toggleSelectAll = () => {
    if (selectedErrors.size === words.length) {
      // 取消全选
      setSelectedErrors(new Set())
    } else {
      // 全选
      setSelectedErrors(new Set(words.map((_, index) => index)))
    }
  }

  return (
    <View className="min-h-screen bg-gray-50 p-4">
      {/* 标题 */}
      <Card className="mb-4 shadow-sm">
        <CardHeader>
          <View className="flex items-center gap-2">
            <Check size={24} color="#4A90D9" />
            <CardTitle className="text-lg">听写完成</CardTitle>
          </View>
        </CardHeader>
        <CardContent>
          <Text className="block text-sm text-gray-600">
            本次听写共 {words.length} 个词，请选择写错的词语
          </Text>
        </CardContent>
      </Card>

      {/* 全选按钮 */}
      {words.length > 0 && (
        <Card className="mb-4 shadow-sm">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <View className="flex items-center gap-2">
                <Checkbox
                  checked={selectedErrors.size === words.length}
                  onCheckedChange={toggleSelectAll}
                />
                <Text className="block text-sm text-gray-700">
                  {selectedErrors.size === words.length ? '取消全选' : '全选'}
                </Text>
              </View>
              <Text className="block text-sm text-blue-500 font-semibold">
                已选 {selectedErrors.size} 个
              </Text>
            </View>
          </CardContent>
        </Card>
      )}

      {/* 词单列表 */}
      <View style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
        {words.map((word, index) => {
          const isError = selectedErrors.has(index)
          return (
            <Card
              key={index}
              className={`shadow-sm cursor-pointer transition-all ${isError ? 'border-2 border-red-500' : 'border border-gray-200'}`}
              onClick={() => toggleError(index)}
            >
              <CardContent className="p-4">
                <View className="flex items-center justify-between">
                  <View style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <Checkbox checked={isError} onCheckedChange={() => toggleError(index)} />
                    <View>
                      <Text className={`block text-lg font-semibold ${isError ? 'text-red-500' : 'text-gray-900'}`}>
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
                  {isError && (
                    <View className="bg-red-100 rounded-full px-3 py-1">
                      <Text className="block text-xs text-red-600 font-semibold">
                        错词
                      </Text>
                    </View>
                  )}
                </View>
              </CardContent>
            </Card>
          )
        })}
      </View>

      {/* 底部操作按钮 */}
      <View className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 pb-6">
        <View className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 h-12"
            onClick={skipSave}
          >
            <Text className="block text-sm text-gray-600">跳过</Text>
          </Button>
          <Button
            className="flex-1 h-12 bg-blue-500 hover:bg-blue-600"
            onClick={saveErrors}
          >
            <Text className="block text-sm text-white font-semibold">
              收录错词 ({selectedErrors.size})
            </Text>
          </Button>
        </View>
      </View>

      {/* 查看错词本入口 */}
      <View className="mt-8 mb-20">
        <Card
          className="shadow-sm cursor-pointer hover:shadow-md transition-shadow"
          onClick={() => {
            Taro.navigateTo({
              url: '/pages/error-book/index'
            })
          }}
        >
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <View className="flex items-center gap-3">
                <BookOpen size={20} color="#4A90D9" />
                <Text className="block text-sm text-gray-700">查看错词本</Text>
              </View>
              <ChevronRight size={20} color="#999" />
            </View>
          </CardContent>
        </Card>
      </View>
    </View>
  )
}
