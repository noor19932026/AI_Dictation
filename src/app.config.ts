export default defineAppConfig({
  pages: [
    'pages/index/index',
    'pages/chinese-select/index',
    'pages/english-select/index',
    'pages/dictation-play/index',
    'pages/dictation-result/index',
    'pages/error-book/index',
    'pages/settings/index',
    'pages/history/index',
    'pages/history-detail/index',
    'pages/word-select/index',
    'pages/my-words/index',
    'pages/custom-lexicon/index',
    'pages/lexicon-detail/index',
    'pages/unit-editor/index',
    'pages/register/index'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#4A90D9',
    navigationBarTitleText: '听写小助手',
    navigationBarTextStyle: 'white',
    backgroundColor: '#F7F8FA'
  }
})
