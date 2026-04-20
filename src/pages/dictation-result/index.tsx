import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Circle, RotateCcw, BookOpen, ArrowLeft, TrendingUp } from 'lucide-react-taro'

export default function DictationResult() {
  // 听写结果数据
  const totalWords = 10
  const correctCount = 8
  const wrongCount = 2
  const accuracyRate = Math.round((correctCount / totalWords) * 100)

  // 错题列表
  const wrongWords = [
    { word: '仔细', userAnswer: '子细', correctAnswer: '仔细' },
    { word: '积极', userAnswer: '基积', correctAnswer: '积极' }
  ]

  // 重新听写
  const replayDictation = () => {
    Taro.navigateBack()
  }

  // 加入错题本
  const addToMistakeBook = () => {
    Taro.showToast({
      title: '已加入错题本',
      icon: 'success'
    })
  }

  // 返回首页
  const goHome = () => {
    Taro.reLaunch({
      url: '/pages/index/index'
    })
  }

  // 查看学习报告
  const viewReport = () => {
    Taro.showToast({
      title: '学习报告功能开发中',
      icon: 'none'
    })
  }

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      {/* 正确率卡片 */}
      <Card className="mb-4 bg-gradient-to-br from-blue-500 to-blue-600 border-none">
        <CardContent className="p-8">
          <View className="flex flex-col items-center">
            <TrendingUp size={48} color="white" className="mb-2" />
            <Text className="block text-sm text-blue-100 mb-2">
              本次听写正确率
            </Text>
            <Text className="block text-6xl font-bold text-white mb-4">
              {accuracyRate}%
            </Text>
          <View className="flex gap-6">
            <View className="flex items-center gap-2">
              <Circle size={20} color="#4ade80" filled />
              <Text className="block text-white">正确 {correctCount}</Text>
            </View>
            <View className="flex items-center gap-2">
              <Circle size={20} color="#f87171" filled />
              <Text className="block text-white">错误 {wrongCount}</Text>
            </View>
          </View>
          </View>
        </CardContent>
      </Card>

      {/* 错题列表 */}
      {wrongWords.length > 0 && (
        <Card className="mb-4">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">错题回顾</CardTitle>
            <Badge variant="destructive" className="bg-red-500">
              {wrongWords.length}题
            </Badge>
          </CardHeader>
          <CardContent>
            <View className="space-y-3">
              {wrongWords.map((item, index) => (
                <View key={index} className="p-4 bg-red-50 rounded-lg">
                  <View className="flex justify-between items-start mb-2">
                    <View className="flex-1">
                      <Text className="block text-base font-bold text-gray-900 mb-1">
                        {item.word}
                      </Text>
                      <View className="flex items-center gap-2">
                        <Text className="block text-xs text-gray-500">
                          你的答案:
                        </Text>
                        <Text className="block text-sm text-red-500 line-through">
                          {item.userAnswer}
                        </Text>
                      </View>
                      <View className="flex items-center gap-2">
                        <Text className="block text-xs text-gray-500">
                          正确答案:
                        </Text>
                        <Text className="block text-sm text-green-600">
                          {item.correctAnswer}
                        </Text>
                      </View>
                    </View>
                    <Circle size={20} color="#F56C6C" filled />
                  </View>
                </View>
              ))}
            </View>
          </CardContent>
        </Card>
      )}

      {/* 学习建议 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">学习建议</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-2">
            <View className="flex items-start gap-2">
              <View className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
              <Text className="block text-sm text-gray-700 flex-1">
                对于&quot;仔细&quot;、&quot;积极&quot;等易错字词，建议多加练习，注意区分形近字。
              </Text>
            </View>
            <View className="flex items-start gap-2">
              <View className="w-2 h-2 rounded-full bg-blue-500 mt-2" />
              <Text className="block text-sm text-gray-700 flex-1">
                建议将错题加入错题本，定期复习巩固。
              </Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 操作按钮 */}
      <View className="space-y-3">
        {/* 主要操作 */}
        <View className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1"
            onClick={replayDictation}
          >
            <View className="flex items-center gap-2">
              <RotateCcw size={18} color="#4A90D9" />
              <Text className="block">重新听写</Text>
            </View>
          </Button>
          <Button
            variant="outline"
            className="flex-1"
            onClick={addToMistakeBook}
          >
            <View className="flex items-center gap-2">
              <BookOpen size={18} color="#67C23A" />
              <Text className="block">加入错题本</Text>
            </View>
          </Button>
        </View>

        {/* 查看报告 */}
        <Button
          variant="outline"
          className="w-full"
          onClick={viewReport}
        >
          <View className="flex items-center gap-2">
            <TrendingUp size={18} color="#E6A23C" />
            <Text className="block">查看学习报告</Text>
          </View>
        </Button>

        {/* 返回首页 */}
        <Button
          className="w-full"
          onClick={goHome}
        >
          <View className="flex items-center gap-2">
            <ArrowLeft size={18} color="white" />
            <Text className="block">返回首页</Text>
          </View>
        </Button>
      </View>
    </View>
  )
}
