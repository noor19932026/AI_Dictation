import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Plus, BookOpen, FileText, Trash2, ChevronRight } from 'lucide-react-taro'

interface CustomLexicon {
  id: string
  name: string
  units: Unit[]
  createdAt: string
}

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

export default function CustomLexiconPage() {
  const [lexicons, setLexicons] = useState<CustomLexicon[]>([])
  const [showCreateDialog, setShowCreateDialog] = useState(false)
  const [newLexiconName, setNewLexiconName] = useState('')

  // 页面加载时读取词库列表
  useEffect(() => {
    loadLexicons()
  }, [])

  // 页面显示时重新加载数据（从其他页面返回时）
  useDidShow(() => {
    loadLexicons()
  })

  // 读取词库列表
  const loadLexicons = () => {
    try {
      const data = Taro.getStorageSync('customLexicons') || []
      setLexicons(data)
    } catch (error) {
      console.error('读取词库列表失败:', error)
    }
  }

  // 创建新词库
  const createLexicon = () => {
    if (!newLexiconName.trim()) {
      Taro.showToast({
        title: '请输入词库名称',
        icon: 'none'
      })
      return
    }

    const newLexicon: CustomLexicon = {
      id: `lexicon_${Date.now()}`,
      name: newLexiconName.trim(),
      units: [],
      createdAt: new Date().toISOString()
    }

    try {
      const updatedLexicons = [...lexicons, newLexicon]
      Taro.setStorageSync('customLexicons', updatedLexicons)
      setLexicons(updatedLexicons)
      setShowCreateDialog(false)
      setNewLexiconName('')

      Taro.showToast({
        title: '词库创建成功',
        icon: 'success'
      })
    } catch (error) {
      console.error('创建词库失败:', error)
      Taro.showToast({
        title: '创建失败',
        icon: 'none'
      })
    }
  }

  // 删除词库
  const deleteLexicon = (lexiconId: string) => {
    Taro.showModal({
      title: '提示',
      content: '确定要删除这个词库吗？',
      success: (res) => {
        if (res.confirm) {
          try {
            const updatedLexicons = lexicons.filter(l => l.id !== lexiconId)
            Taro.setStorageSync('customLexicons', updatedLexicons)
            setLexicons(updatedLexicons)

            Taro.showToast({
              title: '删除成功',
              icon: 'success'
            })
          } catch (error) {
            console.error('删除词库失败:', error)
            Taro.showToast({
              title: '删除失败',
              icon: 'none'
            })
          }
        }
      }
    })
  }

  // 进入词库详情
  const goToLexiconDetail = (lexicon: CustomLexicon) => {
    Taro.setStorageSync('currentLexicon', lexicon)
    Taro.navigateTo({
      url: '/pages/lexicon-detail/index'
    })
  }

  // 计算总单词数
  const getTotalWordCount = (lexicon: CustomLexicon): number => {
    return lexicon.units.reduce((total, unit) => total + unit.words.length, 0)
  }

  return (
    <View className="min-h-screen bg-gray-50 p-4">
      {/* 标题栏 */}
      <View className="mb-6">
        <Text className="block text-2xl font-bold text-gray-900">
          自建词库
        </Text>
        <Text className="block text-sm text-gray-500 mt-2">
          创建和管理你自己的词库
        </Text>
      </View>

      {/* 创建词库按钮 */}
      <Card className="mb-6 shadow-sm">
        <CardContent className="p-4">
          <Button
            className="w-full h-12"
            onClick={() => setShowCreateDialog(true)}
          >
            <View className="flex items-center gap-2">
              <Plus size={20} color="#666" />
              <Text className="block text-sm">创建新词库</Text>
            </View>
          </Button>
        </CardContent>
      </Card>

      {/* 词库列表 */}
      {lexicons.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <BookOpen size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">
            暂无词库，点击上方按钮创建
          </Text>
        </View>
      ) : (
        <View className="flex flex-col gap-4">
          {lexicons.map((lexicon) => (
            <Card key={lexicon.id} className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex items-center justify-between">
                  <View style={{ flex: 1 }}>
                    <View className="flex items-center gap-2 mb-2">
                      <FileText size={20} color="#67C23A" />
                      <Text className="block text-base font-semibold text-gray-900">
                        {lexicon.name}
                      </Text>
                    </View>
                    <View className="flex gap-4">
                      <Text className="block text-xs text-gray-500">
                        {lexicon.units.length} 个单元
                      </Text>
                      <Text className="block text-xs text-gray-500">
                        {getTotalWordCount(lexicon)} 个单词
                      </Text>
                    </View>
                  </View>
                  <View className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteLexicon(lexicon.id)
                      }}
                    >
                      <Trash2 size={18} color="#EF4444" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => goToLexiconDetail(lexicon)}
                    >
                      <ChevronRight size={20} color="#999" />
                    </Button>
                  </View>
                </View>
              </CardContent>
            </Card>
          ))}
        </View>
      )}

      {/* 创建词库对话框 */}
      <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新词库</DialogTitle>
            <DialogDescription>
              请输入词库名称，这个名称将在听写选择中显示
            </DialogDescription>
          </DialogHeader>
          <View className="py-4">
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <Input
                className="w-full bg-transparent"
                placeholder="请输入词库名称（如：三年级上册人教版）"
                value={newLexiconName}
                onInput={(e) => setNewLexiconName(e.detail.value)}
              />
            </View>
          </View>
          <View style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false)
                setNewLexiconName('')
              }}
            >
              取消
            </Button>
            <Button onClick={createLexicon}>
              创建
            </Button>
          </View>
        </DialogContent>
      </Dialog>
    </View>
  )
}
