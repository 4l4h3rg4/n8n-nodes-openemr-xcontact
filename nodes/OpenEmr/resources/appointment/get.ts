import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAppointmentGet = {
	resource: ['appointment'],
	operation: ['get'],
};

export const appointmentGetDescription: INodeProperties[] = [
	{
		displayName: 'Appointment EID',
		name: 'eid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentGet,
		},
		description: 'The eid for the appointment',
	},
];
