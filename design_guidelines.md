# 听写小助手 - 设计指南

## 品牌定位

**应用类型**：教育工具类小程序
**目标用户**：小学生（6-12岁）及其家长
**设计风格**：清新、简洁、易用，适合家长和孩子共同操作
**核心价值**：解放家长双手，让孩子自主学习

---

## 配色方案

### 主色板
- **主色调（Primary Blue）**：`#4A90D9` - 清新教育风，代表专业与信任
  - Tailwind 类名：`bg-blue-500` / `text-blue-500`
  - 使用场景：主要按钮、高亮元素、品牌标识

### 辅助色板
- **成功绿（Success Green）**：`#67C23A`
  - Tailwind 类名：`bg-green-500` / `text-green-500`
  - 使用场景：正确提示、成功状态、完成标识

- **警告橙（Warning Orange）**：`#E6A23C`
  - Tailwind 类名：`bg-orange-500` / `text-orange-500`
  - 使用场景：提醒信息、注意事项

- **错误红（Error Red）**：`#F56C6C`
  - Tailwind 类名：`bg-red-500` / `text-red-500`
  - 使用场景：错误提示、错题标记

### 中性色板
- **背景色**：`#F7F8FA` (Tailwind: `bg-gray-50`)
- **卡片背景**：`#FFFFFF` (Tailwind: `bg-white`)
- **主文本**：`#333333` (Tailwind: `text-gray-900`)
- **次文本**：`#666666` (Tailwind: `text-gray-600`)
- **辅助文本**：`#999999` (Tailwind: `text-gray-400`)
- **边框色**：`#E5E7EB` (Tailwind: `border-gray-200`)

---

## 字体规范

### 字体层级
- **H1（页面标题）**：`text-2xl font-bold` (20px, 加粗)
- **H2（模块标题）**：`text-lg font-semibold` (18px, 半加粗)
- **H3（卡片标题）**：`text-base font-semibold` (16px, 半加粗)
- **Body（正文）**：`text-sm text-gray-700` (14px, 常规)
- **Caption（辅助文本）**：`text-xs text-gray-500` (12px, 常规)

### 字体使用原则
- 所有垂直排列的 Text 必须添加 `block` 类（跨端兼容）
- 标题使用加粗或半加粗，正文使用常规字重
- 重要信息使用深色，次要信息使用浅色

---

## 间距系统

### 页面边距
- **页面边距**：`px-4` (16px) - 保持页面与屏幕边缘的距离
- **模块间距**：`gap-4` (16px) - 卡片、模块之间的间距

### 卡片内边距
- **大卡片**：`p-6` (24px)
- **中卡片**：`p-4` (16px)
- **小卡片**：`p-3` (12px)

### 组件间距
- **按钮组间距**：`gap-3` (12px)
- **列表项间距**：`gap-3` (12px)
- **表单元素间距**：`gap-4` (16px)

---

## 圆角与阴影

### 圆角
- **页面容器**：`rounded-none`
- **卡片**：`rounded-xl` (12px)
- **按钮**：`rounded-lg` (8px)
- **输入框**：`rounded-xl` (12px)
- **徽章**：`rounded-full`

### 阴影
- **卡片阴影**：`shadow-sm`
- **浮动元素阴影**：`shadow-md`
- **弹窗阴影**：`shadow-lg`

---

## 组件使用原则

### 通用 UI 组件
**强制规则**：以下通用组件必须优先使用 `@/components/ui/*` 中的组件，禁止用 `View/Text` 手搓。

| 功能 | 组件 | 导入路径 |
|------|------|----------|
| 按钮 | Button | `@/components/ui/button` |
| 卡片 | Card, CardContent, CardHeader | `@/components/ui/card` |
| 输入框 | Input | `@/components/ui/input` |
| 文本域 | Textarea | `@/components/ui/textarea` |
| 选择器 | Select | `@/components/ui/select` |
| 单选组 | RadioGroup | `@/components/ui/radio-group` |
| 复选框 | Checkbox | `@/components/ui/checkbox` |
| 开关 | Switch | `@/components/ui/switch` |
| 弹窗 | Dialog | `@/components/ui/dialog` |
| 标签页 | Tabs | `@/components/ui/tabs` |
| 徽章 | Badge | `@/components/ui/badge` |
| 进度条 | Progress | `@/components/ui/progress` |
| 提示 | Toast | `@/components/ui/toast` |
| 警告 | Alert | `@/components/ui/alert` |

### 页面级组件选择原则
在开发每个页面之前，先拆分页面需要的 UI 单元，然后将每个单元映射到组件库：

**示例 - 首页 UI 单元映射**：
- 科目入口卡片 → `Card` + `CardContent`
- 快捷功能按钮 → `Button` (大按钮)
- 最近听写列表项 → `Card` + `Badge`

