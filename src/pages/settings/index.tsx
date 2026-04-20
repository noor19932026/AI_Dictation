import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { Save, RotateCcw, Info } from 'lucide-react-taro'

export default function Settings() {
  // 语速
  const [playbackRate, setPlaybackRate] = useState([1.0])
  // 间隔时间
  const [intervalTime, setIntervalTime] = useState([3])
  // 重复次数
  const [repeatCount, setRepeatCount] = useState([2])
  // 重复间隔
  const [repeatInterval, setRepeatInterval] = useState([1])
  // 乱序播放
  const [isShuffled, setIsShuffled] = useState(false)

  // 保存设置
  const saveSettings = () => {
    const settings = {
      playbackRate: playbackRate[0],
      intervalTime: intervalTime[0],
      repeatCount: repeatCount[0],
      repeatInterval: repeatInterval[0],
      isShuffled
    }

    // 保存到本地存储
    Taro.setStorageSync('dictationSettings', settings)

    Taro.showToast({
      title: '设置已保存',
      icon: 'success'
    })

    console.log('保存设置:', settings)
  }

  // 重置为默认值
  const resetSettings = () => {
    Taro.showModal({
      title: '确认重置',
      content: '确定要重置为默认设置吗？',
      success: (res) => {
        if (res.confirm) {
          setPlaybackRate([1.0])
          setIntervalTime([3])
          setRepeatCount([2])
          setRepeatInterval([1])
          setIsShuffled(false)

          Taro.showToast({
            title: '已重置为默认设置',
            icon: 'success'
          })
        }
      }
    })
  }

  // 页面加载时读取保存的设置
  useEffect(() => {
    const savedSettings = Taro.getStorageSync('dictationSettings')
    if (savedSettings) {
      setPlaybackRate([savedSettings.playbackRate || 1.0])
      setIntervalTime([savedSettings.intervalTime || 3])
      setRepeatCount([savedSettings.repeatCount || 2])
      setRepeatInterval([savedSettings.repeatInterval || 1])
      setIsShuffled(savedSettings.isShuffled || false)
    }
  }, [])

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      <View className="mb-4">
        <Text className="block text-lg font-bold text-gray-900 text-center">
          听写设置
        </Text>
        <Text className="block text-xs text-gray-500 text-center mt-1">
          自定义你的听写体验
        </Text>
      </View>

      {/* 语速设置 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Text className="block">语速调节</Text>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-4">
            <View className="flex justify-between items-center">
              <Text className="block text-sm text-gray-600">当前语速</Text>
              <Text className="block text-lg font-bold text-blue-500">
                {playbackRate[0]}x
              </Text>
            </View>
            <Slider
              value={playbackRate}
              onValueChange={setPlaybackRate}
              min={0.5}
              max={2.0}
              step={0.25}
              className="w-full"
            />
            <View className="flex justify-between">
              <Text className="block text-xs text-gray-400">0.5x</Text>
              <Text className="block text-xs text-gray-400">1.0x</Text>
              <Text className="block text-xs text-gray-400">2.0x</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* 间隔时间设置 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">间隔时间</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-4">
            <View className="flex justify-between items-center">
              <View className="flex items-center gap-2">
                <Text className="block text-sm text-gray-600">词语间隔</Text>
                <Info size={14} color="#999" />
              </View>
              <Text className="block text-lg font-bold text-blue-500">
                {intervalTime[0]}秒
              </Text>
            </View>
            <Slider
              value={intervalTime}
              onValueChange={setIntervalTime}
              min={1}
              max={10}
              step={1}
              className="w-full"
            />
            <View className="flex justify-between">
              <Text className="block text-xs text-gray-400">1秒</Text>
              <Text className="block text-xs text-gray-400">5秒</Text>
              <Text className="block text-xs text-gray-400">10秒</Text>
            </View>
            <Text className="block text-xs text-gray-500">
              每个词语之间的播放间隔时间
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 重复次数设置 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">重复次数</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-4">
            <View className="flex justify-between items-center">
              <Text className="block text-sm text-gray-600">每个词语重复</Text>
              <Text className="block text-lg font-bold text-blue-500">
                {repeatCount[0]}次
              </Text>
            </View>
            <Slider
              value={repeatCount}
              onValueChange={setRepeatCount}
              min={1}
              max={5}
              step={1}
              className="w-full"
            />
            <View className="flex justify-between">
              <Text className="block text-xs text-gray-400">1次</Text>
              <Text className="block text-xs text-gray-400">3次</Text>
              <Text className="block text-xs text-gray-400">5次</Text>
            </View>
            <Text className="block text-xs text-gray-500">
              每个词语重复播放的次数
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 重复间隔设置 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">重复间隔</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="space-y-4">
            <View className="flex justify-between items-center">
              <View className="flex items-center gap-2">
                <Text className="block text-sm text-gray-600">重复播放间隔</Text>
                <Info size={14} color="#999" />
              </View>
              <Text className="block text-lg font-bold text-blue-500">
                {repeatInterval[0]}秒
              </Text>
            </View>
            <Slider
              value={repeatInterval}
              onValueChange={setRepeatInterval}
              min={0.5}
              max={3}
              step={0.5}
              className="w-full"
            />
            <View className="flex justify-between">
              <Text className="block text-xs text-gray-400">0.5秒</Text>
              <Text className="block text-xs text-gray-400">1.5秒</Text>
              <Text className="block text-xs text-gray-400">3秒</Text>
            </View>
            <Text className="block text-xs text-gray-500">
              同一个词语重复播放之间的间隔时间
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 乱序播放 */}
      <Card className="mb-4">
        <CardHeader>
          <CardTitle className="text-base">播放顺序</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="flex items-center justify-between">
            <View>
              <Text className="block text-sm font-medium text-gray-900">
                乱序播放
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">
                随机打乱词语顺序播放
              </Text>
            </View>
            <Switch
              checked={isShuffled}
              onCheckedChange={setIsShuffled}
            />
          </View>
        </CardContent>
      </Card>

      {/* 操作按钮 */}
      <View className="space-y-3 mt-6">
        <Button
          className="w-full"
          onClick={saveSettings}
        >
          <View className="flex items-center gap-2">
            <Save size={18} color="white" />
            <Text className="block">保存设置</Text>
          </View>
        </Button>

        <Button
          variant="outline"
          className="w-full"
          onClick={resetSettings}
        >
          <View className="flex items-center gap-2">
            <RotateCcw size={18} color="#4A90D9" />
            <Text className="block">恢复默认</Text>
          </View>
        </Button>

        <Button
          variant="ghost"
          className="w-full"
          onClick={() => Taro.navigateBack()}
        >
          <Text className="block text-gray-600">返回</Text>
        </Button>
      </View>
    </View>
  )
}
