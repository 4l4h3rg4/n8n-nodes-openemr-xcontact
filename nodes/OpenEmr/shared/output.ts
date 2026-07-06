import type { IDataObject, IExecuteFunctions, INodeExecutionData, JsonObject } from 'n8n-workflow';
import { NodeApiError, NodeOperationError } from 'n8n-workflow';

type OpenEmrEnvelope = IDataObject & {
	validationErrors?: unknown;
	internalErrors?: unknown;
	data?: unknown;
};

function hasContent(value: unknown): boolean {
	if (Array.isArray(value)) {
		return value.length > 0;
	}

	if (value && typeof value === 'object') {
		return Object.keys(value).length > 0;
	}

	return value !== undefined && value !== null && value !== '';
}

export function stringifyErrorContext(value: unknown): string {
	if (!hasContent(value)) {
		return '';
	}

	const serialized = JSON.stringify(value);
	return serialized.length > 1200 ? `${serialized.slice(0, 1200)}...` : serialized;
}

export function collectOpenEmrMessages(value: unknown): string[] {
	if (!hasContent(value)) {
		return [];
	}

	if (Array.isArray(value)) {
		return value.flatMap((item) => collectOpenEmrMessages(item));
	}

	if (typeof value === 'object' && value !== null) {
		return Object.entries(value as IDataObject).flatMap(([key, entry]) => {
			const nestedMessages = collectOpenEmrMessages(entry);
			return nestedMessages.length > 0 ? nestedMessages.map((message) => `${key}: ${message}`) : [key];
		});
	}

	return [String(value)];
}

export function getOpenEmrErrorMessage(response: OpenEmrEnvelope): string | undefined {
	const messages = [
		...collectOpenEmrMessages(response.validationErrors),
		...collectOpenEmrMessages(response.internalErrors),
	].filter(Boolean);

	return messages.length > 0 ? `OpenEMR validation error: ${messages.join('; ')}` : undefined;
}

export function assertSuccessfulOpenEmrEnvelope(
	this: IExecuteFunctions,
	response: OpenEmrEnvelope,
	itemIndex: number,
): void {
	const validationErrors = response.validationErrors;
	const internalErrors = response.internalErrors;

	if (!hasContent(validationErrors) && !hasContent(internalErrors)) {
		return;
	}

	throw new NodeOperationError(
		this.getNode(),
		getOpenEmrErrorMessage(response) ?? 'OpenEMR returned validation or internal errors.',
		{
			description: [
				stringifyErrorContext(validationErrors),
				stringifyErrorContext(internalErrors),
			]
				.filter(Boolean)
				.join('\n'),
			itemIndex,
		},
	);
}

function getObjectProperty(source: unknown, property: string): unknown {
	if (source && typeof source === 'object' && property in source) {
		return (source as IDataObject)[property];
	}

	return undefined;
}

function isOpenEmrEnvelope(value: unknown): value is OpenEmrEnvelope {
	return (
		!!value &&
		typeof value === 'object' &&
		('validationErrors' in value || 'internalErrors' in value || 'data' in value)
	);
}

function parseJsonObject(value: unknown): unknown {
	if (typeof value !== 'string') {
		return value;
	}

	try {
		return JSON.parse(value);
	} catch {
		return value;
	}
}

export function findOpenEmrErrorPayload(error: unknown): OpenEmrEnvelope | undefined {
	const response = getObjectProperty(error, 'response');
	const cause = getObjectProperty(error, 'cause');
	const context = getObjectProperty(error, 'context');
	const reason = getObjectProperty(error, 'reason');

	const candidates = [
		getObjectProperty(error, 'errorData'),
		getObjectProperty(error, 'body'),
		getObjectProperty(error, 'data'),
		getObjectProperty(response, 'data'),
		getObjectProperty(response, 'body'),
		getObjectProperty(cause, 'errorData'),
		getObjectProperty(cause, 'body'),
		getObjectProperty(cause, 'data'),
		getObjectProperty(getObjectProperty(cause, 'response'), 'data'),
		getObjectProperty(context, 'data'),
		getObjectProperty(reason, 'data'),
		getObjectProperty(getObjectProperty(reason, 'response'), 'data'),
	].map(parseJsonObject);

	return candidates.find(isOpenEmrEnvelope);
}

export function findHttpStatusCode(error: unknown): string | undefined {
	const response = getObjectProperty(error, 'response');
	const cause = getObjectProperty(error, 'cause');
	const reason = getObjectProperty(error, 'reason');

	const status =
		getObjectProperty(error, 'httpCode') ??
		getObjectProperty(error, 'statusCode') ??
		getObjectProperty(error, 'status') ??
		getObjectProperty(response, 'status') ??
		getObjectProperty(response, 'statusCode') ??
		getObjectProperty(cause, 'httpCode') ??
		getObjectProperty(getObjectProperty(cause, 'response'), 'status') ??
		getObjectProperty(reason, 'httpCode') ??
		getObjectProperty(getObjectProperty(reason, 'response'), 'status');

	return status === undefined || status === null ? undefined : String(status);
}

export function toOpenEmrApiError(
	this: IExecuteFunctions,
	error: unknown,
	itemIndex: number,
): NodeApiError {
	const nodeApiError = new NodeApiError(this.getNode(), error as JsonObject, {
		itemIndex,
		httpCode: findHttpStatusCode(error),
	});
	const openEmrPayload = findOpenEmrErrorPayload(error);
	const openEmrMessage = openEmrPayload ? getOpenEmrErrorMessage(openEmrPayload) : undefined;

	if (openEmrPayload) {
		nodeApiError.context.data = openEmrPayload;
		nodeApiError.description = stringifyErrorContext({
			validationErrors: openEmrPayload.validationErrors,
			internalErrors: openEmrPayload.internalErrors,
		});
	}

	if (openEmrMessage) {
		nodeApiError.message = openEmrMessage;
	}

	return nodeApiError;
}

export function extractOpenEmrData(
	this: IExecuteFunctions,
	response: OpenEmrEnvelope,
	itemIndex: number,
): unknown {
	assertSuccessfulOpenEmrEnvelope.call(this, response, itemIndex);
	return response.data;
}

export function openEmrDataToItems(data: unknown): INodeExecutionData[] {
	if (Array.isArray(data)) {
		return data.map((item) => ({ json: item as IDataObject }));
	}

	if (data && typeof data === 'object') {
		return [{ json: data as IDataObject }];
	}

	return [{ json: { data: data as string | number | boolean | null } }];
}

export function assertOpenEmrDataArray(
	this: IExecuteFunctions,
	data: unknown,
	itemIndex: number,
): IDataObject[] {
	if (Array.isArray(data)) {
		return data as IDataObject[];
	}

	throw new NodeOperationError(this.getNode(), 'OpenEMR Search response did not contain a data array.', {
		description: `Received data: ${stringifyErrorContext(data)}`,
		itemIndex,
	});
}
