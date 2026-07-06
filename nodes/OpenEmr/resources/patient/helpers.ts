import type { IDataObject, INode } from 'n8n-workflow';
import { NodeOperationError } from 'n8n-workflow';
import {
	compactObject,
	encodePathSegment,
	normalizeOpenEmrDate,
	OPENEMR_PATIENT_PAGE_SIZE,
} from '../../shared/utils';

const patientWritableOptionalFields = [
	'title',
	'mname',
	'street',
	'postal_code',
	'city',
	'state',
	'country_code',
	'phone_contact',
	'race',
	'ethnicity',
] as const;

const patientSearchFilterFields = [
	'fname',
	'lname',
	'ss',
	'street',
	'postal_code',
	'city',
	'state',
	'phone_home',
	'phone_biz',
	'phone_cell',
	'postal_contact',
	'sex',
	'country_code',
	'email',
	'DOB',
] as const;

const patientSearchAdvancedFields = ['_sort'] as const;

export function buildPatientRequestBody(
	parameters: IDataObject,
	includeEmptyRequiredFields: boolean,
): IDataObject {
	const body: IDataObject = {};

	if (includeEmptyRequiredFields || parameters.fname !== undefined && parameters.fname !== '') {
		body.fname = parameters.fname;
	}

	if (includeEmptyRequiredFields || parameters.lname !== undefined && parameters.lname !== '') {
		body.lname = parameters.lname;
	}

	if (includeEmptyRequiredFields || parameters.DOB !== undefined && parameters.DOB !== '') {
		body.DOB = normalizeOpenEmrDate(parameters.DOB);
	}

	if (includeEmptyRequiredFields || parameters.sex !== undefined && parameters.sex !== '') {
		body.sex = parameters.sex;
	}

	const additionalFields = (parameters.additionalFields ?? {}) as IDataObject;

	for (const field of patientWritableOptionalFields) {
		body[field] = additionalFields[field];
	}

	return includeEmptyRequiredFields
		? { ...compactObject(body), fname: body.fname, lname: body.lname, DOB: body.DOB, sex: body.sex }
		: compactObject(body);
}

export function assertPatientUpdateBody(body: IDataObject, node?: INode): void {
	if (Object.keys(body).length === 0) {
		throw new NodeOperationError(
			node ?? ({ name: 'OpenEMR XContact', type: 'openEmr', typeVersion: 1 } as INode),
			'At least one field must be provided to update the patient.',
		);
	}
}

export function buildPatientPath(puuid: string): string {
	return `/patient/${encodePathSegment(puuid)}`;
}

export function buildPatientSearchQuery(
	filters: IDataObject,
	advancedOptions: IDataObject,
	limit: number,
	offset: number,
): IDataObject {
	const query: IDataObject = {};

	for (const field of patientSearchFilterFields) {
		const value = filters[field];

		if (value === undefined || value === null || value === '') {
			continue;
		}

		query[field] = field === 'DOB' ? normalizeOpenEmrDate(value) : value;
	}

	for (const field of patientSearchAdvancedFields) {
		const value = advancedOptions[field];

		if (value === undefined || value === null || value === '') {
			continue;
		}

		query[field] = value;
	}

	query._limit = Math.min(Math.max(limit, 1), OPENEMR_PATIENT_PAGE_SIZE);
	query._offset = offset;

	return query;
}

export function nextPatientSearchOffset(offset: number, pageSize: number): number {
	return offset + pageSize;
}

export function shouldContinuePatientPagination(receivedCount: number, pageSize: number): boolean {
	return receivedCount >= pageSize;
}

export function patientPageSignature(page: IDataObject[]): string {
	const identifiers = page.map((patient) => patient.uuid ?? patient.pid ?? JSON.stringify(patient));
	return JSON.stringify(identifiers);
}

export function hasExpression(value: unknown): boolean {
	if (typeof value === 'string') {
		return value.includes('={{') || value.includes('{{$') || value.startsWith('=');
	}

	if (Array.isArray(value)) {
		return value.some((item) => hasExpression(item));
	}

	if (value && typeof value === 'object') {
		return Object.values(value).some((item) => hasExpression(item));
	}

	return false;
}

export function searchParametersDependOnInput(parameters: IDataObject): boolean {
	return hasExpression({
		filters: parameters.filters,
		advancedOptions: parameters.advancedOptions,
		limit: parameters.limit,
		returnAll: parameters.returnAll,
	});
}
