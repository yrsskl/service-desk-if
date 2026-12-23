import { supabase } from './supabase';

const STATE_ID = 'service-desk-belvederska-32b';

// Завантажити актуальну базу з хмари
export async function loadCloudState() {
  try {
    const { data, error } = await supabase
      .from('app_state')
      .select('data')
      .eq('id', STATE_ID)
      .maybeSingle();

    if (error) {
      console.error('Помилка завантаження з Supabase:', error);
      return null;
    }
    return data?.data || null;
  } catch (e) {
    console.error('Supabase load error:', e);
    return null;
  }
}

// Зберегти оновлення в хмару
export async function saveCloudState(stateObj) {
  try {
    const { error } = await supabase
      .from('app_state')
      .upsert({
        id: STATE_ID,
        data: stateObj,
        updated_at: new Date().toISOString(),
      });

    if (error) console.error('Помилка збереження в Supabase:', error);
  } catch (e) {
    console.error('Supabase save error:', e);
  }
}

// Підписка на зміни в реальному часі з інших пристроїв
export function subscribeCloudState(onRemoteUpdate) {
  const channel = supabase
    .channel('service-desk-sync')
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'app_state',
        filter: `id=eq.${STATE_ID}`,
      },
      (payload) => {
        if (payload.new?.data) {
          onRemoteUpdate(payload.new.data);
        }
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
