import type { INodeProperties } from 'n8n-workflow';
import { patientCreateDescription } from './create';
import { patientGetDescription } from './get';
import { patientSearchDescription } from './search';
import { patientUpdateDescription } from './update';

const showOnlyForPatient = {
	resource: ['patient'],
};

export const patientDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForPatient,
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create a patient',
				description: 'Create a new patient',
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get a patient',
				description: 'Retrieve a single patient by their uuid',
			},
			{
				name: 'Search',
				value: 'search',
				action: 'Search patients',
				description: 'Retrieve a list of patients',
			},
			{
				name: 'Update',
				value: 'update',
				action: 'Update a patient',
				description: 'Update a patient',
			},
		],
		default: 'search',
	},
	...patientCreateDescription,
	...patientGetDescription,
	...patientSearchDescription,
	...patientUpdateDescription,
];
