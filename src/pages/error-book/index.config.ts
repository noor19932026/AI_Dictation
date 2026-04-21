export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '错词本'
    })
  : { navigationBarTitleText: '错词本' }
