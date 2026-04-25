import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { User, Lock, Mail, ArrowLeft } from 'lucide-react-taro'
import { Network } from '@/network'

export default function RegisterPage() {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)

  // 表单验证
  const validateForm = (): boolean => {
    if (!username.trim()) {
      Taro.showToast({
        title: '请输入用户名',
        icon: 'none'
      })
      return false
    }

    if (username.length < 3) {
      Taro.showToast({
        title: '用户名至少3个字符',
        icon: 'none'
      })
      return false
    }

    if (!password) {
      Taro.showToast({
        title: '请输入密码',
        icon: 'none'
      })
      return false
    }

    if (password.length < 6) {
      Taro.showToast({
        title: '密码至少6个字符',
        icon: 'none'
      })
      return false
    }

    if (password !== confirmPassword) {
      Taro.showToast({
        title: '两次密码不一致',
        icon: 'none'
      })
      return false
    }

    return true
  }

  // 提交注册
  const handleRegister = async () => {
    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const res = await Network.request({
        url: '/api/users/register',
        method: 'POST',
        data: {
          username: username.trim(),
          password,
          email: email.trim() || undefined
        }
      })

      console.log('注册响应:', res.data)

      if (res.data.code === 200) {
        Taro.showToast({
          title: '注册成功',
          icon: 'success',
          duration: 2000
        })

        // 保存用户信息到本地
        Taro.setStorageSync('userInfo', res.data.data)

        // 延迟跳转到首页
        setTimeout(() => {
          Taro.switchTab({
            url: '/pages/index/index'
          })
        }, 1500)
      } else {
        Taro.showToast({
          title: res.data.msg || '注册失败',
          icon: 'none'
        })
      }
    } catch (error: any) {
      console.error('注册失败:', error)
      Taro.showToast({
        title: error.message || '注册失败，请稍后重试',
        icon: 'none'
      })
    } finally {
      setLoading(false)
    }
  }

  // 返回上一页
  const goBack = () => {
    Taro.navigateBack()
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
            <ArrowLeft size={24} color="#666" />
          </Button>
          <View className="flex-1">
            <Text className="block text-xl font-bold text-gray-900">
              用户注册
            </Text>
            <Text className="block text-sm text-gray-500 mt-1">
              创建一个新账号
            </Text>
          </View>
        </View>
      </View>

      {/* 注册表单 */}
      <Card className="shadow-sm">
        <CardContent className="p-6">
          {/* 用户名 */}
          <View className="mb-4">
            <Text className="block text-sm font-medium text-gray-700 mb-2">
              用户名 <Text className="text-red-500">*</Text>
            </Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <View className="flex items-center gap-2">
                <User size={18} color="#999" />
                <Input
                  className="flex-1 bg-transparent"
                  placeholder="请输入用户名（至少3个字符）"
                  value={username}
                  onInput={(e) => setUsername(e.detail.value)}
                />
              </View>
            </View>
          </View>

          {/* 密码 */}
          <View className="mb-4">
            <Text className="block text-sm font-medium text-gray-700 mb-2">
              密码 <Text className="text-red-500">*</Text>
            </Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <View className="flex items-center gap-2">
                <Lock size={18} color="#999" />
                <Input
                  className="flex-1 bg-transparent"
                  password
                  placeholder="请输入密码（至少6个字符）"
                  value={password}
                  onInput={(e) => setPassword(e.detail.value)}
                />
              </View>
            </View>
          </View>

          {/* 确认密码 */}
          <View className="mb-4">
            <Text className="block text-sm font-medium text-gray-700 mb-2">
              确认密码 <Text className="text-red-500">*</Text>
            </Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <View className="flex items-center gap-2">
                <Lock size={18} color="#999" />
                <Input
                  className="flex-1 bg-transparent"
                  password
                  placeholder="请再次输入密码"
                  value={confirmPassword}
                  onInput={(e) => setConfirmPassword(e.detail.value)}
                />
              </View>
            </View>
          </View>

          {/* 邮箱（可选） */}
          <View className="mb-6">
            <Text className="block text-sm font-medium text-gray-700 mb-2">
              邮箱（可选）
            </Text>
            <View className="bg-gray-50 rounded-xl px-4 py-3">
              <View className="flex items-center gap-2">
                <Mail size={18} color="#999" />
                <Input
                  className="flex-1 bg-transparent"
                  placeholder="请输入邮箱（可选）"
                  value={email}
                  onInput={(e) => setEmail(e.detail.value)}
                />
              </View>
            </View>
          </View>

          {/* 注册按钮 */}
          <Button
            className="w-full h-12"
            onClick={handleRegister}
            disabled={loading}
          >
            <Text className="block text-sm">
              {loading ? '注册中...' : '注册'}
            </Text>
          </Button>

          {/* 提示信息 */}
          <View className="mt-4 text-center">
            <Text className="block text-xs text-gray-500">
              注册即表示同意《用户协议》和《隐私政策》
            </Text>
          </View>
        </CardContent>
      </Card>
    </View>
  )
}
