import { CheckSquare, Contact, User } from 'lucide';
import {
  AccountInfoSchema,
  AgreementSchema,
  AllFormSchema,
  PersonalInfoSchema,
  type Steps,
} from '../types/auth-schema';
import { authClient } from '@/lib/auth';
import { createKtpRecord } from '@/lib/services';

export const stepSchemas = [AccountInfoSchema, PersonalInfoSchema, AgreementSchema] as const;

export const steps: Steps[] = [
  { id: 'account', name: 'Akun', icon: User },
  { id: 'personal', name: 'Data', icon: Contact },
  { id: 'agreement', name: 'Persetujuan', icon: CheckSquare },
];

export const registerUser = async (data: AllFormSchema) => {
  const {
    username,
    email,
    password,
    phone,
    nama_lengkap,
    nik,
    tempat_lahir,
    tanggal_lahir,
    jenis_kelamin,
    alamat,
    rt_rw,
    kelurahan,
    kecamatan,
    kota,
    provinsi,
    kode_pos,
  } = data;

  const personalInfoData = {
    nama_lengkap,
    nik,
    tempat_lahir,
    tanggal_lahir,
    alamat,
    rt_rw,
    kota,
    kelurahan,
    jenis_kelamin,
    kecamatan,
    provinsi,
    kode_pos,
    phone,
  };

  const { error: error_data } = PersonalInfoSchema.safeParse(personalInfoData);
  if (error_data) throw new Error(error_data.message);

  const { user } = await authClient.signUp.email({ email, password, name: nama_lengkap, username });
  if (!user?.id) throw new Error('Berhasil membuat akun user namun user id tidak ada');

  const userKtpId = await createKtpRecord({ userId: user.id, ...personalInfoData });
  return { user, personalInfo: personalInfoData, userKtpId };
};

export const isCompleteFormData = (data: Partial<AllFormSchema>): data is AllFormSchema => {
  try {
    stepSchemas.forEach((schema) => schema.parse(data));
    return true;
  } catch {
    return false;
  }
};
