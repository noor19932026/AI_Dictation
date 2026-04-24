import { View, Text } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useState, useEffect, useRef } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Play, Pause, RotateCcw, SkipForward, Volume2, Settings } from 'lucide-react-taro'
import { Network } from '@/network'

export default function DictationPlay() {
  const router = useRouter()
  // 播放状态
  const [isPlaying, setIsPlaying] = useState(false)
  const [currentWordIndex, setCurrentWordIndex] = useState(0)
  const [progress, setProgress] = useState(0)

  // Mock 词语列表（初始空，从后端获取）
  const [words, setWords] = useState<Array<{ word: string; pinyin?: string; phonetic?: string; translation?: string }>>([])
  const [loading, setLoading] = useState(true)

  // 听写设置
  const [autoPlay, setAutoPlay] = useState(true) // 自动播放
  const [repeatCount, setRepeatCount] = useState(2) // 每个词重复次数（默认2次）
  const [playInterval, setPlayInterval] = useState(3) // 词语间隔（秒）
  const [repeatInterval, setRepeatInterval] = useState(1) // 重复间隔（秒）
  const [playbackRate, setPlaybackRate] = useState(1.0) // 播放速率（默认1.0x）
  const [currentRepeat, setCurrentRepeat] = useState(0) // 当前重复次数
  const [hasAutoStarted, setHasAutoStarted] = useState(false) // 是否已经自动开始播放

  // 预加载状态
  const [isPreloading, setIsPreloading] = useState(false) // 是否正在预加载
  const [preloadProgress, setPreloadProgress] = useState(0) // 预加载进度

  // 使用 ref 来跟踪当前播放状态，避免闭包问题
  const playbackStateRef = useRef({
    currentRepeat: 0,
    repeatCount: 2,
    autoPlay: true,
    currentWordIndex: 0,
    wordsLength: 0,
    repeatInterval: 1
  })

  // 获取当前科目
  const currentSubject = router.params?.subject || 'chinese'

  // 从本地存储加载听写设置
  useEffect(() => {
    const savedSettings = Taro.getStorageSync('dictationSettings')
    if (savedSettings) {
      console.log('读取听写设置:', savedSettings, '当前科目:', currentSubject)

      // 根据当前科目读取对应的设置
      const subjectSettings = currentSubject === 'chinese' ? savedSettings.chinese : savedSettings.english
      if (subjectSettings) {
        setRepeatCount(subjectSettings.repeatCount || 2)
        setPlayInterval(subjectSettings.intervalTime || 3)
        setRepeatInterval(subjectSettings.repeatInterval || 1)
        setPlaybackRate(subjectSettings.playbackRate || 1.0)
        playbackStateRef.current.repeatCount = subjectSettings.repeatCount || 2
        playbackStateRef.current.repeatInterval = subjectSettings.repeatInterval || 1
      }
    }
    // autoPlay 默认为 true，不从存储读取
  }, [currentSubject])

  // 获取当前词语
  const currentWord = words[currentWordIndex]

  // 音频播放器实例
  const audioContextRef = useRef<Taro.InnerAudioContext | null>(null)
  const progressTimerRef = useRef<NodeJS.Timeout | null>(null)
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null)

  // 所有定时器的 ID（用于页面卸载时清理）
  const allTimersRef = useRef<NodeJS.Timeout[]>([])

  // 添加定时器到清理列表
  const addTimer = (timer: NodeJS.Timeout) => {
    allTimersRef.current.push(timer)
    return timer
  }

  // 清理所有定时器
  const clearAllTimers = () => {
    allTimersRef.current.forEach(timer => clearTimeout(timer))
    allTimersRef.current = []
  }

  // 预加载音频缓存
  const preloadedAudioRef = useRef<{ [key: number]: string }>({})
  const isPreloadingRef = useRef<{ [key: number]: boolean }>({})

  // 预加载所有音频
  const preloadAllAudios = async () => {
    if (words.length === 0) return

    console.log('开始预加载所有音频，共', words.length, '个词')
    setIsPreloading(true)
    setPreloadProgress(0)

    const total = words.length
    let loadedCount = 0

    // 清空之前的缓存
    preloadedAudioRef.current = {}
    isPreloadingRef.current = {}

    try {
      // 并发预加载所有音频
      const promises = words.map(async (word, index) => {
        try {
          console.log(`预加载第 ${index + 1}/${total} 个词: ${word.word}`)
          const response = await Network.request({
            url: '/api/tts/generate',
            method: 'POST',
            data: {
              text: word.word
            }
          })

          if (response.data?.data?.audioUri) {
            preloadedAudioRef.current[index] = response.data.data.audioUri
            console.log(`预加载成功: ${word.word}`)
          }

          loadedCount++
          setPreloadProgress(Math.floor((loadedCount / total) * 100))
        } catch (error) {
          console.error(`预加载失败: ${word.word}`, error)
          loadedCount++
          setPreloadProgress(Math.floor((loadedCount / total) * 100))
        }
      })

      await Promise.all(promises)
      console.log('所有音频预加载完成')
    } catch (error) {
      console.error('预加载音频失败:', error)
      Taro.showToast({
        title: '音频预加载失败',
        icon: 'none'
      })
    } finally {
      setIsPreloading(false)
    }
  }

  // 清理音频播放器和定时器
  useEffect(() => {
    return () => {
      console.log('页面卸载，清理音频和定时器')

      // 停止并销毁音频播放器
      if (audioContextRef.current) {
        audioContextRef.current.stop()
        audioContextRef.current.destroy()
        audioContextRef.current = null
      }

      // 清除进度定时器
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current)
        progressTimerRef.current = null
      }

      // 清除自动播放定时器
      if (autoPlayTimerRef.current) {
        clearTimeout(autoPlayTimerRef.current)
        autoPlayTimerRef.current = null
      }

      // 清除所有其他定时器
      clearAllTimers()
    }
  }, [])

  // 预加载下一个词的音频
  const preloadNextAudio = async (currentIndex: number) => {
    const nextIndex = currentIndex + 1
    const nextWord = words[nextIndex]

    // 检查是否还有下一个词
    if (!nextWord) return

    // 检查是否已经预加载或正在预加载
    if (preloadedAudioRef.current[nextIndex] || isPreloadingRef.current[nextIndex]) {
      return
    }

    console.log('预加载下一个词的音频:', nextWord.word, `索引: ${nextIndex}`)
    isPreloadingRef.current[nextIndex] = true

    try {
      const response = await Network.request({
        url: '/api/tts/generate',
        method: 'POST',
        data: {
          text: nextWord.word
        }
      })

      if (response.data?.data?.audioUri) {
        preloadedAudioRef.current[nextIndex] = response.data.data.audioUri
        console.log('预加载成功:', nextWord.word)
      }
    } catch (error) {
      console.error('预加载音频失败:', error)
    } finally {
      isPreloadingRef.current[nextIndex] = false
    }
  }

  // 听写完成后跳转到结果页面
  const handleDictationComplete = () => {
    if (router.params?.mode === 'custom') {
      // 自定义听写模式（包括错词听写和自选词听写）
      const isCustomWord = router.params?.source === 'custom'
      const isErrorWord = router.params?.source === 'error'

      console.log('自定义听写完成:', {
        isCustomWord,
        isErrorWord,
        currentSubject,
        words
      })

      // 给每个词添加 subject 字段
      const wordsWithSubject = words.map(word => ({
        ...word,
        subject: currentSubject
      }))

      // 保存词单到本地存储
      Taro.setStorageSync('dictationResultWords', wordsWithSubject)
      console.log('保存自定义听写词单:', wordsWithSubject)

      // 跳转到听写结果页面
      Taro.redirectTo({
        url: `/pages/dictation-result/index?subject=${currentSubject}&mode=custom&source=${router.params?.source || 'custom'}`
      })
    } else {
      // 普通听写模式，跳转到结果页面
      console.log('跳转到听写结果页面，词单:', words)

      // 使用本地存储传递词单数据（避免 URL 长度限制）
      // 给每个词添加 subject 字段，确保错词保存时分类正确
      const wordsWithSubject = words.map(word => ({
        ...word,
        subject: currentSubject
      }))
      Taro.setStorageSync('dictationResultWords', wordsWithSubject)
      console.log('保存词单（带subject）:', wordsWithSubject)

      // 延迟跳转，让用户知道播放完成
      addTimer(setTimeout(() => {
        Taro.redirectTo({
          url: `/pages/dictation-result/index?subject=${router.params?.subject || 'chinese'}`
        })
      }, 1000))
    }
  }

  // 播放音频（TTS）
  const playWord = async () => {
    const currentIndex = playbackStateRef.current.currentWordIndex
    const wordToPlay = words[currentIndex]
    if (!wordToPlay) return

    try {
      setIsPlaying(true)
      console.log('开始播放词语:', wordToPlay.word, `索引: ${currentIndex}`)

      // 检查是否有预加载的音频
      let audioUri = preloadedAudioRef.current[currentIndex]

      if (audioUri) {
        console.log('使用预加载的音频')
      } else {
        // 调用后端 TTS 接口获取音频
        const response = await Network.request({
          url: '/api/tts/generate',
          method: 'POST',
          data: {
            text: wordToPlay.word
          }
        })

        console.log('TTS 接口响应:', response)

        if (!response.data || !response.data.data || !response.data.data.audioUri) {
          throw new Error('未获取到音频 URL')
        }

        audioUri = response.data.data.audioUri
      }

      // 创建音频播放器
      if (audioContextRef.current) {
        audioContextRef.current.destroy()
      }

      const audio = Taro.createInnerAudioContext()
      audio.src = audioUri
      audio.playbackRate = playbackRate // 设置播放速率

      // 播放开始
      audio.onCanplay(() => {
        console.log('音频可以播放，开始播放')
        audio.play()
        // 预加载下一个词的音频
        preloadNextAudio(currentIndex)
      })

      // 播放进度更新
      audio.onTimeUpdate(() => {
        if (audio.duration > 0) {
          const progressValue = (audio.currentTime / audio.duration) * 100
          setProgress(progressValue)
        }
      })

      // 播放完成
      audio.onEnded(() => {
        console.log('音频播放完成', `当前重复次数: ${playbackStateRef.current.currentRepeat}/${playbackStateRef.current.repeatCount}`)
        setIsPlaying(false)
        setProgress(100)
        if (progressTimerRef.current) {
          clearInterval(progressTimerRef.current)
        }

        // 检查是否需要重复播放
        if (playbackStateRef.current.currentRepeat < playbackStateRef.current.repeatCount - 1) {
          // 重复播放当前词
          console.log(`重复播放 (${playbackStateRef.current.currentRepeat + 1}/${playbackStateRef.current.repeatCount})`)
          playbackStateRef.current.currentRepeat = playbackStateRef.current.currentRepeat + 1
          setCurrentRepeat(playbackStateRef.current.currentRepeat) // 更新状态用于显示
          addTimer(setTimeout(() => {
            playWord()
          }, playbackStateRef.current.repeatInterval * 1000)) // 根据设置间隔后重复播放
        } else {
          // 当前词播放完成，检查是否自动播放下一个词
          if (playbackStateRef.current.autoPlay && playbackStateRef.current.currentWordIndex < playbackStateRef.current.wordsLength - 1) {
            console.log('自动播放下一个词')
            playbackStateRef.current.currentRepeat = 0 // 重置重复次数
            playbackStateRef.current.currentWordIndex = playbackStateRef.current.currentWordIndex + 1
            setCurrentRepeat(0)
            setCurrentWordIndex(prev => prev + 1)
            setProgress(0)
            addTimer(setTimeout(() => {
              playWord()
            }, playInterval * 1000)) // 根据设置间隔后播放下一个词
          } else {
            // 所有词播放完成
            console.log('听写完成')
            handleDictationComplete()
          }
        }
      })

      // 播放错误
      audio.onError((err) => {
        console.error('音频播放错误:', err)
        setIsPlaying(false)
        setProgress(0)
        Taro.showToast({
          title: '音频播放失败',
          icon: 'none'
        })
      })

      audioContextRef.current = audio

    } catch (error) {
      console.error('播放词语失败:', error)
      setIsPlaying(false)
      setProgress(0)
      Taro.showToast({
        title: '播放失败，请重试',
        icon: 'none'
      })
    }
  }

  // 暂停播放
  const pausePlay = () => {
    if (audioContextRef.current) {
      audioContextRef.current.pause()
      setIsPlaying(false)
      console.log('暂停播放')
    }
  }

  // 重播当前词语
  const replayWord = () => {
    // 清除所有定时器
    clearAllTimers()

    if (audioContextRef.current) {
      audioContextRef.current.stop()
      setProgress(0)
      playWord()
    } else {
      setProgress(0)
      playWord()
    }
  }

  // 跳过当前词语
  const skipWord = () => {
    // 停止当前播放的音频
    if (audioContextRef.current) {
      audioContextRef.current.stop()
      audioContextRef.current.destroy()
      audioContextRef.current = null
    }

    if (progressTimerRef.current) {
      clearInterval(progressTimerRef.current)
    }

    // 清除所有定时器
    clearAllTimers()

    if (currentWordIndex < words.length - 1) {
      setCurrentWordIndex(currentWordIndex + 1)
      setProgress(0)
      playbackStateRef.current.currentWordIndex = currentWordIndex + 1
      if (isPlaying) {
        playWord()
      }
    } else {
      // 听写完成
      handleDictationComplete()
    }
  }

  // 完成听写
  const finishDictation = () => {
    Taro.showModal({
      title: '确认完成',
      content: '确定要结束听写吗？',
      success: (res) => {
        if (res.confirm) {
          // 保存词单到本地存储，添加 subject 字段
          const wordsWithSubject = words.map(word => ({
            ...word,
            subject: currentSubject
          }))
          Taro.setStorageSync('dictationResultWords', wordsWithSubject)
          console.log('手动完成：保存词单（带subject）:', wordsWithSubject)

          // 跳转到结果页面，传递subject参数
          Taro.navigateTo({
            url: `/pages/dictation-result/index?subject=${currentSubject}`
          })
        }
      }
    })
  }

  // 跳转到设置页
  const goToSettings = () => {
    Taro.navigateTo({
      url: '/pages/settings/index'
    })
  }

  // 页面初始化时获取参数和词单
  useEffect(() => {
    const params = router.params || {}

    console.log('听写参数:', params)

    // 设置默认参数（支持多单元）
    const queryParams: any = {
      subject: params.subject || 'chinese',
      grade: params.grade || '1',
      semester: params.semester || 'up',
      type: params.type || 'type1',
      version: params.version || 'pep',
      accent: params.accent || 'us'
    }

    // 优先使用 units 参数（多单元），兼容旧的 unit 参数（单单元）
    if (params.units) {
      queryParams.units = params.units
    } else {
      queryParams.unit = params.unit || '1'
    }

    // 支持听写个数参数
    if (params.count) {
      queryParams.count = params.count
    }

    console.log('请求参数:', queryParams)

    // 从后端获取词单数据或使用自定义词单
    const fetchWords = async () => {
      try {
        setLoading(true)

        // 检查是否是自定义词单模式（如错词听写、自选词单）
        if (params.mode === 'custom') {
          // 优先从本地存储读取词单
          const storageWords = Taro.getStorageSync('dictationResultWords')
          if (storageWords) {
            console.log('使用本地存储的自定义词单:', storageWords)
            setWords(storageWords)
          } else if (params.words) {
            // 兼容 URL 参数传递（老版本）
            try {
              const customWords = JSON.parse(decodeURIComponent(params.words))
              console.log('使用 URL 参数的自定义词单:', customWords)
              setWords(customWords)
            } catch (error) {
              console.error('解析自定义词单失败:', error)
              Taro.showToast({
                title: '词单加载失败',
                icon: 'none'
              })
            }
          } else {
            console.error('自定义模式但未找到词单数据')
            Taro.showToast({
              title: '词单加载失败',
              icon: 'none'
            })
          }
        } else {
          // 从后端获取词单数据
          const response = await Network.request({
            url: '/api/dictation/words',
            method: 'GET',
            data: queryParams
          })

          console.log('词单接口响应:', response)

          if (response.data && response.data.data && Array.isArray(response.data.data)) {
            setWords(response.data.data)
            console.log('设置词单:', response.data.data)

            // 保存单元信息到本地存储（用于历史记录）
            const unitInfo = {
              grade: params.grade || '1',
              semester: params.semester || 'up',
              units: params.units || params.unit || '1'
            }
            Taro.setStorageSync('currentUnit', unitInfo)
          } else {
            console.error('词单数据格式错误:', response.data)
            Taro.showToast({
              title: '获取词单失败',
              icon: 'none'
            })
          }
        }
      } catch (error) {
        console.error('获取词单失败:', error)
        Taro.showToast({
          title: '获取词单失败',
          icon: 'none'
        })
      } finally {
        setLoading(false)
      }
    }

    fetchWords()
  }, [router])

  // 词单加载完成后，预加载所有音频
  useEffect(() => {
    if (!loading && words.length > 0 && autoPlay && !hasAutoStarted) {
      console.log('词单加载完成，开始预加载音频')
      setHasAutoStarted(true)
      preloadAllAudios()
    }
  }, [loading, words.length, autoPlay, hasAutoStarted])

  // 预加载完成后自动播放第一个词
  useEffect(() => {
    if (!isPreloading && hasAutoStarted && words.length > 0 && autoPlay) {
      console.log('音频预加载完成，自动开始播放')
      addTimer(setTimeout(() => {
        playWord()
      }, 500)) // 延迟0.5秒后开始播放
    }
  }, [isPreloading, hasAutoStarted, words.length, autoPlay])

  // 切换到下一个词时重置重复次数
  useEffect(() => {
    playbackStateRef.current.currentRepeat = 0
    playbackStateRef.current.currentWordIndex = currentWordIndex
    setCurrentRepeat(0)
  }, [currentWordIndex])

  // 当词单长度变化时更新 ref
  useEffect(() => {
    playbackStateRef.current.wordsLength = words.length
  }, [words.length])

  // 当自动播放设置变化时更新 ref
  useEffect(() => {
    playbackStateRef.current.autoPlay = autoPlay
  }, [autoPlay])

  // 当重复次数设置变化时更新 ref
  useEffect(() => {
    playbackStateRef.current.repeatCount = repeatCount
  }, [repeatCount])

  return (
    <View className="min-h-screen bg-gray-50 px-4 py-4">
      {/* 顶部信息栏 */}
      <View className="flex justify-between items-center mb-6">
        <Button variant="ghost" size="sm" onClick={() => Taro.navigateBack()}>
          <Text className="block text-sm text-gray-600">返回</Text>
        </Button>
        <Text className="block text-base font-semibold text-gray-900">
          {currentWordIndex + 1} / {words.length}
        </Text>
        <Button variant="ghost" size="sm" onClick={goToSettings}>
          <Settings size={18} color="#4A90D9" />
        </Button>
      </View>

      {/* 听写设置提示 */}
      {!loading && words.length > 0 && (
        <View className="mb-4">
          <View className="bg-blue-50 rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-2">
            <View className="flex items-center gap-4">
              <Button
                variant={autoPlay ? "default" : "outline"}
                size="sm"
                onClick={() => setAutoPlay(!autoPlay)}
              >
                <Text className={`block text-xs ${autoPlay ? 'text-white' : 'text-gray-600'}`}>
                  自动播放
                </Text>
              </Button>
              <View className="flex items-center gap-2">
                <Text className="block text-xs text-gray-600">重复</Text>
                <Text className="block text-xs font-semibold text-gray-900">{repeatCount}次</Text>
              </View>
              <View className="flex items-center gap-2">
                <Text className="block text-xs text-gray-600">间隔</Text>
                <Text className="block text-xs font-semibold text-gray-900">{playInterval}秒</Text>
              </View>
              <View className="flex items-center gap-2">
                <Text className="block text-xs text-gray-600">重复间隔</Text>
                <Text className="block text-xs font-semibold text-gray-900">{repeatInterval}秒</Text>
              </View>
            </View>
            {currentRepeat > 0 && (
              <View className="flex items-center gap-1">
                <Text className="block text-xs text-gray-600">重复</Text>
                <Text className="block text-xs font-semibold text-blue-600">
                  {currentRepeat + 1}/{repeatCount}
                </Text>
              </View>
            )}
          </View>
        </View>
      )}

      {/* 预加载进度 */}
      {isPreloading && words.length > 0 && (
        <View className="mb-4">
          <Card className="shadow-md">
            <CardContent className="p-4">
              <View className="flex flex-col gap-3">
                <View className="flex justify-between items-center">
                  <Text className="block text-sm font-semibold text-gray-900">
                    预加载音频中...
                  </Text>
                  <Text className="block text-sm text-blue-500 font-semibold">
                    {preloadProgress}%
                  </Text>
                </View>
                <Progress value={preloadProgress} className="w-full h-2" />
                <Text className="block text-xs text-gray-500 text-center">
                  为流畅播放，正在预加载 {words.length} 个词语的音频
                </Text>
              </View>
            </CardContent>
          </Card>
        </View>
      )}

      {/* 词语展示区域 */}
      <View className="flex-1 flex flex-col justify-center items-center mb-8">
        {loading ? (
          <Card className="w-full max-w-md shadow-lg">
            <CardContent className="p-8">
              <View className="flex flex-col items-center gap-4">
                <Text className="block text-lg text-gray-500 text-center">
                  加载词单中...
                </Text>
              </View>
            </CardContent>
          </Card>
        ) : words.length === 0 ? (
          <Card className="w-full max-w-md shadow-lg">
            <CardContent className="p-8">
              <View className="flex flex-col items-center gap-4">
                <Text className="block text-lg text-gray-500 text-center">
                  暂无词单数据
                </Text>
              </View>
            </CardContent>
          </Card>
        ) : (
          <Card className="w-full max-w-md shadow-lg">
            <CardContent className="p-8">
              <View className="flex flex-col items-center gap-6">
                {/* 音量图标 */}
                <Volume2 size={48} color="#4A90D9" className="animate-pulse" />

                {/* 当前词语 */}
                <Text className="block text-4xl font-bold text-gray-900 text-center">
                  {currentWord?.word}
                </Text>

                {/* 音标/拼音 */}
                <Text className="block text-xl text-gray-500 text-center">
                  {currentWord?.phonetic || currentWord?.pinyin}
                </Text>

                {/* 中文翻译（仅英语） */}
                {router.params?.subject === 'english' && currentWord?.translation && (
                  <Text className="block text-lg text-gray-600 text-center">
                    {currentWord.translation}
                  </Text>
                )}

                {/* 播放状态 */}
                <Text className="block text-sm text-gray-400 text-center">
                  {isPlaying ? '🔊 正在播放...' : '点击播放按钮开始听写'}
                </Text>

                {/* 进度条 */}
                <Progress value={progress} className="w-full h-2" />
              </View>
            </CardContent>
          </Card>
        )}
      </View>

      {/* 播放控制按钮 */}
      <View className="mb-6">
        <View className="flex justify-center items-center gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={replayWord}
          >
            <RotateCcw size={24} color="#4A90D9" />
          </Button>

          {isPlaying ? (
            <Button
              size="lg"
              className="w-20 h-20 rounded-full"
              onClick={pausePlay}
            >
              <Pause size={32} color="white" />
            </Button>
          ) : (
            <Button
              size="lg"
              className="w-20 h-20 rounded-full"
              onClick={playWord}
            >
              <Play size={32} color="white" />
            </Button>
          )}

          <Button
            variant="outline"
            size="lg"
            onClick={skipWord}
          >
            <SkipForward size={24} color="#4A90D9" />
          </Button>
        </View>
      </View>

      {/* 底部设置信息 */}
      <Card className="bg-white border border-gray-200">
        <CardContent className="p-4">
          <View className="flex justify-between items-center">
            <View className="flex items-center gap-2">
              <Text className="block text-xs text-gray-500">
                语速: 1.0x
              </Text>
              <Text className="block text-xs text-gray-300">|</Text>
              <Text className="block text-xs text-gray-500">
                间隔: 3秒
              </Text>
              <Text className="block text-xs text-gray-300">|</Text>
              <Text className="block text-xs text-gray-500">
                重复: 1次
              </Text>
            </View>
            {false && (
              <View className="bg-blue-100 px-2 py-1 rounded">
                <Text className="block text-xs text-blue-600">乱序</Text>
              </View>
            )}
          </View>
        </CardContent>
      </Card>

      {/* 完成听写按钮 */}
      <View className="mt-4">
        <Button
          variant="outline"
          className="w-full"
          onClick={finishDictation}
        >
          <Text className="block">完成听写</Text>
        </Button>
      </View>
    </View>
  )
}
