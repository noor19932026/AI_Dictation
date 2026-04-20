import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { RadioGroup } from '@/components/ui/radio-group'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { ChevronRight, Lock } from 'lucide-react-taro'

export default function ChineseSelect() {
  // 年级选择
  const [selectedGrade, setSelectedGrade] = useState('1')
  // 学期选择
  const [selectedSemester, setSelectedSemester] = useState('up')
  // 单元选择
  const [selectedUnit, setSelectedUnit] = useState('1')
  // 字词类型
  const [wordType, setWordType] = useState('type2')

  // 年级列表
  const grades = [
    { value: '1', label: '一年级' },
    { value: '2', label: '二年级' },
    { value: '3', label: '三年级' },
    { value: '4', label: '四年级' },
    { value: '5', label: '五年级' },
    { value: '6', label: '六年级' }
  ]

  // 单元列表
  const units = Array.from({ length: 8 }, (_, i) => ({
    value: String(i + 1),
    label: `第${i + 1}单元`
  }))

  // 开始听写
  const startDictation = () => {
    if (wordType === 'type1') {
      Taro.showToast({
        title: '一类字听写需要会员',
        icon: 'none'
      })
      return
    }

    // 跳转到听写播放页
    Taro.navigateTo({
      url: `/pages/dictation-play/index?subject=chinese&grade=${selectedGrade}&semester=${selectedSemester}&unit=${selectedUnit}&type=${wordType}`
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
            <View className="grid grid-cols-3 gap-3">
              {grades.map((grade) => (
                <View key={grade.value} className="flex items-center space-x-2">
                  <View className={`w-24 h-10 rounded-lg flex items-center justify-center cursor-pointer ${selectedGrade === grade.value ? 'bg-blue-500' : 'bg-gray-100'}`} onClick={() => setSelectedGrade(grade.value)}>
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

      {/* 学期选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择学期</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedSemester} onValueChange={setSelectedSemester}>
            <TabsList className="w-full">
              <TabsTrigger value="up" className="flex-1">上册</TabsTrigger>
              <TabsTrigger value="down" className="flex-1">下册</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* 单元选择 */}
      <Card className="mb-4">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择单元</CardTitle>
        </CardHeader>
        <CardContent>
          <View className="grid grid-cols-4 gap-2">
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

      {/* 字词类型选择 */}
      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">选择字词类型</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <View
            className={`p-4 rounded-xl border-2 cursor-pointer flex justify-between items-center ${wordType === 'type2' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            onClick={() => setWordType('type2')}
          >
            <View>
              <Text className="block text-sm font-medium text-gray-900 mb-1">
                二类字（识字表）
              </Text>
              <Text className="block text-xs text-gray-500">
                要求会认读，共{selectedUnit}0个词
              </Text>
            </View>
            <View className="bg-green-100 px-2 py-1 rounded">
              <Text className="block text-xs text-green-600">免费</Text>
            </View>
          </View>

          <View
            className={`p-4 rounded-xl border-2 cursor-pointer flex justify-between items-center ${wordType === 'type1' ? 'border-blue-500 bg-blue-50' : 'border-gray-200'}`}
            onClick={() => setWordType('type1')}
          >
            <View className="flex items-center gap-2">
              <View>
                <Text className="block text-sm font-medium text-gray-900 mb-1">
                  一类字（写字表）
                </Text>
                <Text className="block text-xs text-gray-500">
                  要求会写，共{selectedUnit}5个词
                </Text>
              </View>
              <Lock size={16} color="#F56C6C" />
            </View>
            <View className="bg-orange-100 px-2 py-1 rounded">
              <Text className="block text-xs text-orange-600">会员</Text>
            </View>
          </View>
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
