import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState, useEffect } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { BookOpen, Calendar, SlidersHorizontal, List, LayoutGrid } from 'lucide-react-taro'

interface MyWord {
  word: string
  pinyin?: string
  phonetic?: string
  translation?: string
  subject: 'chinese' | 'english'
  grade: string
  semester: 'up' | 'down'
  version: string
  unit: string
  createdAt: string
  type?: string
  accent?: string
  historyId: string  // 关联的听写历史记录 ID
}

interface HistoryGroup {
  historyId: string
  words: MyWord[]
  subject: 'chinese' | 'english'
  grade: string
  semester: 'up' | 'down'
  version: string
  unit: string
  createdAt: string
  wordCount: number
}

export default function MyWordsPage() {
  const [words, setWords] = useState<MyWord[]>([])
  const [filteredWords, setFilteredWords] = useState<MyWord[]>([])
  const [selectedTab, setSelectedTab] = useState<'all' | 'chinese' | 'english'>('all')
  const [displayMode, setDisplayMode] = useState<'word' | 'history'>('word')  // 展示方式：单词卡片/听写记录
  const [showFilters, setShowFilters] = useState(false)

  // 筛选条件
  const [filterGrade, setFilterGrade] = useState('all')
  const [filterSemester, setFilterSemester] = useState('all')
  const [filterVersion, setFilterVersion] = useState('all')
  const [filterUnit, setFilterUnit] = useState('all')
  const [filterDate, setFilterDate] = useState('all')

  // 统计数据
  const [stats, setStats] = useState({
    total: 0,
    chinese: 0,
    english: 0
  })

  // 年级选项
  const gradeOptions = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12']

  // 学期选项
  const semesterOptions = [
    { value: 'up', label: '上册' },
    { value: 'down', label: '下册' }
  ]

  // 教材版本选项
  const versionOptions = [
    { value: 'pep', label: '人教版' },
    { value: 'sujiao', label: '苏教版' },
    { value: 'beishi', label: '北师版' }
  ]

  // 日期选项
  const dateOptions = [
    { value: 'all', label: '全部时间' },
    { value: 'today', label: '今天' },
    { value: 'week', label: '近一周' },
    { value: 'month', label: '近一个月' }
  ]

  // 页面加载时读取单词
  useEffect(() => {
    loadWords()
  }, [])

  // 加载单词
  const loadWords = () => {
    try {
      const myWords: MyWord[] = Taro.getStorageSync('myWords') || []
      console.log('我的单词数据:', myWords)
      setWords(myWords)
      setFilteredWords(myWords)
      calculateStats(myWords)
    } catch (error) {
      console.error('读取我的单词失败:', error)
    }
  }

  // 计算统计数据
  const calculateStats = (wordList: MyWord[]) => {
    const total = wordList.length
    const chinese = wordList.filter(w => w.subject === 'chinese').length
    const english = wordList.filter(w => w.subject === 'english').length

    setStats({ total, chinese, english })
  }

  // 按听写记录分组（用于听写记录展示方式）
  const groupByHistory = (wordList: MyWord[]): HistoryGroup[] => {
    const groups = new Map<string, MyWord[]>()

    wordList.forEach(word => {
      const historyId = word.historyId
      if (!groups.has(historyId)) {
        groups.set(historyId, [])
      }
      groups.get(historyId)!.push(word)
    })

    // 转换为数组，并按创建时间倒序排列
    const groupedArray = Array.from(groups.entries()).map(([historyId, groupWords]) => ({
      historyId,
      words: groupWords,
      // 使用该组中第一个单词的信息（所有同组单词的这些信息应该相同）
      subject: groupWords[0].subject,
      grade: groupWords[0].grade,
      semester: groupWords[0].semester,
      version: groupWords[0].version,
      unit: groupWords[0].unit,
      createdAt: groupWords[0].createdAt,
      // 获取词数
      wordCount: groupWords.length
    }))

    // 按创建时间倒序排序
    groupedArray.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    return groupedArray
  }

  // 应用筛选
  useEffect(() => {
    applyFilters()
  }, [selectedTab, filterGrade, filterSemester, filterVersion, filterUnit, filterDate, displayMode, words])

  // 应用筛选条件
  const applyFilters = () => {
    let result = [...words]

    // 根据科目筛选
    if (selectedTab !== 'all') {
      result = result.filter(w => w.subject === selectedTab)
    }

    // 根据年级筛选
    if (filterGrade !== 'all') {
      result = result.filter(w => w.grade === filterGrade)
    }

    // 根据学期筛选
    if (filterSemester !== 'all') {
      result = result.filter(w => w.semester === filterSemester as 'up' | 'down')
    }

    // 根据教材筛选
    if (filterVersion !== 'all') {
      result = result.filter(w => w.version === filterVersion)
    }

    // 根据单元筛选
    if (filterUnit !== 'all') {
      result = result.filter(w => w.unit === filterUnit)
    }

    // 根据日期筛选
    if (filterDate !== 'all') {
      const now = new Date()
      const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate())

      result = result.filter(w => {
        const wordDate = new Date(w.createdAt)
        if (filterDate === 'today') {
          return wordDate >= todayStart
        } else if (filterDate === 'week') {
          const weekStart = new Date(todayStart.getTime() - 7 * 24 * 60 * 60 * 1000)
          return wordDate >= weekStart
        } else if (filterDate === 'month') {
          const monthStart = new Date(todayStart.getTime() - 30 * 24 * 60 * 60 * 1000)
          return wordDate >= monthStart
        }
        return true
      })
    }

    // 按创建时间倒序排序
    result.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())

    setFilteredWords(result)
    calculateStats(result)
  }

  // 格式化时间
  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const year = date.getFullYear()
    const month = (date.getMonth() + 1).toString().padStart(2, '0')
    const day = date.getDate().toString().padStart(2, '0')
    const hour = date.getHours().toString().padStart(2, '0')
    const minute = date.getMinutes().toString().padStart(2, '0')
    return `${year}-${month}-${day} ${hour}:${minute}`
  }

  // 格式化单元信息
  const formatUnit = (unit: string) => {
    if (unit === 'custom') {
      return '自选'
    }
    if (unit.includes(',')) {
      return `${unit}单元`
    }
    return `第${unit}单元`
  }

  // 格式化教材版本
  const formatVersion = (version: string) => {
    if (version === 'custom') {
      return '自选'
    }
    const versionMap: Record<string, string> = {
      'pep': '人教版',
      'sujiao': '苏教版',
      'beishi': '北师版'
    }
    return versionMap[version] || version
  }

  // 格式化年级
  const formatGrade = (grade: string) => {
    if (grade === 'custom') {
      return '自选'
    }
    return `${grade}年级`
  }

  // 获取类型名称
  const getTypeName = (type?: string) => {
    return type === 'type1' ? '写字表' : type === 'type2' ? '识字表' : ''
  }

  // 获取口音名称
  const getAccentName = (accent?: string) => {
    return accent === 'us' ? '美式' : accent === 'uk' ? '英式' : ''
  }

  // 重置筛选
  const resetFilters = () => {
    setFilterGrade('all')
    setFilterSemester('all')
    setFilterVersion('all')
    setFilterUnit('all')
    setFilterDate('all')
    setSelectedTab('all')
  }

  // 获取单元选项（基于当前筛选结果）
  const getUnitOptions = () => {
    const units = new Set<string>()
    words.forEach(w => {
      if (filterGrade === 'all' || w.grade === filterGrade) {
        units.add(w.unit)
      }
    })
    return Array.from(units).sort()
  }

  return (
    <View className="min-h-screen bg-gray-50">
      {/* 标题栏 */}
      <View className="bg-white border-b border-gray-200 px-4 py-4">
        <View className="flex items-center gap-2">
          <BookOpen size={24} color="#4A90D9" />
          <Text className="text-lg font-bold text-gray-900">我的单词</Text>
        </View>
        <Text className="text-sm text-gray-500 mt-1">
          记录你学习过的所有单词
        </Text>
      </View>

      {/* 统计卡片 */}
      <Card className="m-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex justify-around">
            <View className="text-center">
              <Text className="block text-2xl font-bold text-blue-500">
                {stats.total}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">总词数</Text>
            </View>
            <View className="text-center">
              <Text className="block text-2xl font-bold text-green-500">
                {stats.chinese}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">语文</Text>
            </View>
            <View className="text-center">
              <Text className="block text-2xl font-bold text-orange-500">
                {stats.english}
              </Text>
              <Text className="block text-xs text-gray-500 mt-1">英语</Text>
            </View>
          </View>
        </CardContent>
      </Card>

      {/* Tab 切换 */}
      <Card className="mx-4 mb-4 shadow-sm">
        <CardContent className="p-4">
          <Tabs value={selectedTab} onValueChange={(value: any) => setSelectedTab(value)}>
            <TabsList className="w-full grid grid-cols-3">
              <TabsTrigger value="all">
                <Text className="text-sm">全部</Text>
              </TabsTrigger>
              <TabsTrigger value="chinese">
                <Text className="text-sm">语文</Text>
              </TabsTrigger>
              <TabsTrigger value="english">
                <Text className="text-sm">英语</Text>
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </CardContent>
      </Card>

      {/* 展示方式切换 */}
      <Card className="mx-4 mb-4 shadow-sm">
        <CardContent className="p-4">
          <View className="flex justify-center">
            <ToggleGroup type="single" value={displayMode} onValueChange={(value: any) => value && setDisplayMode(value)}>
              <ToggleGroupItem value="word" className="flex-1">
                <LayoutGrid size={16} color="#666" />
                <Text className="block text-sm ml-2">单词卡片</Text>
              </ToggleGroupItem>
              <ToggleGroupItem value="history" className="flex-1">
                <List size={16} color="#666" />
                <Text className="block text-sm ml-2">听写记录</Text>
              </ToggleGroupItem>
            </ToggleGroup>
          </View>
        </CardContent>
      </Card>

      {/* 筛选按钮 */}
      <View className="px-4 mb-4">
        <Button
          variant="outline"
          className="w-full h-10"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={18} color="#666" />
          <Text className="block text-sm ml-2">
            {showFilters ? '收起筛选' : '展开筛选'}
          </Text>
        </Button>
      </View>

      {/* 筛选条件 */}
      {showFilters && (
        <Card className="mx-4 mb-4 shadow-sm">
          <CardContent className="p-4">
            {/* 年级 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">
                年级
              </Text>
              <Select value={filterGrade} onValueChange={setFilterGrade}>
                <SelectTrigger>
                  <SelectValue placeholder="选择年级" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部年级</SelectItem>
                  {gradeOptions.map(grade => (
                    <SelectItem key={grade} value={grade}>
                      {grade}年级
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>

            {/* 学期 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">
                学期
              </Text>
              <Select value={filterSemester} onValueChange={setFilterSemester}>
                <SelectTrigger>
                  <SelectValue placeholder="选择学期" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部学期</SelectItem>
                  {semesterOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>

            {/* 教材版本 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">
                教材版本
              </Text>
              <Select value={filterVersion} onValueChange={setFilterVersion}>
                <SelectTrigger>
                  <SelectValue placeholder="选择教材" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部教材</SelectItem>
                  {versionOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>

            {/* 单元 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">
                单元
              </Text>
              <Select value={filterUnit} onValueChange={setFilterUnit}>
                <SelectTrigger>
                  <SelectValue placeholder="选择单元" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部单元</SelectItem>
                  {getUnitOptions().map(unit => (
                    <SelectItem key={unit} value={unit}>
                      {formatUnit(unit)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>

            {/* 日期 */}
            <View className="mb-4">
              <Text className="block text-sm font-medium text-gray-900 mb-2">
                学习日期
              </Text>
              <Select value={filterDate} onValueChange={setFilterDate}>
                <SelectTrigger>
                  <SelectValue placeholder="选择日期" />
                </SelectTrigger>
                <SelectContent>
                  {dateOptions.map(option => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </View>

            {/* 重置按钮 */}
            <Button
              variant="outline"
              className="w-full h-10"
              onClick={resetFilters}
            >
              <Text className="block text-sm">重置筛选</Text>
            </Button>
          </CardContent>
        </Card>
      )}

      {/* 单词列表 */}
      {filteredWords.length === 0 ? (
        <Card className="mx-4 shadow-sm">
          <CardContent className="p-8 text-center">
            <Text className="block text-sm text-gray-500">
              {words.length === 0 ? '还没有学习过单词哦' : '没有符合筛选条件的单词'}
            </Text>
          </CardContent>
        </Card>
      ) : (
        <View className="px-4 pb-4">
          {displayMode === 'word' ? (
            // 单词卡片展示方式
            filteredWords.map((word, index) => (
              <Card key={index} className="mb-3 shadow-sm">
                <CardContent className="p-4">
                  <View className="flex items-start justify-between">
                    <View className="flex-1">
                      {/* 单词 */}
                      <Text className="block text-lg font-bold text-gray-900 mb-1">
                        {word.word}
                      </Text>

                      {/* 拼音/音标 */}
                      {word.subject === 'chinese' && word.pinyin && (
                        <Text className="block text-sm text-gray-500 mb-2">
                          {word.pinyin}
                        </Text>
                      )}
                      {word.subject === 'english' && word.phonetic && (
                        <Text className="block text-sm text-gray-500 mb-2">
                          {word.phonetic}
                        </Text>
                      )}

                      {/* 翻译（英语） */}
                      {word.subject === 'english' && word.translation && (
                        <Text className="block text-sm text-gray-600 mb-2">
                          {word.translation}
                        </Text>
                      )}

                      {/* 详细信息 */}
                      <View className="flex flex-wrap gap-2 mt-2">
                        {/* 科目 */}
                        <View className="bg-blue-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-blue-700">
                            {word.subject === 'chinese' ? '语文' : '英语'}
                          </Text>
                        </View>

                        {/* 年级 */}
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {formatGrade(word.grade)}
                          </Text>
                        </View>

                        {/* 学期 */}
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {word.semester === 'up' ? '上册' : '下册'}
                          </Text>
                        </View>

                        {/* 教材 */}
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {formatVersion(word.version)}
                          </Text>
                        </View>

                        {/* 单元 */}
                        <View className="bg-gray-100 rounded-full px-2 py-1">
                          <Text className="block text-xs text-gray-600">
                            {formatUnit(word.unit)}
                          </Text>
                        </View>

                        {/* 类型（语文） */}
                        {word.subject === 'chinese' && word.type && (
                          <View className="bg-green-100 rounded-full px-2 py-1">
                            <Text className="block text-xs text-green-700">
                              {getTypeName(word.type)}
                            </Text>
                          </View>
                        )}

                        {/* 口音（英语） */}
                        {word.subject === 'english' && word.accent && (
                          <View className="bg-orange-100 rounded-full px-2 py-1">
                            <Text className="block text-xs text-orange-700">
                              {getAccentName(word.accent)}
                            </Text>
                          </View>
                        )}
                      </View>

                      {/* 学习时间 */}
                      <View className="flex items-center gap-1 mt-3">
                        <Calendar size={14} color="#999" />
                        <Text className="block text-xs text-gray-400">
                          {formatDate(word.createdAt)}
                        </Text>
                      </View>
                    </View>
                  </View>
                </CardContent>
              </Card>
            ))
          ) : (
            // 听写记录展示方式
            groupByHistory(filteredWords).map((group, index) => (
              <Card key={index} className="mb-4 shadow-sm">
                {/* 卡片顶部：年级、学期、教材、单元 */}
                <View className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                  <View className="flex flex-wrap gap-2">
                    <View className="bg-blue-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-blue-700">
                        {group.subject === 'chinese' ? '语文' : '英语'}
                      </Text>
                    </View>
                    <View className="bg-gray-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-gray-600">
                        {formatGrade(group.grade)}
                      </Text>
                    </View>
                    <View className="bg-gray-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-gray-600">
                        {group.semester === 'up' ? '上册' : '下册'}
                      </Text>
                    </View>
                    <View className="bg-gray-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-gray-600">
                        {formatVersion(group.version)}
                      </Text>
                    </View>
                    <View className="bg-gray-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-gray-600">
                        {formatUnit(group.unit)}
                      </Text>
                    </View>
                    <View className="bg-green-100 rounded-full px-2 py-1">
                      <Text className="block text-xs text-green-700">
                        {group.wordCount}词
                      </Text>
                    </View>
                  </View>
                </View>

                {/* 卡片内容：单词列表 */}
                <CardContent className="p-4">
                  <View className="flex flex-wrap gap-2">
                    {group.words.map((word, wordIndex) => (
                      <View key={wordIndex} className="bg-gray-100 rounded-lg px-3 py-2">
                        <Text className="block text-sm font-medium text-gray-900">
                          {word.word}
                        </Text>
                        {word.subject === 'chinese' && word.pinyin && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {word.pinyin}
                          </Text>
                        )}
                        {word.subject === 'english' && word.phonetic && (
                          <Text className="block text-xs text-gray-500 mt-1">
                            {word.phonetic}
                          </Text>
                        )}
                      </View>
                    ))}
                  </View>
                </CardContent>

                {/* 卡片底部：时间 */}
                <View className="bg-gray-50 px-4 py-2 border-t border-gray-200">
                  <View className="flex items-center gap-1">
                    <Calendar size={12} color="#999" />
                    <Text className="block text-xs text-gray-400">
                      {formatDate(group.createdAt)}
                    </Text>
                  </View>
                </View>
              </Card>
            ))
          )}
        </View>
      )}
    </View>
  )
}
