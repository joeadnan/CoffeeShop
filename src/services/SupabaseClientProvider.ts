import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { appConfig } from '../core/config/AppConfig';

export class SupabaseClientProvider {
  private static client: SupabaseClient;

  public static getClient(): SupabaseClient {
    if (!SupabaseClientProvider.client) {
      SupabaseClientProvider.client = createClient(
        appConfig.supabaseUrl,
        appConfig.supabaseAnonKey,
      );
    }
    return SupabaseClientProvider.client;
  }
}

export const supabaseClient = SupabaseClientProvider.getClient();
