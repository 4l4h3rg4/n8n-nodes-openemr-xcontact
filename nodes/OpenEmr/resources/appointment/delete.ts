import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAppointmentDelete = {
	resource: ['appointment'],
	operation: ['delete'],
};

export const appointmentDeleteDescription: INodeProperties[] = [
	{
		displayName: 'Patient PID',
		name: 'patientPid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentDelete,
		},
		description: 'The patient PID used in the OpenEMR appointment delete path',
	},
	{
		displayName: 'Appointment EID',
		name: 'eid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentDelete,
		},
		description: 'The eid for the appointment',
	},
];
