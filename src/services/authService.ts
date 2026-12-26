import { api, ApiError, tokenStore } from './api'

// مصادقة الأدمن عن طريق السيرفر: الباسورد بيتراجع على السيرفر، والواجهة بتحتفظ بتوكن JWT بس

export const authService = {
  // فيه توكن محفوظ؟ (السيرفر هو اللي بيحكم في الآخر لو صالح ولا لأ)
  isAuthenticated(): boolean {
    return Boolean(tokenStore.get())
  },
  // يرجع رسالة الخطأ لو فشل، أو null لو نجح
  async login(password: string): Promise<string | null> {
    try {
      const { token } = await api<{ token: string }>('/auth/login', { method: 'POST', body: { password } })
      tokenStore.set(token)
      return null
    } catch (err) {
      return err instanceof Error ? err.message : 'حصلت مشكلة، حاول تاني.'
    }
  },
  logout(): void {
    tokenStore.clear()
  },
  // يتأكد من السيرفر إن التوكن لسه صالح
  async verify(): Promise<boolean> {
    if (!tokenStore.get()) return false
    try {
      await api('/auth/me', { auth: true })
      return true
    } catch (err) {
      return !(err instanceof ApiError && err.status === 401)
    }
  },
  // يرجع رسالة الخطأ لو فشل، أو null لو نجح
  async changePassword(currentPassword: string, newPassword: string): Promise<string | null> {
    try {
      const { token } = await api<{ token: string }>('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
        auth: true,
      })
      tokenStore.set(token)
      return null
    } catch (err) {
      return err instanceof Error ? err.message : 'حصلت مشكلة، حاول تاني.'
    }
  },
}
