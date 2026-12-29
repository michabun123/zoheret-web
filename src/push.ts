import { api } from './api';

export type PushState = 'on' | 'off' | 'blocked' | 'unsupported' | 'serverOff';

const supported = () => 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;

async function current() {
  if (!supported()) return null;
  const registration = await navigator.serviceWorker.getRegistration();
  return (await registration?.pushManager.getSubscription()) ?? null;
}

export async function pushState(): Promise<PushState> {
  if (!supported()) return 'unsupported';
  if (!(await api.pushConfig()).enabled) return 'serverOff';
  if (Notification.permission === 'denied') return 'blocked';
  return (await current()) ? 'on' : 'off';
}

export async function enablePush(): Promise<PushState> {
  if ((await Notification.requestPermission()) !== 'granted') {
    return Notification.permission === 'denied' ? 'blocked' : 'off';
  }
  const { publicKey } = await api.pushConfig();
  if (!publicKey) return 'serverOff';
  const registration = await navigator.serviceWorker.ready;
  const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: publicKey });
  const { keys } = subscription.toJSON();
  try {
    await api.pushSubscribe({ endpoint: subscription.endpoint, p256dh: keys!.p256dh, auth: keys!.auth });
  } catch (e) {
    await subscription.unsubscribe();
    throw e;
  }
  return 'on';
}

export async function forgetPush() {
  const subscription = await current();
  if (!subscription) return;
  await api.pushUnsubscribe(subscription.endpoint).catch(() => {});
  await subscription.unsubscribe();
}
