import type { SiteSettings } from '@/types'
import { api } from './api'

export const settingsService = {
  get(): Promise<SiteSettings> {
    return api<SiteSettings>('/settings')
  },
  update(patch: Partial<SiteSettings>): Promise<SiteSettings> {
    return api<SiteSettings>('/settings', { method: 'PUT', body: patch, auth: true })
  },
}
