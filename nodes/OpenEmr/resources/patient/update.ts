import type { INodeProperties } from 'n8n-workflow';
import { patientIdentifierMappingNotice, patientRequestFields } from '../../shared/fields';

const showOnlyForPatientUpdate = {
	resource: ['patient'],
	operation: ['update'],
};

export const patientUpdateDescription: INodeProperties[] = [
	{
		displayName: 'Patient UUID',
		name: 'puuid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForPatientUpdate,
		},
		description: 'The uuid for the patient',
	},
	...patientRequestFields(
		{
			show: showOnlyForPatientUpdate,
		},
		false,
	),
	{
		displayName: 'Identifier Mapping Note',
		name: 'identifierMappingNote',
		type: 'notice',
		default: patientIdentifierMappingNotice,
		displayOptions: {
			show: showOnlyForPatientUpdate,
		},
	},
];
