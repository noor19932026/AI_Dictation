export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '英语听写'
    })
  : { navigationBarTitleText: '英语听写' }
