import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAppointmentGetForPatient = {
	resource: ['appointment'],
	operation: ['getForPatient'],
};

export const appointmentGetForPatientDescription: INodeProperties[] = [
	{
		displayName: 'Patient PID',
		name: 'patientPid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentGetForPatient,
		},
		description: 'The pid for the patient',
	},
];
