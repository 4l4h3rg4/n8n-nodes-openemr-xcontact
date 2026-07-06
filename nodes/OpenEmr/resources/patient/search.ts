import type { INodeProperties } from 'n8n-workflow';
import { patientIdentifierMappingNotice } from '../../shared/fields';

const showOnlyForPatientSearch = {
	resource: ['patient'],
	operation: ['search'],
};

export const patientSearchDescription: INodeProperties[] = [
	{
		displayName: 'Return All',
		name: 'returnAll',
		type: 'boolean',
		default: false,
		displayOptions: {
			show: showOnlyForPatientSearch,
		},
		description: 'Whether to return all results or only up to a given limit',
	},
	{
		displayName: 'Limit',
		name: 'limit',
		type: 'number',
		typeOptions: {
			minValue: 1,
			maxValue: 200,
		},
		default: 50,
		displayOptions: {
			show: {
				...showOnlyForPatientSearch,
				returnAll: [false],
			},
		},
		description: 'Max number of results to return',
	},
	{
		displayName: 'Return All Note',
		name: 'returnAllNote',
		type: 'notice',
		default:
			'Search can run without filters. When Return All is enabled, the node may retrieve a large number of patient records and should be used intentionally for synchronization or migration workflows.',
		displayOptions: {
			show: {
				...showOnlyForPatientSearch,
				returnAll: [true],
			},
		},
	},
	{
		displayName: 'Filters',
		name: 'filters',
		type: 'collection',
		placeholder: 'Add Filter',
		default: {},
		displayOptions: {
			show: showOnlyForPatientSearch,
		},
		options: [
			{
				displayName: 'Business Phone',
				name: 'phone_biz',
				type: 'string',
				default: '',
				description: 'The business phone for the patient',
			},
			{
				displayName: 'Cell Phone',
				name: 'phone_cell',
				type: 'string',
				default: '',
				description: 'The cell phone for the patient',
			},
			{
				displayName: 'City',
				name: 'city',
				type: 'string',
				default: '',
				description: 'The city for the patient',
			},
			{
				displayName: 'Country Code',
				name: 'country_code',
				type: 'string',
				default: '',
				description: 'The country code for the patient',
			},
			{
				displayName: 'DOB',
				name: 'DOB',
				type: 'dateTime',
				default: '',
				description: 'The DOB for the patient. OpenEMR receives this as YYYY-MM-DD.',
			},
			{
				displayName: 'Email',
				name: 'email',
				type: 'string',
				default: '',
				placeholder: 'name@email.com',
				description: 'The email for the patient',
			},
			{
				displayName: 'First Name',
				name: 'fname',
				type: 'string',
				default: '',
				description: 'The first name for the patient',
			},
			{
				displayName: 'Home Phone',
				name: 'phone_home',
				type: 'string',
				default: '',
				description: 'The home phone for the patient',
			},
			{
				displayName: 'Last Name',
				name: 'lname',
				type: 'string',
				default: '',
				description: 'The last name for the patient',
			},
			{
				displayName: 'Postal Code',
				name: 'postal_code',
				type: 'string',
				default: '',
				description: 'The postal code for the patient',
			},
			{
				displayName: 'Postal Contact',
				name: 'postal_contact',
				type: 'string',
				default: '',
				description: 'The postal_contact for the patient',
			},
			{
				displayName: 'Sex',
				name: 'sex',
				type: 'string',
				default: '',
				description: 'The gender for the patient',
			},
			{
				displayName: 'Social Security Number',
				name: 'ss',
				type: 'string',
				default: '',
				description:
					'The social security number field exposed by OpenEMR. Do not use this as a national identifier mapping until validated against the target installation.',
			},
			{
				displayName: 'State',
				name: 'state',
				type: 'string',
				default: '',
				description: 'The state for the patient',
			},
			{
				displayName: 'Street',
				name: 'street',
				type: 'string',
				default: '',
				description: 'The street for the patient',
			},
		],
	},
	{
		displayName: 'Advanced Options',
		name: 'advancedOptions',
		type: 'collection',
		placeholder: 'Add Option',
		default: {},
		displayOptions: {
			show: showOnlyForPatientSearch,
		},
		options: [
			{
				displayName: 'Offset',
				name: '_offset',
				type: 'number',
				default: 0,
				displayOptions: {
					show: {
						'/returnAll': [false],
					},
				},
				description: 'The number of records to offset from this index in the search result',
			},
			{
				displayName: 'Sort',
				name: '_sort',
				type: 'string',
				default: '',
				description: 'Sort order for the search result',
			},
		],
	},
	{
		displayName: 'Identifier Mapping Note',
		name: 'identifierMappingNote',
		type: 'notice',
		default: patientIdentifierMappingNotice,
		displayOptions: {
			show: showOnlyForPatientSearch,
		},
	},
];
