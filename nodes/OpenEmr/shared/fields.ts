import type { INodeProperties } from 'n8n-workflow';

type DisplayOptions = NonNullable<INodeProperties['displayOptions']>;

const patientOptionalRequestFields: INodeProperties[] = [
	{
		displayName: 'Title',
		name: 'title',
		type: 'string',
		default: '',
		description: 'The title of patient',
	},
	{
		displayName: 'Middle Name',
		name: 'mname',
		type: 'string',
		default: '',
		description: 'The mname of patient',
	},
	{
		displayName: 'Street',
		name: 'street',
		type: 'string',
		default: '',
		description: 'The street address of patient',
	},
	{
		displayName: 'Postal Code',
		name: 'postal_code',
		type: 'string',
		default: '',
		description: 'The postal code of patient',
	},
	{
		displayName: 'City',
		name: 'city',
		type: 'string',
		default: '',
		description: 'The city of patient',
	},
	{
		displayName: 'State',
		name: 'state',
		type: 'string',
		default: '',
		description: 'The state of patient',
	},
	{
		displayName: 'Country Code',
		name: 'country_code',
		type: 'string',
		default: '',
		description: 'The country code of patient',
	},
	{
		displayName: 'Phone Contact',
		name: 'phone_contact',
		type: 'string',
		default: '',
		description: 'The phone contact of patient',
	},
	{
		displayName: 'Race',
		name: 'race',
		type: 'string',
		default: '',
		description: 'The race of patient',
	},
	{
		displayName: 'Ethnicity',
		name: 'ethnicity',
		type: 'string',
		default: '',
		description: 'The ethnicity of patient',
	},
];

export function patientRequestFields(
	displayOptions: DisplayOptions,
	requiredBaseFields = true,
): INodeProperties[] {
	return [
		{
			displayName: 'First Name',
			name: 'fname',
			type: 'string',
			default: '',
			required: requiredBaseFields,
			displayOptions,
			description: 'The fname of patient',
		},
		{
			displayName: 'Last Name',
			name: 'lname',
			type: 'string',
			default: '',
			required: requiredBaseFields,
			displayOptions,
			description: 'The lname of patient',
		},
		{
			displayName: 'Date of Birth',
			name: 'DOB',
			type: 'dateTime',
			default: '',
			required: requiredBaseFields,
			displayOptions,
			description: 'The DOB of patient. OpenEMR receives this as YYYY-MM-DD.',
		},
		{
			displayName: 'Sex',
			name: 'sex',
			type: 'string',
			default: '',
			required: requiredBaseFields,
			displayOptions,
			description: 'The sex of patient',
		},
		{
			displayName: 'Additional Fields',
			name: 'additionalFields',
			type: 'collection',
			placeholder: 'Add Field',
			default: {},
			displayOptions,
			options: patientOptionalRequestFields,
		},
	];
}

export const patientIdentifierMappingNotice =
	'Patient Identifier and National Identifier mapping is intentionally not implemented yet. Validate the target OpenEMR installation before mapping Chilean RUT, Brazilian CPF, or any national identifier to an OpenEMR Patient field.';
