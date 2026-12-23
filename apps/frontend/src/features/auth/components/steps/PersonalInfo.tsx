import { TextField } from '@/components/form/text-field';
import { TextareaField } from '@/components/form/textarea-field';
import { SelectField } from '@/components/form/select-field';
import { DatePickerField } from '@/components/form/datepicker-field';
import type { FormApi } from '@/components/form/form';

export function PersonalInfoFields(props: { form: FormApi }) {
  return (
    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div class="md:col-span-2">
        <TextField
          form={props.form}
          name="nik"
          label="NIK (Nomor Induk Kependudukan)"
          placeholder="16 digit angka NIK"
          maxLength={16}
          type="number"
        />
      </div>
      <div class="md:col-span-2">
        <TextField
          form={props.form}
          name="nama_lengkap"
          label="Nama Lengkap"
          placeholder="Nama Lengkap sesuai KTP"
        />
      </div>
      <div>
        <TextField
          form={props.form}
          name="tempat_lahir"
          label="Tempat Lahir"
          placeholder="Kota Tempat Lahir"
        />
      </div>
      <div>
        <DatePickerField form={props.form} name="tanggal_lahir" label="Tanggal Lahir" />
      </div>
      <div class="md:col-span-2">
        <SelectField
          form={props.form}
          name="jenis_kelamin"
          label="Jenis Kelamin"
          data={[
            { label: 'Laki Laki', value: 'male' },
            { label: 'Perempuan', value: 'female' },
          ]}
          selectLabel="Pilih Jenis Kelamin"
        />
      </div>
      <div class="md:col-span-2">
        <TextareaField
          form={props.form}
          name="alamat"
          label="Alamat"
          placeholder="Jl. Nama Jalan No. 123"
        />
      </div>
      <div>
        <TextField form={props.form} name="rt_rw" label="RT/RW" placeholder="001/002" />
      </div>
      <div>
        <TextField
          form={props.form}
          name="kelurahan"
          label="Kelurahan"
          placeholder="Nama Kelurahan"
        />
      </div>
      <div>
        <TextField
          form={props.form}
          name="kecamatan"
          label="Kecamatan"
          placeholder="Nama Kecamatan"
        />
      </div>
      <div>
        <TextField form={props.form} name="kota" label="Kota" placeholder="Nama Kota" />
      </div>
      <div>
        <TextField form={props.form} name="provinsi" label="Provinsi" placeholder="Nama Provinsi" />
      </div>
      <div>
        <TextField
          form={props.form}
          name="kode_pos"
          label="Kode Pos"
          placeholder="Kode Pos"
          type="number"
        />
      </div>
      <div class="md:col-span-2">
        <TextField
          form={props.form}
          name="phone"
          label="No Telp"
          placeholder="+6285112331234"
          maxLength={12}
          type="tel"
        />
      </div>
    </div>
  );
}
