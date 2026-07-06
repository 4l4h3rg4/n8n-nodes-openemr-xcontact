import type { INodeProperties } from 'n8n-workflow';

const showOnlyForAppointmentCreate = {
	resource: ['appointment'],
	operation: ['create'],
};

export const appointmentCreateDescription: INodeProperties[] = [
	{
		displayName: 'Patient PID',
		name: 'patientPid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'The patient PID used in the OpenEMR appointment path',
	},
	{
		displayName: 'Category ID',
		name: 'pc_catid',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'OpenEMR appointment category ID',
	},
	{
		displayName: 'Title',
		name: 'pc_title',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Appointment title',
	},
	{
		displayName: 'Duration',
		name: 'pc_duration',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Appointment duration in seconds',
	},
	{
		displayName: 'Comments',
		name: 'pc_hometext',
		type: 'string',
		typeOptions: {
			rows: 3,
		},
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Comments for the appointment',
	},
	{
		displayName: 'Appointment Status',
		name: 'pc_apptstatus',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Appointment status option ID from OpenEMR list apptstat',
	},
	{
		displayName: 'Appointment Date',
		name: 'pc_eventDate',
		type: 'dateTime',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Appointment date. OpenEMR receives this as YYYY-MM-DD.',
	},
	{
		displayName: 'Start Time',
		name: 'pc_startTime',
		type: 'string',
		default: '',
		required: true,
		placeholder: '09:00',
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'Appointment start time in 24-hour HH:MM format',
	},
	{
		displayName: 'Facility ID',
		name: 'pc_facility',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'OpenEMR facility ID',
	},
	{
		displayName: 'Billing Location ID',
		name: 'pc_billing_location',
		type: 'string',
		default: '',
		required: true,
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'OpenEMR billing location ID',
	},
	{
		displayName: 'Provider ID',
		name: 'pc_aid',
		type: 'string',
		default: '',
		displayOptions: {
			show: showOnlyForAppointmentCreate,
		},
		description: 'OpenEMR provider user ID',
	},
];
