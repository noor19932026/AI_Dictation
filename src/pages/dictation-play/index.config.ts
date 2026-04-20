export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '听写中'
    })
  : { navigationBarTitleText: '听写中' }
