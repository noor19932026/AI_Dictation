import { View, Text } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Plus, BookOpen, ChevronLeft, ChevronRight, Trash2 } from 'lucide-react-taro'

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

export default function LexiconDetailPage() {
  const [lexicon, setLexicon] = useState<CustomLexicon | null>(null)
  const [showCreateUnitDialog, setShowCreateUnitDialog] = useState(false)
  const [newUnitName, setNewUnitName] = useState('')

  // 页面加载时读取当前词库
  useEffect(() => {
    loadCurrentLexicon()
  }, [])

  // 页面显示时重新加载数据（从其他页面返回时）
  useDidShow(() => {
    loadCurrentLexicon()
  })

  // 读取当前词库
  const loadCurrentLexicon = () => {
    try {
      const currentLexicon = Taro.getStorageSync('currentLexicon')
      if (currentLexicon) {
        setLexicon(currentLexicon)
      } else {
        Taro.showToast({
          title: '词库不存在',
          icon: 'none'
        })
        Taro.navigateBack()
      }
    } catch (error) {
      console.error('读取词库失败:', error)
      Taro.navigateBack()
    }
  }

  // 创建新单元
  const createUnit = () => {
    if (!lexicon || !newUnitName.trim()) {
      Taro.showToast({
        title: '请输入单元名称',
        icon: 'none'
      })
      return
    }

    const newUnit: Unit = {
      id: `unit_${Date.now()}`,
      name: newUnitName.trim(),
      words: []
    }

    const updatedLexicon = {
      ...lexicon,
      units: [...lexicon.units, newUnit]
    }

    saveLexicon(updatedLexicon)
    setShowCreateUnitDialog(false)
    setNewUnitName('')

    Taro.showToast({
      title: '单元创建成功',
      icon: 'success'
    })
  }

  // 保存词库
  const saveLexicon = (updatedLexicon: CustomLexicon) => {
    try {
      // 更新本地存储中的词库
      const allLexicons = Taro.getStorageSync('customLexicons') || []
      const index = allLexicons.findIndex(l => l.id === updatedLexicon.id)
      if (index !== -1) {
        allLexicons[index] = updatedLexicon
        Taro.setStorageSync('customLexicons', allLexicons)
      }

      // 更新当前词库
      Taro.setStorageSync('currentLexicon', updatedLexicon)
      setLexicon(updatedLexicon)
    } catch (error) {
      console.error('保存词库失败:', error)
    }
  }

  // 删除单元
  const deleteUnit = (unitId: string) => {
    Taro.showModal({
      title: '提示',
      content: '确定要删除这个单元吗？',
      success: (res) => {
        if (res.confirm && lexicon) {
          const updatedLexicon = {
            ...lexicon,
            units: lexicon.units.filter(u => u.id !== unitId)
          }
          saveLexicon(updatedLexicon)

          Taro.showToast({
            title: '删除成功',
            icon: 'success'
          })
        }
      }
    })
  }

  // 进入单元内容编辑
  const goToUnitEditor = (unit: Unit) => {
    Taro.setStorageSync('currentUnit', unit)
    Taro.navigateTo({
      url: '/pages/unit-editor/index'
    })
  }

  // 返回上一页
  const goBack = () => {
    Taro.navigateBack()
  }

  if (!lexicon) {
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
              {lexicon.name}
            </Text>
          </View>
        </View>
      </View>

      {/* 创建单元按钮 */}
      <Card className="mb-6 shadow-sm">
        <CardContent className="p-4">
          <Button
            className="w-full h-12"
            onClick={() => setShowCreateUnitDialog(true)}
          >
            <View className="flex items-center gap-2">
              <Plus size={20} color="#666" />
              <Text className="block text-sm">创建新单元</Text>
            </View>
          </Button>
        </CardContent>
      </Card>

      {/* 单元列表 */}
      {lexicon.units.length === 0 ? (
        <View className="flex flex-col items-center justify-center h-96">
          <BookOpen size={64} color="#e5e7eb" />
          <Text className="block text-sm text-gray-400 mt-4">
            暂无单元，点击上方按钮创建
          </Text>
        </View>
      ) : (
        <View className="flex flex-col gap-4">
          {lexicon.units.map((unit, index) => (
            <Card key={unit.id} className="shadow-sm">
              <CardContent className="p-4">
                <View className="flex items-center justify-between">
                  <View style={{ flex: 1 }}>
                    <View className="flex items-center gap-2 mb-2">
                      <Text className="block text-base font-semibold text-gray-900">
                        单元 {index + 1}
                      </Text>
                      <Text className="block text-sm text-gray-600">
                        · {unit.name}
                      </Text>
                    </View>
                    <Text className="block text-xs text-gray-500">
                      {unit.words.length} 个单词
                    </Text>
                  </View>
                  <View className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteUnit(unit.id)
                      }}
                    >
                      <Trash2 size={18} color="#EF4444" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => goToUnitEditor(unit)}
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

      {/* 创建单元对话框 */}
      <Dialog open={showCreateUnitDialog} onOpenChange={setShowCreateUnitDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>创建新单元</DialogTitle>
            <DialogDescription>
              请输入单元名称（如：第一单元、识字表等）
            </DialogDescription>
          </DialogHeader>
          <View className="py-4">
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <Input
                className="w-full bg-transparent"
                placeholder="请输入单元名称"
                value={newUnitName}
                onInput={(e) => setNewUnitName(e.detail.value)}
              />
            </View>
          </View>
          <View style={{ display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateUnitDialog(false)
                setNewUnitName('')
              }}
            >
              取消
            </Button>
            <Button onClick={createUnit}>
              创建
            </Button>
          </View>
        </DialogContent>
      </Dialog>
    </View>
  )
}
