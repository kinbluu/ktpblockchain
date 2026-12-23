import { MapPin } from 'lucide';
import { Icon } from '@/lib/icon';
import type { PersonalInfoSchema } from '@/features/auth/types/register-schema';

export function AddressCard(props: { address: PersonalInfoSchema }) {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div class="flex items-center space-x-2 mb-6">
        <div class="w-2 h-2 bg-blue-600 rounded-full" />
        <h2 class="text-lg font-semibold text-gray-900">Address Information</h2>
      </div>

      <div class="flex space-x-6">
        <div class="flex-1 space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-600 mb-2">Full Address</label>
            <p class="text-base text-gray-900">{props.address.alamat}</p>
          </div>

          <div class="grid grid-cols-3 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">RT/RW</label>
              <p class="text-base text-gray-900">{props.address.rt_rw}</p>
            </div>
            <div class="col-span-2">
              <label class="block text-sm font-medium text-gray-600 mb-2">Kelurahan</label>
              <p class="text-base text-gray-900">{props.address.kelurahan}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">Kecamatan</label>
              <p class="text-base text-gray-900">{props.address.kecamatan}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">City</label>
              <p class="text-base text-gray-900">{props.address.kota}</p>
            </div>
          </div>

          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">Province</label>
              <p class="text-base text-gray-900">{props.address.provinsi}</p>
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-600 mb-2">Postal Code</label>
              <p class="text-base text-gray-900">{props.address.kode_pos}</p>
            </div>
          </div>

          <div class="pt-4 border-t border-gray-200">
            <p class="text-xs text-gray-500 italic">
              Data yang digunakan untuk korespondensi resmi.
            </p>
          </div>
        </div>

        <div class="w-48 h-48 bg-gray-100 rounded-lg overflow-hidden border-2 border-gray-200 flex-shrink-0">
          <div class="w-full h-full relative">
            <div class="absolute inset-0 bg-gradient-to-br from-blue-100 via-green-50 to-yellow-50" />
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="w-3 h-3 bg-red-500 rounded-full shadow-lg ring-4 ring-red-200 animate-pulse" />
            </div>
            <div class="absolute inset-0 opacity-20">
              <svg class="w-full h-full" viewBox="0 0 100 100">
                <path
                  d="M 20 50 Q 40 20, 60 50 T 100 50"
                  stroke="#94a3b8"
                  stroke-width="0.5"
                  fill="none"
                />
                <path
                  d="M 10 70 Q 30 60, 50 70 T 90 70"
                  stroke="#94a3b8"
                  stroke-width="0.5"
                  fill="none"
                />
                <path
                  d="M 30 30 L 70 30 L 70 70 L 30 70 Z"
                  stroke="#94a3b8"
                  stroke-width="0.5"
                  fill="none"
                />
              </svg>
            </div>
            <div class="absolute top-2 left-2 bg-white px-2 py-1 rounded shadow-sm">
              <Icon icon={MapPin} class="w-3 h-3 text-gray-600" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
