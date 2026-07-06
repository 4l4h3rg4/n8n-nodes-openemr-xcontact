import type { INodeProperties } from 'n8n-workflow';

const showOnlyForPatientGet = {
	resource: ['patient'],
	operation: ['get'],
};

export const patientGetDescription: INodeProperties[] = [
	{
		displayName: 'Patient UUID',
		name: 'puuid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForPatientGet,
		},
		description: 'The uuid for the patient',
	},
];
