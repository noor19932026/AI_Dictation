import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { RadioGroup } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { ChevronRight, Check } from 'lucide-react-taro'

export default function EnglishSelect() {
  // 年级选择（多选）
  const [selectedGrades, setSelectedGrades] = useState<string[]>(['3'])
  // 学期选择
  const [selectedSemester, setSelectedSemester] = useState('up')
  // 教材版本选择
  const [selectedVersion, setSelectedVersion] = useState('pep')
  // 单元选择（多选）
  const [selectedUnits, setSelectedUnits] = useState<string[]>(['1'])
  // 发音选择
  const [selectedAccent, setSelectedAccent] = useState('us')
  // 听写个数
  const [wordCount, setWordCount] = useState([10])
  // 自选模式
  const [isCustomMode, setIsCustomMode] = useState(false)

  // 年级列表（英语从三年级开始，覆盖到高三）
  const grades = [
    { value: '3', label: '三年级' },
    { value: '4', label: '四年级' },
    { value: '5', label: '五年级' },
    { value: '6', label: '六年级' },
    { value: '7', label: '初一' },
    { value: '8', label: '初二' },
    { value: '9', label: '初三' },
    { value: '10', label: '高一' },
    { value: '11', label: '高二' },
    { value: '12', label: '高三' }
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

  // 切换年级选择
  const toggleGrade = (gradeValue: string) => {
    setSelectedGrades(prev => {
      if (prev.includes(gradeValue)) {
        // 如果已经选中，且是最后一个，则不允许取消选择
        if (prev.length === 1) {
          Taro.showToast({
            title: '至少选择一个年级',
            icon: 'none'
          })
          return prev
        }
        return prev.filter(v => v !== gradeValue)
      } else {
        return [...prev, gradeValue]
      }
    })
  }

  // 切换单元选择
  const toggleUnit = (unitValue: string) => {
    setSelectedUnits(prev => {
      if (prev.includes(unitValue)) {
        // 如果已经选中，且是最后一个，则不允许取消选择
        if (prev.length === 1) {
          Taro.showToast({
            title: '至少选择一个单元',
            icon: 'none'
          })
          return prev
        }
        return prev.filter(v => v !== unitValue)
      } else {
        return [...prev, unitValue]
      }
    })
  }

  // 开始听写
  const startDictation = () => {
    // 构建年级参数（多个年级用逗号分隔）
    const gradesParam = selectedGrades.sort().join(',')
    // 构建单元参数（多个单元用逗号分隔）
    const unitsParam = selectedUnits.sort().join(',')

    if (isCustomMode) {
      // 自选模式：跳转到词单选择页面
      Taro.navigateTo({
        url: `/pages/word-select/index?subject=english&grade=${gradesParam}&semester=${selectedSemester}&version=${selectedVersion}&units=${unitsParam}&type=type1&accent=${selectedAccent}`
      })
    } else {
      // 随机模式：跳转到听写播放页
      Taro.navigateTo({
        url: `/pages/dictation-play/index?subject=english&grade=${gradesParam}&semester=${selectedSemester}&version=${selectedVersion}&units=${unitsParam}&type=type1&accent=${selectedAccent}&count=${wordCount[0]}`
      })
    }
  }

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      {/* 年级选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择年级（可多选）</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="grid grid-cols-2 gap-3">
            {grades.map((grade) => {
              const isSelected = selectedGrades.includes(grade.value)
              return (
                <View
                  key={grade.value}
                  className={`w-full h-10 rounded-lg flex items-center justify-center cursor-pointer relative ${isSelected ? 'bg-blue-500' : 'bg-gray-100'}`}
                  onClick={() => toggleGrade(grade.value)}
                >
                  <Text className={`text-sm ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                    {grade.label}
                  </Text>
                  {isSelected && (
                    <View className="absolute top-0 right-0 w-3 h-3">
                      <Check size={12} color="white" />
                    </View>
                  )}
                </View>
              )
            })}
          </View>
          <View className="mt-2">
            <Text className="block text-xs text-gray-500">
              已选择 {selectedGrades.length} 个年级
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 学期选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择学期</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedSemester} onValueChange={setSelectedSemester}>
            <TabsList className="w-full grid grid-cols-2">
              <TabsTrigger value="up">
                <Text className="text-sm">上册</Text>
              </TabsTrigger>
              <TabsTrigger value="down">
                <Text className="text-sm">下册</Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>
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
          <CardTitle className="text-base">选择单元（可多选）</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="grid grid-cols-3 gap-2">
            {units.map((unit) => {
              const isSelected = selectedUnits.includes(unit.value)
              return (
                <View
                  key={unit.value}
                  className={`h-10 rounded-lg flex items-center justify-center cursor-pointer relative ${isSelected ? 'bg-blue-500' : 'bg-gray-100'}`}
                  onClick={() => toggleUnit(unit.value)}
                >
                  <Text className={`text-xs ${isSelected ? 'text-white' : 'text-gray-700'}`}>
                    {unit.label}
                  </Text>
                  {isSelected && (
                    <View className="absolute top-0 right-0 w-3 h-3">
                      <Check size={12} color="white" />
                    </View>
                  )}
                </View>
              )
            })}
          </View>
          <View className="mt-2">
            <Text className="block text-xs text-gray-500">
              已选择 {selectedUnits.length} 个单元
            </Text>
          </View>
        </CardContent>
      </Card>

      {/* 自选词单 */}
      <Card className="mb-4">
        <CardContent className="p-4">
          <View className="flex items-center justify-between">
            <View>
              <Text className="block text-sm font-medium text-gray-900 mb-1">
                自选词单
              </Text>
              <Text className="block text-xs text-gray-500">
                开启后可自主选择要听写的单词
              </Text>
            </View>
            <Checkbox
              checked={isCustomMode}
              onCheckedChange={setIsCustomMode}
            />
          </View>
        </CardContent>
      </Card>

      {/* 听写个数选择（仅随机模式显示） */}
      {!isCustomMode && (
        <Card className="mb-4">
          <CardHeader className="pb-3">
            <CardTitle className="text-base">选择听写个数</CardTitle>
          </CardHeader>
          <CardContent>
            <View className="space-y-4">
              <View className="flex justify-between items-center">
                <Text className="block text-sm text-gray-600">听写个数</Text>
                <Text className="block text-lg font-bold text-blue-500">
                  {wordCount[0]}个
                </Text>
              </View>
              <Slider
                value={wordCount}
                onValueChange={setWordCount}
                min={5}
                max={50}
                step={5}
                className="w-full"
              />
              <View className="flex justify-between">
                <Text className="block text-xs text-gray-400">5个</Text>
                <Text className="block text-xs text-gray-400">25个</Text>
                <Text className="block text-xs text-gray-400">50个</Text>
              </View>
              <Text className="block text-xs text-gray-500">
                将从所选单元的词表中随机抽取 {wordCount[0]} 个单词进行听写
              </Text>
            </View>
          </CardContent>
        </Card>
      )}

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
