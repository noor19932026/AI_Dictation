import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { BookOpen, Languages, Notebook, FileText, History, ChevronRight } from 'lucide-react-taro'

export default function Index() {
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

          {/* 我的词单按钮 */}
          <Button
            className="flex-1 h-24 bg-white border border-gray-200 text-gray-700"
            onClick={() => Taro.showToast({ title: '词单功能开发中', icon: 'none' })}
          >
            <View className="flex flex-col items-center gap-2">
              <FileText size={32} color="#67C23A" />
              <Text className="block text-sm">我的词单</Text>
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
            onClick={() => Taro.showToast({ title: '历史记录功能开发中', icon: 'none' })}
          >
            <View className="flex items-center gap-1">
              <Text className="block text-xs text-gray-500">查看全部</Text>
              <ChevronRight size={14} color="#999" />
            </View>
          </Button>
        </View>

        {/* 示例听写记录 */}
        <Card className="border border-gray-200">
          <CardContent className="p-4">
            <View className="flex justify-between items-center">
              <View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  语文一年级上 第1单元
                </Text>
                <Text className="block text-xs text-gray-500">
                  2026-04-20 14:30
                </Text>
              </View>
              <View className="flex flex-col items-end">
                <Text className="block text-lg font-bold text-green-600">
                  98%
                </Text>
                <Text className="block text-xs text-gray-500">
                  正确率
                </Text>
              </View>
            </View>
          </CardContent>
        </Card>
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
