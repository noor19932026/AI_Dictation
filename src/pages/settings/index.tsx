import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Button } from '@/components/ui/button'
import { Save, RotateCcw, Settings as SettingsIcon } from 'lucide-react-taro'

export default function Settings() {
  // 选中的Tab（chinese 或 english）
  const [selectedTab, setSelectedTab] = useState<'chinese' | 'english'>('chinese')

  // 中文设置
  const [chineseSettings, setChineseSettings] = useState({
    playbackRate: 1.0,
    intervalTime: 3,
    repeatCount: 2,
    repeatInterval: 1,
    isShuffled: false
  })

  // 英语设置
  const [englishSettings, setEnglishSettings] = useState({
    playbackRate: 1.0,
    intervalTime: 3,
    repeatCount: 2,
    repeatInterval: 1,
    isShuffled: false
  })

  // 获取当前设置
  const getCurrentSettings = () => {
    return selectedTab === 'chinese' ? chineseSettings : englishSettings
  }

  // 更新当前设置
  const updateCurrentSetting = <K extends keyof typeof chineseSettings>(
    key: K,
    value: typeof chineseSettings[K]
  ) => {
    if (selectedTab === 'chinese') {
      setChineseSettings(prev => ({ ...prev, [key]: value }))
    } else {
      setEnglishSettings(prev => ({ ...prev, [key]: value }))
    }
  }

  // 保存设置
  const saveSettings = () => {
    const settings = {
      chinese: chineseSettings,
      english: englishSettings
    }

    // 保存到本地存储
    Taro.setStorageSync('dictationSettings', settings)

    Taro.showToast({
      title: `${selectedTab === 'chinese' ? '语文' : '英语'}设置已保存`,
      icon: 'success'
    })

    console.log('保存设置:', settings)
  }

  // 重置为默认值
  const resetSettings = () => {
    Taro.showModal({
      title: '确认重置',
      content: `确定要重置${selectedTab === 'chinese' ? '语文' : '英语'}设置为默认吗？`,
      success: (res) => {
        if (res.confirm) {
          const defaultSettings = {
            playbackRate: 1.0,
            intervalTime: 3,
            repeatCount: 2,
            repeatInterval: 1,
            isShuffled: false
          }

          if (selectedTab === 'chinese') {
            setChineseSettings(defaultSettings)
          } else {
            setEnglishSettings(defaultSettings)
          }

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
      if (savedSettings.chinese) {
        setChineseSettings(savedSettings.chinese)
      }
      if (savedSettings.english) {
        setEnglishSettings(savedSettings.english)
      }
    } else {
      // 兼容旧版本设置（只有一套设置）
      const oldSettings = Taro.getStorageSync('dictationSettings_old')
      if (oldSettings) {
        const settings = {
          playbackRate: oldSettings.playbackRate || 1.0,
          intervalTime: oldSettings.intervalTime || 3,
          repeatCount: oldSettings.repeatCount || 2,
          repeatInterval: oldSettings.repeatInterval || 1,
          isShuffled: oldSettings.isShuffled || false
        }
        setChineseSettings(settings)
        setEnglishSettings(settings)
      }
    }
  }, [])

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      <View className="mb-4">
        <View className="flex items-center gap-2 justify-center">
          <SettingsIcon size={24} color="#4A90D9" />
          <Text className="block text-lg font-bold text-gray-900">
            听写设置
          </Text>
        </View>
        <Text className="block text-xs text-gray-500 text-center mt-1">
          自定义你的听写体验
        </Text>
      </View>

      {/* Tab 切换 */}
      <Card className="mb-4 shadow-sm">
        <CardContent className="p-4">
          <Tabs value={selectedTab} onValueChange={(value: any) => setSelectedTab(value)}>
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="chinese">
                <Text className="text-sm">语文听写</Text>
              </TabsTrigger>
              <TabsTrigger value="english">
                <Text className="text-sm">英语听写</Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      <View className="space-y-4">
        {/* 语速调节 */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">语速调节</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="space-y-4">
              <View className="flex justify-between items-center">
                <Text className="block text-sm text-gray-600">播放速度</Text>
                <Text className="block text-lg font-bold text-blue-500">
                  {getCurrentSettings().playbackRate}x
                </Text>
              </View>
              <Slider
                value={[getCurrentSettings().playbackRate]}
                onValueChange={(value) => updateCurrentSetting('playbackRate', value[0])}
                min={0.5}
                max={2.0}
                step={0.1}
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

        {/* 单词间隔 */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">单词间隔</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="space-y-4">
              <View className="flex justify-between items-center">
                <Text className="block text-sm text-gray-600">间隔时间</Text>
                <Text className="block text-lg font-bold text-blue-500">
                  {getCurrentSettings().intervalTime}秒
                </Text>
              </View>
              <Slider
                value={[getCurrentSettings().intervalTime]}
                onValueChange={(value) => updateCurrentSetting('intervalTime', value[0])}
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
                单词/字之间的等待时间
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 重复次数 */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">重复次数</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="space-y-4">
              <View className="flex justify-between items-center">
                <Text className="block text-sm text-gray-600">重复次数</Text>
                <Text className="block text-lg font-bold text-blue-500">
                  {getCurrentSettings().repeatCount}次
                </Text>
              </View>
              <Slider
                value={[getCurrentSettings().repeatCount]}
                onValueChange={(value) => updateCurrentSetting('repeatCount', value[0])}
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
                每个单词/字重复读的次数
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 重复间隔 */}
        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-base">重复间隔</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="space-y-4">
              <View className="flex justify-between items-center">
                <Text className="block text-sm text-gray-600">重复间隔</Text>
                <Text className="block text-lg font-bold text-blue-500">
                  {getCurrentSettings().repeatInterval}秒
                </Text>
              </View>
              <Slider
                value={[getCurrentSettings().repeatInterval]}
                onValueChange={(value) => updateCurrentSetting('repeatInterval', value[0])}
                min={0}
                max={3}
                step={1}
                className="w-full"
              />
              <View className="flex justify-between">
                <Text className="block text-xs text-gray-400">0秒</Text>
                <Text className="block text-xs text-gray-400">1.5秒</Text>
                <Text className="block text-xs text-gray-400">3秒</Text>
              </View>
              <Text className="block text-xs text-gray-500">
                同一个单词/字重复读之间的间隔时间
              </Text>
            </View>
          </CardContent>
        </Card>

        {/* 乱序播放 */}
        <Card className="shadow-sm">
          <CardContent className="p-4">
            <View className="flex items-center justify-between">
              <View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  乱序播放
                </Text>
                <Text className="block text-xs text-gray-500">
                  随机打乱听写顺序
                </Text>
              </View>
              <Switch
                checked={getCurrentSettings().isShuffled}
                onCheckedChange={(checked) => updateCurrentSetting('isShuffled', checked)}
              />
            </View>
          </CardContent>
        </Card>

        {/* 操作按钮 */}
        <View className="flex gap-3">
          <Button
            variant="outline"
            className="flex-1 h-12"
            onClick={resetSettings}
          >
            <RotateCcw size={18} color="#999" />
            <Text className="block text-sm text-gray-600 ml-2">重置</Text>
          </Button>
          <Button
            className="flex-1 h-12 bg-blue-500 hover:bg-blue-600"
            onClick={saveSettings}
          >
            <Save size={18} color="white" />
            <Text className="block text-sm text-white ml-2">保存设置</Text>
          </Button>
        </View>
      </View>
    </View>
  )
}
