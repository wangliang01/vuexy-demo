const MAX_LOADER_MS = 15000
const MIN_NAV_LOADER_MS = 250
const QUIET_MS = 300

let pendingRequests = 0
let lastRequestEndedAt = Date.now()

const nativeFetch = window.fetch.bind(window)
window.fetch = function (...args) {
  pendingRequests++
  return nativeFetch(...args).finally(() => {
    pendingRequests--
    lastRequestEndedAt = Date.now()
  })
}

const nativeXhrSend = XMLHttpRequest.prototype.send
XMLHttpRequest.prototype.send = function (...args) {
  pendingRequests++
  this.addEventListener('loadend', () => {
    pendingRequests--
    lastRequestEndedAt = Date.now()
  }, { once: true })
  return nativeXhrSend.apply(this, args)
}

const getLoader = () => document.getElementById('loading-bg')

export function hideInitialLoader() {
  const loader = getLoader()
  if (loader)
    loader.classList.add('is-hidden')
}

export function showInitialLoader() {
  const loader = getLoader()
  if (loader)
    loader.classList.remove('is-hidden')
}

export function watchInitialLoader(router) {
  let navId = 0
  let navStartedAt = Date.now()

  const hide = () => hideInitialLoader()

  const checkQuiet = currentNav => {
    if (currentNav !== navId)
      return

    // 主页面 DOM 未出现前，不进入等待逻辑。dev 下动态 import 会产生大量模块请求，
    // 若等它们全部结束，首次进入 dashboard 时 loader 会提前消失。
    if (!document.querySelector('#app main, #app .v-main')) {
      window.setTimeout(() => checkQuiet(currentNav), 100)
      return
    }

    const quietFor = Date.now() - lastRequestEndedAt
    const navElapsed = Date.now() - navStartedAt

    if (pendingRequests > 0 || quietFor < QUIET_MS || navElapsed < MIN_NAV_LOADER_MS) {
      window.setTimeout(() => checkQuiet(currentNav), 100)
      return
    }

    // 请求已结束，等浏览器空闲（让 ApexCharts 等重型组件完成渲染）再隐藏
    const hideWhenIdle = () => {
      if (currentNav !== navId)
        return
      requestAnimationFrame(() => requestAnimationFrame(() => {
        if (pendingRequests > 0 || Date.now() - lastRequestEndedAt < QUIET_MS) {
          checkQuiet(currentNav)
          return
        }
        hide()
      }))
    }

    if (window.requestIdleCallback)
      window.requestIdleCallback(hideWhenIdle, { timeout: 800 })
    else
      window.setTimeout(hideWhenIdle, 100)
  }

  // 等组件挂载并发出 API 请求后再检查是否安静
  const waitForMount = currentNav => {
    if (currentNav !== navId)
      return
    requestAnimationFrame(() => requestAnimationFrame(() => checkQuiet(currentNav)))
  }

  router.beforeEach(() => {
    navId++
    navStartedAt = Date.now()
    showInitialLoader()
  })

  router.afterEach(() => {
    waitForMount(navId)
  })

  router.onError(() => {
    navId++
    hide()
  })

  // 全局兜底，避免 loader 永远卡住
  window.setTimeout(() => {
    navId++
    hide()
  }, MAX_LOADER_MS)
}
