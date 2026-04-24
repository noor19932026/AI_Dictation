import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ChevronLeft, Save, Upload } from 'lucide-react-taro'

interface Unit {
  id: string
  name: string
  words: Word[]
}

interface Word {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
}

interface CustomLexicon {
  id: string
  name: string
  units: Unit[]
  createdAt: string
}

export default function UnitEditorPage() {
  const [lexicon, setLexicon] = useState<CustomLexicon | null>(null)
  const [unit, setUnit] = useState<Unit | null>(null)
  const [wordInput, setWordInput] = useState('')
  const [inputMethod, setInputMethod] = useState<'manual' | 'upload'>('manual')  // 输入方式选择

  // 页面加载时读取当前单元
  useEffect(() => {
    loadCurrentData()
  }, [])

  // 读取当前数据
  const loadCurrentData = () => {
    try {
      const currentLexicon = Taro.getStorageSync('currentLexicon')
      const currentUnit = Taro.getStorageSync('currentUnit')

      if (currentLexicon && currentUnit) {
        setLexicon(currentLexicon)
        setUnit(currentUnit)

        // 将已有单词显示在输入框中
        if (currentUnit.words.length > 0) {
          const wordText = currentUnit.words.map(w => w.word).join('\n')
          setWordInput(wordText)
        }
      } else {
        Taro.showToast({
          title: '数据加载失败',
          icon: 'none'
        })
        Taro.navigateBack()
      }
    } catch (error) {
      console.error('读取数据失败:', error)
      Taro.navigateBack()
    }
  }

  // 解析输入文本
  const parseWords = (text: string): string[] => {
    if (!text.trim()) return []

    // 支持逗号（中文逗号、英文逗号）和换行符分隔
    const words = text
      .split(/[,，\n\r]+/)
      .map(w => w.trim())
      .filter(w => w.length > 0)

    // 去重
    return [...new Set(words)]
  }

  // 保存单元内容
  const saveUnit = () => {
    if (!lexicon || !unit) {
      Taro.showToast({
        title: '数据错误',
        icon: 'none'
      })
      return
    }

    const words = parseWords(wordInput)

    if (words.length === 0) {
      Taro.showToast({
        title: '请输入至少一个单词',
        icon: 'none'
      })
      return
    }

    // 更新单元的单词列表
    const updatedWords: Word[] = words.map(word => ({
      word,
      // 如果单词已存在，保留原有信息
      ...(unit.words.find(w => w.word === word) || {})
    }))

    const updatedUnit = {
      ...unit,
      words: updatedWords
    }

    // 更新词库中的单元
    const updatedLexicon = {
      ...lexicon,
      units: lexicon.units.map(u =>
        u.id === unit.id ? updatedUnit : u
      )
    }

    // 保存到本地存储
    try {
      const allLexicons = Taro.getStorageSync('customLexicons') || []
      const index = allLexicons.findIndex(l => l.id === lexicon.id)
      if (index !== -1) {
        allLexicons[index] = updatedLexicon
        Taro.setStorageSync('customLexicons', allLexicons)
      }

      Taro.setStorageSync('currentLexicon', updatedLexicon)
      Taro.setStorageSync('currentUnit', updatedUnit)

      setLexicon(updatedLexicon)
      setUnit(updatedUnit)

      Taro.showToast({
        title: `已保存 ${words.length} 个单词`,
        icon: 'success'
      })

      // 触发事件通知上一页刷新
      Taro.eventCenter.trigger('lexiconDataChanged', { lexiconId: updatedLexicon.id })

      // 返回上一页
      setTimeout(() => {
        Taro.navigateBack()
      }, 1500)
    } catch (error) {
      console.error('保存失败:', error)
      Taro.showToast({
        title: '保存失败',
        icon: 'none'
      })
    }
  }

  // 上传Excel（占位功能）
  const uploadExcel = () => {
    Taro.showModal({
      title: '提示',
      content: 'Excel上传功能正在开发中，敬请期待！',
      showCancel: false
    })
  }

  // 返回上一页
  const goBack = () => {
    Taro.navigateBack()
  }

  if (!lexicon || !unit) {
    return null
  }

  return (
    <View className="min-h-screen bg-gray-50 p-4">
      {/* 标题栏 */}
      <View className="mb-6">
        <View className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={goBack}
          >
            <ChevronLeft size={24} color="#666" />
          </Button>
          <View className="flex-1">
            <Text className="block text-xl font-bold text-gray-900">
              {unit.name}
            </Text>
            <Text className="block text-sm text-gray-500 mt-1">
              {lexicon.name}
            </Text>
          </View>
        </View>
      </View>

      {/* 输入方式选择 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-4">
          <View style={{ display: 'flex', flexDirection: 'row', gap: '12px' }}>
            {/* 手动输入 */}
            <View
              className="flex-1 bg-gray-50 rounded-xl p-4 cursor-pointer"
              style={{
                borderWidth: inputMethod === 'manual' ? '2px' : '1px',
                borderColor: inputMethod === 'manual' ? '#4A90D9' : '#e5e7eb'
              }}
              onClick={() => setInputMethod('manual')}
            >
              <View className="flex items-center justify-center gap-2">
                <Save size={20} color={inputMethod === 'manual' ? '#4A90D9' : '#666'} />
                <Text className={`text-sm ${inputMethod === 'manual' ? 'font-semibold text-blue-500' : 'text-gray-600'}`}>
                  手动输入
                </Text>
              </View>
            </View>

            {/* Excel上传 */}
            <View
              className="flex-1 bg-gray-50 rounded-xl p-4 cursor-pointer"
              style={{
                borderWidth: inputMethod === 'upload' ? '2px' : '1px',
                borderColor: inputMethod === 'upload' ? '#4A90D9' : '#e5e7eb'
              }}
              onClick={() => setInputMethod('upload')}
            >
              <View className="flex items-center justify-center gap-2">
                <Upload size={20} color={inputMethod === 'upload' ? '#4A90D9' : '#666'} />
                <Text className={`text-sm ${inputMethod === 'upload' ? 'font-semibold text-blue-500' : 'text-gray-600'}`}>
                  上传Excel
                </Text>
              </View>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 手动输入区域 */}
      {inputMethod === 'manual' && (
        <View>
          {/* 输入说明 */}
          <Card className="mb-4 shadow-sm">
            <CardContent className="p-4">
              <Text className="block text-xs text-gray-500">
                支持逗号或换行分隔多个单词
              </Text>
            </CardContent>
          </Card>

          {/* 文本输入框 */}
          <Card className="mb-4 shadow-sm">
            <CardContent className="p-4">
              <View className="bg-gray-50 rounded-xl p-4">
                <Textarea
                  className="w-full min-h-80 bg-transparent border-0 focus:ring-0"
                  placeholder="请输入单词，多个单词可以用逗号分隔或换行&#10;&#10;例如：&#10;苹果&#10;香蕉&#10;，橘子&#10;葡萄"
                  value={wordInput}
                  onInput={(e) => setWordInput(e.detail.value)}
                  maxlength={5000}
                />
              </View>
              <View className="flex justify-between items-center mt-2">
                <Text className="block text-xs text-gray-400">
                  已输入 {wordInput.length} 个字符
                </Text>
                <Text className="block text-xs text-gray-400">
                  预计 {parseWords(wordInput).length} 个单词
                </Text>
              </View>
            </CardContent>
          </Card>
        </View>
      )}

      {/* Excel上传区域（占位） */}
      {inputMethod === 'upload' && (
        <Card className="mb-4 shadow-sm">
          <CardContent className="p-4">
            <View className="bg-gray-50 rounded-xl p-8 flex flex-col items-center justify-center">
              <Upload size={48} color="#999" />
              <Text className="block text-sm text-gray-500 mt-4 text-center">
                Excel上传功能正在开发中
              </Text>
              <Text className="block text-xs text-gray-400 mt-2 text-center">
                敬请期待！
              </Text>
            </View>
          </CardContent>
        </Card>
      )}

      {/* 保存按钮 */}
      <Card className="shadow-sm">
        <CardContent className="p-4">
          <Button
            className="w-full h-12"
            onClick={inputMethod === 'manual' ? saveUnit : uploadExcel}
            disabled={inputMethod === 'upload'}
          >
            <View className="flex items-center gap-2">
              <Save size={20} color="#fff" />
              <Text className="block text-sm">
                {inputMethod === 'manual' ? '保存' : '上传'}
              </Text>
            </View>
          </Button>
        </CardContent>
      </Card>

      {/* 当前单元信息 */}
      {unit.words.length > 0 && (
        <Card className="mt-4 shadow-sm">
          <CardContent className="p-4">
            <Text className="block text-sm font-medium text-gray-900 mb-2">
              当前单元已有单词 ({unit.words.length})
            </Text>
            <View className="flex flex-wrap gap-2">
              {unit.words.slice(0, 10).map((word, index) => (
                <View key={index} className="bg-gray-100 rounded-lg px-3 py-2">
                  <Text className="block text-sm text-gray-700">
                    {word.word}
                  </Text>
                </View>
              ))}
              {unit.words.length > 10 && (
                <View className="bg-gray-100 rounded-lg px-3 py-2">
                  <Text className="block text-sm text-gray-500">
                    +{unit.words.length - 10} 更多
                  </Text>
                </View>
              )}
            </View>
          </CardContent>
        </Card>
      )}
    </View>
  )
}