**示例 - 听写播放页 UI 单元映射**：
- 播放控制按钮 → `ButtonGroup` + `Button`
- 进度条 → `Progress`
- 当前词语展示 → `Card` + 大字号 `Text`
- 设置项 → `Switch` + `Label`

---

## 导航结构

### 页面架构
```
听写小助手
├── 首页 (pages/index)
├── 语文听写选择 (pages/chinese-select)
├── 英语听写选择 (pages/english-select)
├── 听写播放 (pages/dictation-play)
├── 听写结果 (pages/dictation-result)
└── 设置 (pages/settings)
```

### 导航方式
- **页面跳转**：使用 `Taro.navigateTo()` 跳转到子页面
- **返回操作**：系统返回按钮或自定义返回按钮
- **TabBar**：MVP 阶段不使用 TabBar，采用页面层级导航

---

## 跨端兼容性规范

### Taro 原生组件处理
- **Text 组件**：所有垂直排列的 Text 必须添加 `block` 类
- **Input 组件**：必须用 `View` 包裹，样式放在外层 View 上
- **Flex 布局**：H5 端 Input/Button 不支持 flex，必须用 View 包装，flex 放 View 上

### 示例代码
```tsx
// ✅ 正确：Text 添加 block 类
<Text className="block text-lg font-bold text-gray-900">标题</Text>
<Text className="block text-sm text-gray-500">说明</Text>

// ✅ 正确：Input 用 View 包裹
<View className="bg-gray-50 rounded-xl px-4 py-3">
  <Input className="w-full bg-transparent" placeholder="请输入内容" />
</View>

// ✅ 正确：Input + Button 用 View 包装 flex
<View style={{ display: 'flex', flexDirection: 'row', gap: '12px', padding: '12px' }}>
  <View style={{ flex: 1, backgroundColor: '#f5f5f5', borderRadius: '20px', padding: '8px 12px' }}>
    <Input style={{ width: '100%', fontSize: '14px' }} placeholder="输入消息..." />
  </View>
  <View style={{ flexShrink: 0 }}>
    <Button size="mini">发送</Button>
  </View>
</View>
```

---

## 状态展示原则

### 空状态
- 使用居中布局 + 图标 + 提示文本
- 图标使用 `lucide-react-taro` 中的图标
- 文本使用浅灰色

### 加载状态
- 使用 `Skeleton` 组件（`@/components/ui/skeleton`）
- 保持加载骨架与实际内容结构一致

### 错误状态
- 使用 `Alert` 组件展示错误信息
- 错误图标 + 错误描述 + 操作按钮

---

## 小程序约束

### 包体积限制
- 图片资源：所有图片/视频必须使用 TOS 对象存储，代码中使用 URL 引用
- 图标：使用 `lucide-react-taro` 图标库
- TabBar 图标：唯一允许放在 `src/assets/tabbar/` 的本地资源（PNG 格式）

### 性能优化
- 避免大文件直接打包
- 使用懒加载和分页加载
- 音频资源预加载

---

## 典型页面布局

### 首页布局
```
页面容器 (flex-col, gap-4, px-4, py-4)
├── 顶部标题 (text-center, py-4)
├── 科目入口卡片 (grid-cols-2, gap-4)
│   ├── 语文听写卡片 (Card + bg-blue-50)
│   └── 英语听写卡片 (Card + bg-orange-50)
├── 快捷入口区域 (flex, gap-3)
│   ├── 错题本按钮 (Button, flex-1)
│   └── 我的词单按钮 (Button, flex-1)
└── 最近听写列表 (Card, gap-3)
    └── 听写记录项 (flex justify-between items-center)
```

### 听写播放页布局
```
页面容器 (flex-col, h-full)
├── 顶部导航 (flex justify-between items-center, py-4)
├── 播放区域 (flex-1, flex-col, justify-center, items-center, gap-6)
│   ├── 词语展示 (Card, p-8, text-center)
│   ├── 播放状态 (text-gray-500)
│   └── 进度条 (Progress)
└── 控制区域 (fixed, bottom-0, p-4)
    └── 控制按钮组 (ButtonGroup)
```

---

## 开发规范总结

1. **配色统一**：严格使用本指南定义的 Tailwind 颜色类名
2. **组件优先**：通用组件优先从 `@/components/ui/*` 导入
3. **间距规范**：使用 Tailwind 间距工具类，避免硬编码 px 值
4. **跨端兼容**：Text 加 block、Input 用 View 包裹、Flex 正确使用
5. **状态规范**：空状态、加载状态、错误状态使用对应组件
6. **性能优化**：图片走 TOS，图标用 lucide，避免大文件打包
