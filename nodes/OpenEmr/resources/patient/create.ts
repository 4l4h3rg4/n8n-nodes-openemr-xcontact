import type { INodeProperties } from 'n8n-workflow';
import { patientIdentifierMappingNotice, patientRequestFields } from '../../shared/fields';

const showOnlyForPatientCreate = {
	resource: ['patient'],
	operation: ['create'],
};

export const patientCreateDescription: INodeProperties[] = [
	...patientRequestFields({
		show: showOnlyForPatientCreate,
	}),
	{
		displayName: 'Identifier Mapping Note',
		name: 'identifierMappingNote',
		type: 'notice',
		default: patientIdentifierMappingNotice,
		displayOptions: {
			show: showOnlyForPatientCreate,
		},
	},
];
