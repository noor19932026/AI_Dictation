export default typeof definePageConfig === 'function'
  ? definePageConfig({
      navigationBarTitleText: '语文听写'
    })
  : { navigationBarTitleText: '语文听写' }
