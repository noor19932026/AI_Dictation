import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RadioGroup } from '@/components/ui/radio-group'
import { ChevronRight } from 'lucide-react-taro'

export default function EnglishSelect() {
  // 年级选择
  const [selectedGrade, setSelectedGrade] = useState('3')
  // 教材版本选择
  const [selectedVersion, setSelectedVersion] = useState('pep')
  // 单元选择
  const [selectedUnit, setSelectedUnit] = useState('1')
  // 发音选择
  const [selectedAccent, setSelectedAccent] = useState('us')

  // 年级列表（英语从三年级开始）
  const grades = [
    { value: '3', label: '三年级' },
    { value: '4', label: '四年级' },
    { value: '5', label: '五年级' },
    { value: '6', label: '六年级' }
  ]

  // 教材版本列表
  const versions = [
    { value: 'pep', label: '人教PEP' },
    { value: 'waiyan', label: '外研版' },
    { value: 'bnu', label: '北师大版' },
    { value: 'yilin', label: '译林版' }
  ]

  // 单元列表
  const units = Array.from({ length: 6 }, (_, i) => ({
    value: String(i + 1),
    label: `Unit ${i + 1}`
  }))

  // 开始听写
  const startDictation = () => {
    // 跳转到听写播放页
    Taro.navigateTo({
      url: `/pages/dictation-play/index?subject=english&grade=${selectedGrade}&semester=up&version=${selectedVersion}&unit=${selectedUnit}&type=type1&accent=${selectedAccent}`
    })
  }

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      {/* 年级选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择年级</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={selectedGrade} onValueChange={setSelectedGrade}>
            <View className="grid grid-cols-2 gap-3">
              {grades.map((grade) => (
                <View key={grade.value}>
                  <View className={`w-full h-10 rounded-lg flex items-center justify-center cursor-pointer ${selectedGrade === grade.value ? 'bg-blue-500' : 'bg-gray-100'}`} onClick={() => setSelectedGrade(grade.value)}>
                    <Text className={`text-sm ${selectedGrade === grade.value ? 'text-white' : 'text-gray-700'}`}>
                      {grade.label}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* 教材版本选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择教材版本</CardTitle>
        </CardHeader>
        <CardContent>
          <RadioGroup value={selectedVersion} onValueChange={setSelectedVersion}>
            <View className="grid grid-cols-2 gap-3">
              {versions.map((version) => (
                <View key={version.value}>
                  <View className={`w-full h-10 rounded-lg flex items-center justify-center cursor-pointer ${selectedVersion === version.value ? 'bg-blue-500' : 'bg-gray-100'}`} onClick={() => setSelectedVersion(version.value)}>
                    <Text className={`text-xs ${selectedVersion === version.value ? 'text-white' : 'text-gray-700'}`}>
                      {version.label}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* 单元选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择单元</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="grid grid-cols-3 gap-2">
            {units.map((unit) => (
              <View
                key={unit.value}
                className={`h-10 rounded-lg flex items-center justify-center cursor-pointer ${selectedUnit === unit.value ? 'bg-blue-500' : 'bg-gray-100'}`}
                onClick={() => setSelectedUnit(unit.value)}
              >
                <Text className={`text-xs ${selectedUnit === unit.value ? 'text-white' : 'text-gray-700'}`}>
                  {unit.label}
                </Text>
              </View>
            ))}
          </View>
        </CardContent>
      </Card>

      {/* 发音选择 */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择发音</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedAccent} onValueChange={setSelectedAccent}>
            <TabsList className="w-full">
              <TabsTrigger value="us" className="flex-1">美式发音 (US)</TabsTrigger>
              <TabsTrigger value="uk" className="flex-1">英式发音 (UK)</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* 开始听写按钮 */}
      <Button
        className="w-full h-12 text-base"
        onClick={startDictation}
      >
        <View className="flex items-center gap-2">
          <Text className="block">开始听写</Text>
          <ChevronRight size={20} color="#4A90D9" />
        </View>
      </Button>
    </View>
  )
}
