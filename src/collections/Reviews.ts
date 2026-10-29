import type { CollectionConfig } from 'payload'

export const Reviews: CollectionConfig = {
  slug: 'reviews',
  access: {
    read: () => true,
  },
  admin: {
    useAsTitle: 'customer_name',
    defaultColumns: ['platform', 'customer_name', 'customer_rate', 'updatedAt'],
  },
  fields: [
    {
      name: 'platform',
      type: 'select',
      required: true,
      options: [{ label: 'Google', value: 'Google' }],
    },
    { name: 'platform_id', type: 'text', required: true },
    { name: 'platform_url', type: 'text' },
    { name: 'customer_name', type: 'text', required: true },
    { name: 'customer_thumb', type: 'text', required: true },
    { name: 'customer_rate', type: 'number', required: true, min: 0, max: 255 },
    {
      name: 'ro',
      type: 'json',
      required: true,
      validate: (value: unknown, { required }: { required?: boolean }) =>
        required && (value === null || value === undefined) ? 'This field is required.' : true,
    },
    {
      name: 'ru',
      type: 'json',
      required: true,
      validate: (value: unknown, { required }: { required?: boolean }) =>
        required && (value === null || value === undefined) ? 'This field is required.' : true,
    },
    {
      name: 'en',
      type: 'json',
      required: true,
      validate: (value: unknown, { required }: { required?: boolean }) =>
        required && (value === null || value === undefined) ? 'This field is required.' : true,
    },
    { name: 'hidden', type: 'checkbox', required: true, defaultValue: false },
  ],
  indexes: [
    { fields: ['platform', 'platform_id'] },
  ],
}
