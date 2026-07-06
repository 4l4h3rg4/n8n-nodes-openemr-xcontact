import type { IDataObject } from 'n8n-workflow';

export const OPENEMR_PATIENT_PAGE_SIZE = 200;

export const openEmrApiBaseUrlExpression =
	'={{$credentials.baseUrl.replace(/\\/$/, "") + "/apis/" + $credentials.site + "/api"}}';

export function normalizeOpenEmrBaseUrl(baseUrl: string, site: string): string {
	return `${baseUrl.replace(/\/$/, '')}/apis/${site}/api`;
}

export function normalizeOpenEmrDate(value: unknown): string {
	if (typeof value !== 'string' || value.trim() === '') {
		throw new Error('Date of Birth is required.');
	}

	const trimmedValue = value.trim();
	const dateMatch = trimmedValue.match(/^(\d{4})-(\d{2})-(\d{2})(?:T.*)?$/);

	if (!dateMatch) {
		throw new Error('Date of Birth must be selected as an unambiguous date and sent as YYYY-MM-DD.');
	}

	const [, year, month, day] = dateMatch;
	const normalizedDate = `${year}-${month}-${day}`;
	const date = new Date(`${normalizedDate}T00:00:00.000Z`);

	if (
		date.getUTCFullYear() !== Number(year) ||
		date.getUTCMonth() + 1 !== Number(month) ||
		date.getUTCDate() !== Number(day)
	) {
		throw new Error('Date of Birth must be a valid calendar date.');
	}

	return normalizedDate;
}

export function compactObject(data: IDataObject): IDataObject {
	return Object.fromEntries(
		Object.entries(data).filter(([, value]) => value !== undefined && value !== null && value !== ''),
	);
}

export function encodePathSegment(value: string): string {
	return encodeURIComponent(value);
}
