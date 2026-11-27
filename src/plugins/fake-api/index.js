import { setupWorker } from 'msw/browser'

// Start loading the mock API in the background while the app renders.
const workerReady = (async () => {
  const [
    { handlerAppBarSearch },
    { handlerAppsAcademy },
    { handlerAppsCalendar },
    { handlerAppsChat },
    { handlerAppsEcommerce },
    { handlerAppsEmail },
    { handlerAppsInvoice },
    { handlerAppsKanban },
    { handlerAppLogistics },
    { handlerAppsPermission },
    { handlerAppsUsers },
    { handlerAuth },
    { handlerDashboard },
    { handlerPagesDatatable },
    { handlerPagesFaq },
    { handlerPagesHelpCenter },
    { handlerPagesProfile },
  ] = await Promise.all([
    import('@db/app-bar-search/index'),
    import('@db/apps/academy/index'),
    import('@db/apps/calendar/index'),
    import('@db/apps/chat/index'),
    import('@db/apps/ecommerce/index'),
    import('@db/apps/email/index'),
    import('@db/apps/invoice/index'),
    import('@db/apps/kanban/index'),
    import('@db/apps/logistics/index'),
    import('@db/apps/permission/index'),
    import('@db/apps/users/index'),
    import('@db/auth/index'),
    import('@db/dashboard/index'),
    import('@db/pages/datatable/index'),
    import('@db/pages/faq/index'),
    import('@db/pages/help-center/index'),
    import('@db/pages/profile/index'),
  ])

  const worker = setupWorker(
    ...handlerAppsEcommerce,
    ...handlerAppsAcademy,
    ...handlerAppsInvoice,
    ...handlerAppsUsers,
    ...handlerAppsEmail,
    ...handlerAppsCalendar,
    ...handlerAppsChat,
    ...handlerAppsPermission,
    ...handlerPagesHelpCenter,
    ...handlerPagesProfile,
    ...handlerPagesFaq,
    ...handlerPagesDatatable,
    ...handlerAppBarSearch,
    ...handlerAppLogistics,
    ...handlerAuth,
    ...handlerAppsKanban,
    ...handlerDashboard,
  )

  const workerUrl = `${import.meta.env.BASE_URL ?? '/'}mockServiceWorker.js`
  await worker.start({
    serviceWorker: {
      url: workerUrl,
    },
    onUnhandledRequest: 'bypass',
  })
})().catch(err => {
  console.error('[fake-api] Failed to start mock worker:', err)
})

export function ensureApiReady() {
  return workerReady
}

export default function () {
  // Keep the plugin hook so registration order stays unchanged.
}
