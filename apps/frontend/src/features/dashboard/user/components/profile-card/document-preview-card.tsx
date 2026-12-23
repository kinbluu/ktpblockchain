import { For } from 'solid-js';
import { ChevronRight, Image } from 'lucide';
import { Icon } from '@/lib/icon';
import type { UserDocument } from '../../types/user-types';

const getDocumentLabel = (type: string) => {
  const labels: Record<string, string> = {
    ktp_front: 'KTP Front',
    ktp_back: 'KTP Back',
    selfie: 'Selfie',
  };
  return labels[type] || type;
};

export function DocumentPreviewCard(props: { documents: UserDocument[] }) {
  return (
    <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 class="text-base font-semibold text-gray-900 mb-4">Your Documents</h3>

      <div class="grid grid-cols-3 gap-3 mb-4">
        <For each={props.documents}>
          {(doc) => (
            <div class="aspect-square bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg overflow-hidden border-2 border-blue-200 flex items-center justify-center hover:border-blue-400 transition-colors cursor-pointer group">
              <div class="text-center">
                <Icon
                  icon={Image}
                  class="w-8 h-8 text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform"
                />
                <p class="text-xs font-medium text-blue-700">
                  {getDocumentLabel(doc.document_type)}
                </p>
              </div>
            </div>
          )}
        </For>
      </div>

      <button
        type="button"
        class="w-full flex items-center justify-between px-4 py-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
      >
        <span class="text-sm font-medium">View All Documents</span>
        <Icon icon={ChevronRight} class="w-4 h-4" />
      </button>
    </div>
  );
}
