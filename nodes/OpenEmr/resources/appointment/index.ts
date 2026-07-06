import type { INodeProperties } from 'n8n-workflow';
import { appointmentCreateDescription } from './create';
import { appointmentDeleteDescription } from './delete';
import { appointmentGetDescription } from './get';
import { appointmentGetForPatientDescription } from './getForPatient';
import { appointmentGetManyDescription } from './getMany';

const showOnlyForAppointment = {
	resource: ['appointment'],
};

export const appointmentDescription: INodeProperties[] = [
	{
		displayName: 'Operation',
		name: 'operation',
		type: 'options',
		noDataExpression: true,
		displayOptions: {
			show: showOnlyForAppointment,
		},
		options: [
			{
				name: 'Create',
				value: 'create',
				action: 'Create an appointment',
				description: 'Submit a new appointment for a patient',
			},
			{
				name: 'Delete',
				value: 'delete',
				action: 'Delete an appointment',
				description: 'Delete an appointment record',
			},
			{
				name: 'Get',
				value: 'get',
				action: 'Get an appointment',
				description: 'Retrieve an appointment',
			},
			{
				name: 'Get For Patient',
				value: 'getForPatient',
				action: 'Get appointments for a patient',
				description: 'Retrieve all appointments for a patient',
			},
			{
				name: 'Get Many',
				value: 'getMany',
				action: 'Get many appointments',
				description: 'Retrieve all appointments',
			},
		],
		default: 'getMany',
	},
	...appointmentCreateDescription,
	...appointmentGetDescription,
	...appointmentGetManyDescription,
	...appointmentGetForPatientDescription,
	...appointmentDeleteDescription,
];
