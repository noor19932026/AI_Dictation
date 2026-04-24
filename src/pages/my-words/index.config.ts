export default typeof definePageConfig === 'function'
  ? definePageConfig({ navigationBarTitleText: '我的单词' })
  : { navigationBarTitleText: '我的单词' }
