import { createSignal } from 'solid-js';
import { Lock, Eye, EyeOff } from 'lucide';
import { Icon } from '@/lib/icon';
import type { PersonalInfoSchema } from '@/features/auth/types/register-schema';

export function PersonalDataCard(props: { profile: PersonalInfoSchema }) {
  const [showNIK, setShowNIK] = createSignal(false);

  const maskNIK = (nik: string) =>
    showNIK() ? nik : `${nik.slice(0, 4)}${'*'.repeat(8)}${nik.slice(-4)}`;
  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center justify-between mb-6">
        <div class="flex items-center space-x-2">
          <Icon icon={Lock} class="w-5 h-5 text-gray-600" />
          <h2 class="text-lg font-semibold text-gray-900">Personal Data (Protected)</h2>
        </div>
      </div>

      <div class="grid grid-cols-2 gap-6">
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-2">NIK</label>
          <div class="flex items-center space-x-2">
            <p class="text-base text-gray-900 font-mono">{maskNIK(props.profile.nik)}</p>
            <button
              type="button"
              onClick={() => setShowNIK(!showNIK())}
              class="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <Icon icon={showNIK() ? EyeOff : Eye} class="w-4 h-4 text-gray-500" />
            </button>
          </div>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-2">Full Name</label>
          <p class="text-base text-gray-900">{props.profile.nama_lengkap}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-2">Place of Birth</label>
          <p class="text-base text-gray-900">{props.profile.tempat_lahir}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-2">Date of Birth</label>
          <p class="text-base text-gray-900">{formatDate(props.profile.tanggal_lahir)}</p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-600 mb-2">Gender</label>
          <p class="text-base text-gray-900">{props.profile.jenis_kelamin}</p>
        </div>
      </div>
    </div>
  );
}
