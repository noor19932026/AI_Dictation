export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '听写结果'
    })
  : { navigationBarTitleText: '听写结果' }
