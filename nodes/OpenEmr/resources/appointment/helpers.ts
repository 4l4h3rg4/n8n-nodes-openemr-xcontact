import type { IDataObject } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import { compactObject, encodePathSegment, normalizeOpenEmrDate } from '../../shared/utils';
import { hasExpression } from '../patient/helpers';

const appointmentRequiredFields = [
	'pc_catid',
	'pc_title',
	'pc_duration',
	'pc_hometext',
	'pc_apptstatus',
	'pc_eventDate',
	'pc_startTime',
	'pc_facility',
	'pc_billing_location',
] as const;

export function normalizeOpenEmrTime(value: unknown): string {
	if (typeof value !== 'string' || value.trim() === '') {
		throw new Error('Start Time is required.');
	}

	const trimmedValue = value.trim();
	const timeMatch = trimmedValue.match(/^(\d{2}):(\d{2})(?::\d{2})?$/);

	if (!timeMatch) {
		throw new Error('Start Time must be provided as HH:MM.');
	}

	const [, hour, minute] = timeMatch;
	const hourNumber = Number(hour);
	const minuteNumber = Number(minute);

	if (hourNumber > 23 || minuteNumber > 59) {
		throw new Error('Start Time must be a valid 24-hour time.');
	}

	return `${hour}:${minute}`;
}

export function buildAppointmentCreateBody(parameters: IDataObject): IDataObject {
	const body = compactObject({
		pc_catid: parameters.pc_catid,
		pc_title: parameters.pc_title,
		pc_duration: parameters.pc_duration,
		pc_hometext: parameters.pc_hometext,
		pc_apptstatus: parameters.pc_apptstatus,
		pc_eventDate:
			parameters.pc_eventDate === undefined || parameters.pc_eventDate === ''
				? parameters.pc_eventDate
				: normalizeOpenEmrDate(parameters.pc_eventDate),
		pc_startTime:
			parameters.pc_startTime === undefined || parameters.pc_startTime === ''
				? parameters.pc_startTime
				: normalizeOpenEmrTime(parameters.pc_startTime),
		pc_facility: parameters.pc_facility,
		pc_billing_location: parameters.pc_billing_location,
		pc_aid: parameters.pc_aid,
	});

	return body;
}

export function assertAppointmentCreateBody(body: IDataObject): void {
	const missingFields = appointmentRequiredFields.filter((field) => body[field] === undefined);

	if (missingFields.length > 0) {
		throw new NodeOperationError(
			{
				id: 'openemr-appointment',
				name: 'OpenEMR XContact',
				type: 'openEmr',
				typeVersion: 1,
				position: [0, 0],
				parameters: {},
			},
			`Missing required appointment field(s): ${missingFields.join(', ')}`,
		);
	}
}

export function buildAppointmentCreatePath(patientPid: string): string {
	return `/patient/${encodePathSegment(patientPid)}/appointment`;
}

export function buildAppointmentGetPath(eid: string): string {
	return `/appointment/${encodePathSegment(eid)}`;
}

export function buildAppointmentGetForPatientPath(patientPid: string): string {
	return `/patient/${encodePathSegment(patientPid)}/appointment`;
}

export function buildAppointmentDeletePath(patientPid: string, eid: string): string {
	return `/patient/${encodePathSegment(patientPid)}/appointment/${encodePathSegment(eid)}`;
}

export function appointmentGetManyDependsOnInput(parameters: IDataObject): boolean {
	return hasExpression({
		operation: parameters.operation,
		resource: parameters.resource,
	});
}
