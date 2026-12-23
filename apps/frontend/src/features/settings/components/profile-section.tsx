import { createEffect, createSignal } from 'solid-js';
import { Camera, Loader2, Upload, User } from 'lucide';
import { SettingsCard } from '@/components/settings-card';
import { authClient, useAuth } from '@/lib/auth';
import { toast } from '@/lib/toast';
import { Button } from '@/components/ui/button';
import { Field, FieldDescription, FieldLabel, FieldSet } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { fileToBase64, resizeAndCropImage } from '@/lib/image-utils';
import { Icon } from '@/lib/icon';

export function ProfileSection() {
  const auth = useAuth();
  const user = () => auth.session()?.user;
  const [isLoading, setIsLoading] = createSignal(false);
  const [isUploading, setIsUploading] = createSignal(false);
  const [name, setName] = createSignal(user()?.name ?? '');
  let fileInputRef: HTMLInputElement | undefined;

  createEffect(
    () => user()?.name,
    (v) => {
      if (v !== undefined) setName(v);
    },
  );

  const handleImageChange = async (file: File) => {
    if (!user()) return;
    setIsLoading(true);
    setIsUploading(true);
    try {
      const resizeFile = await resizeAndCropImage(file, crypto.randomUUID(), 128, 'png');
      const image = await fileToBase64(resizeFile);
      if (!image) {
        toast.error('Failed to convert image to base64');
        return;
      }
      await authClient.updateUser({ image });
      toast.success('Profile updated!');
      await auth.refresh();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
      setIsUploading(false);
    }
  };

  const handleUpdateProfile = async () => {
    setIsLoading(true);
    try {
      await authClient.updateUser({ name: name() });
      toast.success('Profile updated!');
      await auth.refresh();
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <SettingsCard
      title="Informasi umum akun anda"
      description="Ubah informasi profile anda."
      footer={
        <Button
          animated
          onClick={handleUpdateProfile}
          disabled={isLoading()}
          class="text-white px-4 py-2 rounded-md text-sm font-medium disabled:opacity-50"
        >
          {isLoading() && <Icon icon={Loader2} class="w-4 h-4 animate-spin" />}
          Simpan Perubahan
        </Button>
      }
    >
      <div class="flex items-center gap-4 mb-4">
        <div class="relative group">
          <div class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center border-2 border-white shadow-sm overflow-hidden">
            {user()?.image ? (
              <img
                src={user()!.image!}
                alt="Avatar"
                class="w-full h-full rounded-full object-cover"
              />
            ) : (
              <Icon icon={User} class="w-8 h-8 text-gray-400" />
            )}
            {isUploading() && (
              <div class="absolute inset-0 bg-black/50 flex items-center justify-center">
                <Icon icon={Loader2} class="w-6 h-6 text-white animate-spin" />
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => fileInputRef?.click()}
            class="absolute bottom-0 right-0 bg-white border shadow-sm p-1.5 rounded-full hover:bg-gray-50 transition-colors"
          >
            <Icon icon={Camera} class="w-3 h-3 text-gray-600" />
          </button>
        </div>
        <div class="flex flex-col gap-2">
          <h4 class="text-sm font-medium text-gray-900">Profile Picture</h4>
          <div class="flex gap-3">
            <button
              type="button"
              disabled={isUploading()}
              onClick={() => fileInputRef?.click()}
              class="text-xs bg-white border border-gray-300 text-gray-700 px-3 py-1.5 rounded-md hover:bg-gray-50 transition-colors flex items-center gap-2 font-medium"
            >
              <Icon icon={Upload} class="w-3 h-3" />
              Change Photo
            </button>
            {user()?.image && (
              <button
                type="button"
                disabled={isUploading()}
                onClick={async () => {
                  if (confirm('Delete profile photo?')) {
                    await authClient.updateUser({ image: '' });
                    window.location.reload();
                  }
                }}
                class="text-xs text-red-600 hover:text-red-700 px-2 py-1.5 rounded-md transition-colors font-medium"
              >
                Remove
              </button>
            )}
          </div>
          <p class="text-[10px] text-gray-500">JPG, GIF or PNG. Max size of 2MB.</p>
          <input
            ref={(element) => {
              fileInputRef = element;
            }}
            type="file"
            accept="image/*"
            class="hidden"
            onChange={(e) => {
              const file = e.currentTarget.files?.[0];
              if (file) void handleImageChange(file);
            }}
          />
        </div>
      </div>
      <div class="flex-1">
        <FieldSet>
          <Field>
            <FieldLabel>Alamat Email</FieldLabel>
            <Input
              type="email"
              disabled
              value={user()?.email || ''}
              class="w-full max-w-md px-2 py-2 border border-gray-300 rounded-md bg-gray-50 text-gray-500 cursor-not-allowed sm:text-sm"
            />
            <FieldDescription class="text-xs text-gray-500 mt-1">
              Email tidak dapat diubah.
            </FieldDescription>
          </Field>
        </FieldSet>
      </div>
      <FieldSet>
        <Field>
          <FieldLabel>Nama Lengkap</FieldLabel>
          <Input
            type="text"
            value={name()}
            onInput={(e) => setName(e.currentTarget.value)}
            placeholder="Enter your full name"
            class="w-full max-w-md px-2 py-2 border border-gray-300"
          />
        </Field>
      </FieldSet>
    </SettingsCard>
  );
}
